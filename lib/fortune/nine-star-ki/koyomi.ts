/**
 * 気学の暦：節入りの日時、気学の年・月、年と月の中宮星
 *
 * 年は立春の日、月は節入りの日で替わる（節入り当日は、0時から新しい年・月として扱う。八雲院の盤の期間と同じ）。
 * サイトの中の本命星・月命星・年盤・月盤・歳破・月破は、すべてここの年・月を使う。
 */

/** 気学の年・月。month は節月を暦の月の番号で表す（2=立春から、12=大雪から、1=小寒から） */
export interface KigakuYearMonth {
  year: number;
  month: number;
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_MINUTE = 60 * 1000;
const RAD = Math.PI / 180;

// 地球の日心黄経の級数（VSOP87、出典：Jean Meeus "Astronomical Algorithms" 付録III）。[振幅(1e-8 rad), 位相, 角速度]
const EARTH_L0: readonly (readonly [number, number, number])[] = [
  [175347046, 0, 0],
  [3341656, 4.6692568, 6283.07585],
  [34894, 4.6261, 12566.1517],
  [3497, 2.7441, 5753.3849],
  [3418, 2.8289, 3.5231],
  [3136, 3.6277, 77713.7715],
  [2676, 4.4181, 7860.4194],
  [2343, 6.1352, 3930.2097],
  [1324, 0.7425, 11506.7698],
  [1273, 2.0371, 529.691],
  [1199, 1.1096, 1577.3435],
  [990, 5.233, 5884.927],
  [902, 2.045, 26.298],
  [857, 3.508, 398.149],
  [780, 1.179, 5223.694],
  [753, 2.533, 5507.553],
  [505, 4.583, 18849.228],
  [492, 4.205, 775.523],
  [357, 2.92, 0.067],
  [317, 5.849, 11790.629],
  [284, 1.899, 796.298],
  [271, 0.315, 10977.079],
  [243, 0.345, 5486.778],
  [206, 4.806, 2544.314],
  [205, 1.869, 5573.143],
  [202, 2.458, 6069.777],
  [156, 0.833, 213.299],
  [132, 3.411, 2942.463],
  [126, 1.083, 20.775],
  [115, 0.645, 0.98],
  [103, 0.636, 4694.003],
  [102, 0.976, 15720.839],
  [102, 4.267, 7.114],
];
const EARTH_L1: readonly (readonly [number, number, number])[] = [
  [628331966747, 0, 0],
  [206059, 2.678235, 6283.07585],
  [4303, 2.6351, 12566.1517],
  [425, 1.59, 3.523],
  [119, 5.796, 26.298],
  [109, 2.966, 1577.344],
];
const EARTH_L2: readonly (readonly [number, number, number])[] = [
  [52919, 0, 0],
  [8720, 1.0721, 6283.0758],
  [309, 0.867, 12566.152],
];

// 地球時と世界時の差（秒）。間の年は直線で補う
const DELTA_T: readonly (readonly [number, number])[] = [
  [1900, -3], [1910, 10], [1920, 21], [1930, 24], [1940, 24], [1950, 29], [1960, 33],
  [1970, 40], [1980, 51], [1990, 57], [2000, 64], [2010, 66], [2020, 69], [2030, 70], [2100, 100],
];

function getDeltaTSeconds(year: number): number {
  const first = DELTA_T[0];
  const last = DELTA_T[DELTA_T.length - 1];
  if (year <= first[0]) return first[1];
  if (year >= last[0]) return last[1];
  const upper = DELTA_T.findIndex(([y]) => y > year);
  const [y0, v0] = DELTA_T[upper - 1];
  const [y1, v1] = DELTA_T[upper];
  return v0 + ((v1 - v0) * (year - y0)) / (y1 - y0);
}

function sumSeries(terms: readonly (readonly [number, number, number])[], tau: number): number {
  return terms.reduce((sum, [a, b, c]) => sum + a * Math.cos(b + c * tau), 0);
}

/** 太陽の視黄経（度） */
function getSunApparentLongitude(jde: number): number {
  const t = (jde - 2451545) / 36525;
  const tau = t / 10;
  const heliocentric =
    (sumSeries(EARTH_L0, tau) + sumSeries(EARTH_L1, tau) * tau + sumSeries(EARTH_L2, tau) * tau * tau) / 1e8;
  const omega = (125.04452 - 1934.136261 * t) * RAD;
  const sunMean = (280.4665 + 36000.7698 * t) * RAD;
  const moonMean = (218.3165 + 481267.8813 * t) * RAD;
  // 章動
  const nutation =
    (-17.2 * Math.sin(omega) - 1.32 * Math.sin(2 * sunMean) - 0.23 * Math.sin(2 * moonMean) + 0.21 * Math.sin(2 * omega)) / 3600;
  // 光行差（地球と太陽の距離で変わる）と、座標系の補正
  const anomaly = (357.52911 + 35999.05029 * t) * RAD;
  const distance = 1.00014 - 0.01671 * Math.cos(anomaly) - 0.00014 * Math.cos(2 * anomaly);
  const aberration = -20.4898 / 3600 / distance;
  const longitude = heliocentric / RAD + 180 + nutation + aberration - 0.09033 / 3600;
  return ((longitude % 360) + 360) % 360;
}

const setsuiriCache = new Map<number, Date>();

/** 暦の year 年 month 月にある節入りの日時（2月=立春、12月=大雪、1月=小寒） */
export function getSetsuiri(year: number, month: number): Date {
  const key = year * 12 + month;
  const cached = setsuiriCache.get(key);
  if (cached) return cached;

  // 小寒は黄経285度。以後、月ごとに30度進む
  const target = (285 + 30 * (month - 1)) % 360;
  let jde = Date.UTC(year, month - 1, 6) / MS_PER_DAY + 2440587.5;
  for (let i = 0; i < 6; i++) {
    jde += 58 * Math.sin((target - getSunApparentLongitude(jde)) * RAD);
  }
  const setsuiri = new Date((jde - 2440587.5) * MS_PER_DAY - getDeltaTSeconds(year) * 1000);
  setsuiriCache.set(key, setsuiri);
  return setsuiri;
}

/** 節入りの日（日本時間の、その月の何日か） */
export function getSetsuiriDay(year: number, month: number): number {
  return new Date(getSetsuiri(year, month).getTime() + JST_OFFSET_MS).getUTCDate();
}

/** 日本の日付を YYYY-MM-DD で返す（日付の入力欄の値に使う） */
export function formatJstDate(date: Date): string {
  return new Date(date.getTime() + JST_OFFSET_MS).toISOString().slice(0, 10);
}

/** 日付が属する気学の年・月 */
export function getKigakuYearMonth(date: Date): KigakuYearMonth {
  const calendarYear = date.getFullYear();
  const calendarMonth = date.getMonth() + 1;
  const isAfterSetsuiri = date.getDate() >= getSetsuiriDay(calendarYear, calendarMonth);
  const month = isAfterSetsuiri ? calendarMonth : calendarMonth === 1 ? 12 : calendarMonth - 1;
  // 立春より前（暦の1月と、2月の節入り前）は前の年
  const year = calendarMonth === 1 || (calendarMonth === 2 && !isAfterSetsuiri) ? calendarYear - 1 : calendarYear;
  return { year, month };
}

/** 1〜9 に収める */
function wrapStar(star: number): number {
  return ((((star - 1) % 9) + 9) % 9) + 1;
}

/** 気学の年の中宮星（＝その年に生まれた人の本命星）。2026年=一白から、年ごとに1つ戻る */
export function getYearCenterStar(kigakuYear: number): number {
  return wrapStar(1 - (kigakuYear - 2026));
}

/** 気学の月の中宮星（＝その月に生まれた人の月命星）。寅月（2月）の星は年の星の組で決まり、月ごとに1つ戻る */
export function getMonthCenterStar(yearStar: number, month: number): number {
  const firstStar = [1, 4, 7].includes(yearStar) ? 8 : [2, 5, 8].includes(yearStar) ? 2 : 5;
  const monthsFromFirst = (month - 2 + 12) % 12;
  return wrapStar(firstStar - monthsFromFirst);
}

/** 気学の年の期間。start は立春の日、end は次の立春の前の日 */
export function getKigakuYearRange(year: number): { start: Date; end: Date } {
  return {
    start: new Date(year, 1, getSetsuiriDay(year, 2)),
    end: new Date(year + 1, 1, getSetsuiriDay(year + 1, 2) - 1),
  };
}

/** 気学の月の期間。start は節入りの日、end は次の節入りの前の日 */
export function getKigakuMonthRange({ year, month }: KigakuYearMonth): { start: Date; end: Date } {
  // 1月（小寒から）は、暦では気学の年の翌年になる
  const startYear = month === 1 ? year + 1 : year;
  const endYear = month === 12 ? startYear + 1 : startYear;
  const endMonth = month === 12 ? 1 : month + 1;
  return {
    start: new Date(startYear, month - 1, getSetsuiriDay(startYear, month)),
    end: new Date(endYear, endMonth - 1, getSetsuiriDay(endYear, endMonth) - 1),
  };
}

/** 画面に出す節入りの日時（日本時間。分は四捨五入。四捨五入で翌日になるときは切り捨てて、判定に使う日とそろえる） */
export function getSetsuiriParts(year: number, month: number): { day: number; hour: number; minute: number } {
  const jstMs = getSetsuiri(year, month).getTime() + JST_OFFSET_MS;
  const roundedMs = Math.round(jstMs / MS_PER_MINUTE) * MS_PER_MINUTE;
  const day = new Date(jstMs).getUTCDate();
  const shown = new Date(new Date(roundedMs).getUTCDate() === day ? roundedMs : jstMs);
  return { day, hour: shown.getUTCHours(), minute: shown.getUTCMinutes() };
}

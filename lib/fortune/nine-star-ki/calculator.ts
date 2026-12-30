/**
 * 九星気学の計算エンジン
 * 本命星・月命星・日命星・傾斜宮・最大吉方を計算
 */

import {
  STAR_NAMES,
  ELEMENT_MAP,
  LUCKY_COLORS,
  CHARACTERISTICS,
  PALACE_DEFAULT_STAR,
  CHUKYU_KEISHA,
  WUXING_OF_STAR,
  STARS_BY_WUXING,
  WUXING_NEXT,
  WUXING_PREV
} from './constants';
import {
  getKigakuYearMonth,
  getMonthCenterStar,
  getYearCenterStar
} from './koyomi';
import type { Gender, NineStarKiProfile, NineStarKiReading } from '@/types/fortune';
import type { PalaceKey } from './constants';

/**
 * 本命星（年命星）を計算
 * @param birthDate 生年月日
 * @returns 本命星（1-9）
 */
export function calculateHonmeiStar(birthDate: Date): number {
  return getYearCenterStar(getKigakuYearMonth(birthDate).year);
}

/**
 * 月命星（月生命）を計算
 * @param birthDate 生年月日
 * @param honmeiStar 本命星
 * @returns 月命星（1-9）
 */
export function calculateMonthStar(birthDate: Date, honmeiStar: number): number {
  return getMonthCenterStar(honmeiStar, getKigakuYearMonth(birthDate).month);
}

/**
 * 月命星を中宮に置いた盤を作る
 * @param centerStar 中宮星
 * @returns 宮ごとの回座星
 */
function buildBoard(centerStar: number): Record<PalaceKey, number> {
  const result = {} as Record<PalaceKey, number>;

  for (const [palace, defStar] of Object.entries(PALACE_DEFAULT_STAR) as [PalaceKey, number][]) {
    const star = ((centerStar + (defStar - 5) - 1) % 9 + 9) % 9 + 1;
    result[palace] = star;
  }

  return result;
}

/**
 * 傾斜宮を計算
 * @param honmei 本命星
 * @param getsumei 月命星
 * @param gender 性別。中宮傾斜で本命星・月命星が5の場合のみ必要
 * @returns 傾斜宮キー
 */
export function calculateKeishakyu(
  honmei: number,
  getsumei: number,
  gender: Gender = 'male'
): PalaceKey {
  if (honmei === getsumei) {
    const entry = CHUKYU_KEISHA[honmei];
    if (entry.default) return entry.default;
    return gender === 'female' ? entry.female! : entry.male!;
  }

  const board = buildBoard(getsumei);
  for (const [palace, star] of Object.entries(board) as [PalaceKey, number][]) {
    if (star === honmei) return palace;
  }

  throw new Error(`Keisha not found: honmei=${honmei} getsumei=${getsumei}`);
}

/**
 * 相性の良い九星（同じ五行・生じる五行・生じられる五行の星）
 * @param star 星番号
 * @returns 星番号の一覧（五黄や本人の星も含む）
 */
export function getCompatibleStars(star: number): number[] {
  const wuxing = WUXING_OF_STAR[star];
  return [wuxing, WUXING_NEXT[wuxing], WUXING_PREV[wuxing]].flatMap((w) => STARS_BY_WUXING[w]);
}

/**
 * 最大吉方を計算
 * 本命星・月命星の両方と相性の良い九星
 * @param honmei 本命星
 * @param getsumei 月命星
 * @returns 最大吉方の星番号
 */
export function calculateMaxKippou(honmei: number, getsumei: number): number[] {
  const getsumeiStars = getCompatibleStars(getsumei);

  return getCompatibleStars(honmei).filter(
    (star) => getsumeiStars.includes(star) && star !== honmei && star !== getsumei && star !== 5
  );
}

/**
 * 九星気学の完全なプロフィールを計算
 * @param birthDate 生年月日
 * @param gender 性別
 * @returns 九星気学プロフィール
 */
export function calculateNineStarKiProfile(
  birthDate: Date,
  gender: Gender = 'male'
): NineStarKiProfile {
  // 本命星を計算
  const honmei = calculateHonmeiStar(birthDate);

  // 月命星を計算
  const getsumesei = calculateMonthStar(birthDate, honmei);

  // 傾斜宮を計算
  const keishakyu = calculateKeishakyu(honmei, getsumesei, gender);

  // 最大吉方を計算
  const maxKippou = calculateMaxKippou(honmei, getsumesei);

  return {
    honmei,
    getsumesei,
    keishakyu,
    maxKippou
  };
}

/**
 * 詳細な九星気学の解釈を生成
 * @param birthDate 生年月日
 * @param gender 性別
 * @returns 詳細な九星気学の読み取り結果
 */
export function generateNineStarKiReading(
  birthDate: Date,
  gender: Gender = 'male'
): NineStarKiReading {
  const profile = calculateNineStarKiProfile(birthDate, gender);

  return {
    ...profile,
    starName: STAR_NAMES[profile.honmei],
    element: ELEMENT_MAP[profile.honmei],
    characteristics: CHARACTERISTICS[profile.honmei],
    luckyColors: LUCKY_COLORS[profile.honmei],
    monthStarName: STAR_NAMES[profile.getsumesei],
    interpretation: {
      personality: `あなたの本命星は${STAR_NAMES[profile.honmei]}です。${ELEMENT_MAP[profile.honmei]}の性質を持ち、${CHARACTERISTICS[profile.honmei].slice(0, 3).join('、')}という特徴があります。`,
      talents: `月命星は${STAR_NAMES[profile.getsumesei]}で、内面には${ELEMENT_MAP[profile.getsumesei]}の才能が秘められています。`,
      tendencies: `日々の生活においては本命星と月命星の性質が組み合わさって表れます。`
    }
  };
}

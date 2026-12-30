/**
 * 九星気学の計算ロジック
 * 生年月日から本命星・月命星を計算
 */

import {
  getKigakuYearMonth,
  getMonthCenterStar,
  getYearCenterStar,
} from './nine-star-ki/koyomi';

export type NineStarNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export const NINE_STARS = {
  1: '一白水星',
  2: '二黒土星',
  3: '三碧木星',
  4: '四緑木星',
  5: '五黄土星',
  6: '六白金星',
  7: '七赤金星',
  8: '八白土星',
  9: '九紫火星',
} as const;

export const FIVE_ELEMENTS = {
  1: '水',
  2: '土',
  3: '木',
  4: '木',
  5: '土',
  6: '金',
  7: '金',
  8: '土',
  9: '火',
} as const;

/**
 * 本命星を計算
 * @param birthDate 生年月日
 * @returns 本命星の番号（1-9）
 */
export function calculateMainStar(birthDate: Date): NineStarNumber {
  return getYearCenterStar(getKigakuYearMonth(birthDate).year) as NineStarNumber;
}

/**
 * 月命星を計算
 * @param birthDate 生年月日
 * @param mainStar 本命星
 * @returns 月命星の番号（1-9）
 */
export function calculateMonthlyStar(birthDate: Date, mainStar: NineStarNumber): NineStarNumber {
  return getMonthCenterStar(mainStar, getKigakuYearMonth(birthDate).month) as NineStarNumber;
}

/**
 * 九星の詳細情報
 */
export interface NineStarInfo {
  number: NineStarNumber;
  name: string;
  element: string;
  description: string;
}

/**
 * 九星の基本情報を取得
 */
export function getNineStarInfo(starNumber: NineStarNumber): NineStarInfo {
  const descriptions: Record<NineStarNumber, string> = {
    1: '智慧と柔軟性を持つ水の星。深い洞察力と適応力が特徴です。',
    2: '母なる大地のように育成力に優れた土の星。忍耐強くサポート力があります。',
    3: '若木のような成長力と行動力を持つ木の星。エネルギッシュで前向きです。',
    4: '大樹のような調和力と柔軟性を持つ木の星。コミュニケーション力に優れます。',
    5: '帝王の星。最強のエネルギーと破壊・再生の力を持つ土の星です。',
    6: '天のような高いリーダーシップを持つ金の星。完璧主義で正義感が強いです。',
    7: '喜びと表現力に優れた金の星。社交的で人生を楽しむ力があります。',
    8: '山のような変革力を持つ土の星。独立心が強く転換点を迎えやすいです。',
    9: '太陽のような知性と華やかさを持つ火の星。芸術性と洞察力に優れます。',
  };

  return {
    number: starNumber,
    name: NINE_STARS[starNumber],
    element: FIVE_ELEMENTS[starNumber],
    description: descriptions[starNumber],
  };
}

/**
 * 生年月日から完全な九星診断を取得
 */
export interface NineStarDiagnosis {
  birthDate: Date;
  mainStar: NineStarInfo;
  monthlyStar: NineStarInfo;
  age: number;
}

/**
 * 九星診断を実行
 */
export function diagnoseNineStar(birthDate: Date): NineStarDiagnosis {
  const mainStarNumber = calculateMainStar(birthDate);
  const monthlyStarNumber = calculateMonthlyStar(birthDate, mainStarNumber);

  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear() -
    (today.getMonth() < birthDate.getMonth() ||
     (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate()) ? 1 : 0);

  return {
    birthDate,
    mainStar: getNineStarInfo(mainStarNumber),
    monthlyStar: getNineStarInfo(monthlyStarNumber),
    age,
  };
}

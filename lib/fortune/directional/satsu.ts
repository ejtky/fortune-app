/**
 * 殺（Satsu）の計算
 * 凶方位の判定システム
 */

import type { DirectionKey } from './constants';
import type { LoshuLayout } from './loshu';
import { getDirectionOfStar, getHomeDirection } from './loshu';
import {
  getDayEtoBranch,
  getEtoBranchName,
  getMonthEtoBranch,
  getOppositeEtoBranch,
  getOppositeEtoDirection,
  getYearEtoBranch,
} from './eto-tables';

/**
 * 殺の種類
 */
export type SatsuType =
  | 'gooh'        // 五黄殺 - 五黄土星のある方位（最凶）
  | 'anken'       // 暗剣殺 - 五黄殺の対極方位
  | 'honmei'      // 本命殺 - 本命星のある方位
  | 'honmeiteki'  // 本命的殺 - 本命殺の対極方位
  | 'tsukimei'    // 月命殺 - 月命星のある方位
  | 'tsukimeiteki' // 月命的殺 - 月命殺の対極方位
  | 'saiha'       // 歳破 - 年の対極方位
  | 'getsuha'     // 月破 - 月の対極方位
  | 'nippa'       // 日破 - 日の対極方位
  | 'shoni';      // 小児殺 - 年の十二支と月で決まる方位

/**
 * 殺の情報
 */
export interface SatsuInfo {
  type: SatsuType;
  name: string;
  direction: DirectionKey | 'CENTER';
  severity: 'critical' | 'high' | 'medium';
  description: string;
}

interface SatsuCalculationOptions {
  boardType?: 'year' | 'month' | 'day' | 'time';
  year?: number;
  month?: number;
  day?: number;
}

/**
 * 対極方位を取得
 *
 * @param direction 方位
 * @returns 対極の方位
 */
export function getOppositeDirection(direction: DirectionKey | 'CENTER'): DirectionKey | 'CENTER' {
  const oppositeMap: Record<DirectionKey | 'CENTER', DirectionKey | 'CENTER'> = {
    N: 'S',
    NE: 'SW',
    E: 'W',
    SE: 'NW',
    S: 'N',
    SW: 'NE',
    W: 'E',
    NW: 'SE',
    CENTER: 'CENTER'
  };

  return oppositeMap[direction];
}

/**
 * 五黄殺を計算
 *
 * 五黄土星のある方位は最も凶とされる
 *
 * @param layout 洛書配置
 * @returns 五黄殺の情報
 */
export function calculateGoohSatsu(layout: LoshuLayout): SatsuInfo | null {
  const direction = getDirectionOfStar(layout, 5); // 五黄土星

  if (!direction || direction === 'CENTER') {
    return null;
  }

  return {
    type: 'gooh',
    name: '五黄殺',
    direction,
    severity: 'critical',
    description: '五黄土星のある方位。最も強力な凶方位です。この方位への移動や新規事業の開始は避けてください。'
  };
}

/**
 * 暗剣殺を計算
 *
 * 五黄殺の対極方位
 *
 * @param layout 洛書配置
 * @returns 暗剣殺の情報
 */
export function calculateAnkenSatsu(layout: LoshuLayout): SatsuInfo | null {
  const goohDirection = getDirectionOfStar(layout, 5);

  if (!goohDirection || goohDirection === 'CENTER') {
    return null;
  }

  const ankenDirection = getOppositeDirection(goohDirection);

  if (ankenDirection === 'CENTER') {
    return null;
  }

  return {
    type: 'anken',
    name: '暗剣殺',
    direction: ankenDirection,
    severity: 'critical',
    description: '五黄殺の対極方位。突発的なトラブルや事故の暗示があります。慎重な行動が必要です。'
  };
}

/**
 * 本命殺を計算
 *
 * 自分の本命星のある方位
 *
 * @param layout 洛書配置
 * @param honmeiStar 本命星
 * @returns 本命殺の情報
 */
export function calculateHonmeiSatsu(
  layout: LoshuLayout,
  honmeiStar: number
): SatsuInfo | null {
  const direction = getDirectionOfStar(layout, honmeiStar);

  if (!direction || direction === 'CENTER') {
    return null;
  }

  return {
    type: 'honmei',
    name: '本命殺',
    direction,
    severity: 'high',
    description: 'あなたの本命星のある方位。個人的な凶方位です。重要な決断や移動は避けた方が良いでしょう。'
  };
}

/**
 * 月命殺を計算
 *
 * 自分の月命星のある方位
 *
 * @param layout 洛書配置
 * @param tsukimeiStar 月命星
 * @returns 月命殺の情報
 */
export function calculateTsukimeiSatsu(
  layout: LoshuLayout,
  tsukimeiStar: number
): SatsuInfo | null {
  const direction = getDirectionOfStar(layout, tsukimeiStar);

  if (!direction || direction === 'CENTER') {
    return null;
  }

  return {
    type: 'tsukimei',
    name: '月命殺',
    direction,
    severity: 'high',
    description: 'あなたの月命星のある方位。月単位の個人的な凶方位です。重要な外出や移動は避けた方が良いでしょう。'
  };
}

/**
 * 月命的殺を計算
 *
 * 月命殺の対極方位
 *
 * @param layout 洛書配置
 * @param tsukimeiStar 月命星
 * @returns 月命的殺の情報
 */
export function calculateTsukimeiTekiSatsu(
  layout: LoshuLayout,
  tsukimeiStar: number
): SatsuInfo | null {
  const tsukimeiDirection = getDirectionOfStar(layout, tsukimeiStar);

  if (!tsukimeiDirection || tsukimeiDirection === 'CENTER') {
    return null;
  }

  const tekiDirection = getOppositeDirection(tsukimeiDirection);

  if (tekiDirection === 'CENTER') {
    return null;
  }

  return {
    type: 'tsukimeiteki',
    name: '月命的殺',
    direction: tekiDirection,
    severity: 'medium',
    description: '月命殺の対極方位。月命殺ほどではありませんが、注意が必要な方位です。'
  };
}

export const calculateTsukimeitekiSatsu = calculateTsukimeiTekiSatsu;

/**
 * 本命的殺を計算
 *
 * 本命殺の対極方位
 *
 * @param layout 洛書配置
 * @param honmeiStar 本命星
 * @returns 本命的殺の情報
 */
export function calculateHonmeiTekiSatsu(
  layout: LoshuLayout,
  honmeiStar: number
): SatsuInfo | null {
  const honmeiDirection = getDirectionOfStar(layout, honmeiStar);

  if (!honmeiDirection || honmeiDirection === 'CENTER') {
    return null;
  }

  const tekiDirection = getOppositeDirection(honmeiDirection);

  if (tekiDirection === 'CENTER') {
    return null;
  }

  return {
    type: 'honmeiteki',
    name: '本命的殺',
    direction: tekiDirection,
    severity: 'medium',
    description: '本命殺の対極方位。本命殺ほどではありませんが、注意が必要な方位です。'
  };
}

/**
 * 歳破を計算
 *
 * 年の中宮星の対極方位
 *
 * @param layout 洛書配置
 * @returns 歳破の情報
 */
export function calculateSaiha(layout: LoshuLayout): SatsuInfo | null {
  const centerStar = layout.CENTER;
  const homeDirection = getHomeDirection(centerStar);

  if (homeDirection === 'CENTER') {
    return null;
  }

  const saihaDirection = getOppositeDirection(homeDirection);

  if (saihaDirection === 'CENTER') {
    return null;
  }

  return {
    type: 'saiha',
    name: '歳破',
    direction: saihaDirection,
    severity: 'medium',
    description: 'その年特有の凶方位。年間を通じて注意が必要です。'
  };
}

/**
 * 歳破を干支から計算
 */
export function calculateSaihaSatsu(year: number): SatsuInfo | null {
  const branch = getYearEtoBranch(year);
  const oppositeBranch = getOppositeEtoBranch(branch);
  const direction = getOppositeEtoDirection(branch);

  return {
    type: 'saiha',
    name: '歳破',
    direction,
    severity: 'medium',
    description: `${year}年の太歳（${getEtoBranchName(branch)}）の対冲（${getEtoBranchName(oppositeBranch)}）にあたる方位。年間を通じて注意が必要です。`
  };
}

/**
 * 月破を干支から計算
 */
export function calculateGetsuhaSatsu(year: number, month: number): SatsuInfo | null {
  const branch = getMonthEtoBranch(month);
  const oppositeBranch = getOppositeEtoBranch(branch);
  const direction = getOppositeEtoDirection(branch);

  return {
    type: 'getsuha',
    name: '月破',
    direction,
    severity: 'medium',
    description: `${year}年${month}月の月建（${getEtoBranchName(branch)}）の対冲（${getEtoBranchName(oppositeBranch)}）にあたる方位。月内の移動や契約では注意が必要です。`
  };
}

/**
 * 日破を干支から計算
 */
export function calculateNippaSatsu(year: number, month: number, day: number): SatsuInfo | null {
  const branch = getDayEtoBranch(year, month, day);
  const oppositeBranch = getOppositeEtoBranch(branch);
  const direction = getOppositeEtoDirection(branch);

  return {
    type: 'nippa',
    name: '日破',
    direction,
    severity: 'medium',
    description: `${year}年${month}月${day}日の日辰（${getEtoBranchName(branch)}）の対冲（${getEtoBranchName(oppositeBranch)}）にあたる方位。当日の移動では注意が必要です。`
  };
}

// 小児殺が月ごとに動く順（仕様書 §6.2.4）
const SHONI_ORDER: (DirectionKey | 'CENTER')[] = ['CENTER', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE'];

/**
 * 小児殺を年の十二支と月から計算
 *
 * @param year 節入り日の暦の年（1月の月盤なら、気学の年の翌年）
 * @param month 気学の月（暦の月番号）
 */
export function calculateShoniSatsu(year: number, month: number): SatsuInfo | null {
  const kigakuYear = month === 1 ? year - 1 : year;
  const monthsFromFebruary = (month + 10) % 12;
  // 2月は、子・寅・辰・午・申・戌の年（西暦が偶数）は中宮、丑・卯・巳・未・酉・亥の年は南から始まる
  const start = kigakuYear % 2 === 0 ? SHONI_ORDER.indexOf('CENTER') : SHONI_ORDER.indexOf('S');
  const direction = SHONI_ORDER[(start + monthsFromFebruary) % SHONI_ORDER.length];

  if (direction === 'CENTER') {
    return null;
  }

  return {
    type: 'shoni',
    name: '小児殺',
    direction,
    severity: 'medium',
    description: '月ごとに決まる、主に12歳以下の子どもに作用するとされる凶方位。吉方位と重なったときは、吉の効果は消えます。'
  };
}

/**
 * 全ての殺を計算
 *
 * @param layout 洛書配置
 * @param honmeiStar 本命星
 * @param tsukimeiStar 月命星（省略可）
 * @returns 全ての殺のリスト
 */
export function calculateAllSatsu(
  layout: LoshuLayout,
  honmeiStar: number,
  tsukimeiStar?: number,
  options: SatsuCalculationOptions = {}
): SatsuInfo[] {
  const satsuList: SatsuInfo[] = [];

  const gooh = calculateGoohSatsu(layout);
  if (gooh) satsuList.push(gooh);

  const anken = calculateAnkenSatsu(layout);
  if (anken) satsuList.push(anken);

  const honmei = calculateHonmeiSatsu(layout, honmeiStar);
  if (honmei) satsuList.push(honmei);

  const honmeiteki = calculateHonmeiTekiSatsu(layout, honmeiStar);
  if (honmeiteki) satsuList.push(honmeiteki);

  // 月命星が指定されている場合のみ月命殺・月命的殺を計算
  if (tsukimeiStar !== undefined) {
    const tsukimei = calculateTsukimeiSatsu(layout, tsukimeiStar);
    if (tsukimei) satsuList.push(tsukimei);

    const tsukimeiteki = calculateTsukimeiTekiSatsu(layout, tsukimeiStar);
    if (tsukimeiteki) satsuList.push(tsukimeiteki);
  }

  if (options.boardType === 'year' && options.year !== undefined) {
    const saiha = calculateSaihaSatsu(options.year);
    if (saiha) satsuList.push(saiha);
  } else if (options.boardType === 'month' && options.year !== undefined && options.month !== undefined) {
    const getsuha = calculateGetsuhaSatsu(options.year, options.month);
    if (getsuha) satsuList.push(getsuha);

    const shoni = calculateShoniSatsu(options.year, options.month);
    if (shoni) satsuList.push(shoni);
  } else if (
    options.boardType === 'day' &&
    options.year !== undefined &&
    options.month !== undefined &&
    options.day !== undefined
  ) {
    const nippa = calculateNippaSatsu(options.year, options.month, options.day);
    if (nippa) satsuList.push(nippa);
  } else if (options.boardType === undefined) {
    const saiha = calculateSaiha(layout);
    if (saiha) satsuList.push(saiha);
  }

  return satsuList;
}

/**
 * 指定方位に殺があるかチェック
 *
 * @param satsuList 殺のリスト
 * @param direction 方位
 * @returns その方位の殺（なければnull）
 */
export function getSatsuAtDirection(
  satsuList: SatsuInfo[],
  direction: DirectionKey | 'CENTER'
): SatsuInfo | null {
  return satsuList.find(satsu => satsu.direction === direction) || null;
}

/**
 * 方位の危険度を評価
 *
 * @param satsuList 殺のリスト
 * @param direction 方位
 * @returns 危険度（0-100、高いほど危険）
 */
export function evaluateDirectionDanger(
  satsuList: SatsuInfo[],
  direction: DirectionKey | 'CENTER'
): number {
  const satsu = getSatsuAtDirection(satsuList, direction);

  if (!satsu) {
    return 0;
  }

  // 危険度の重み付け
  const severityWeights = {
    critical: 100,
    high: 70,
    medium: 40
  };

  return severityWeights[satsu.severity];
}

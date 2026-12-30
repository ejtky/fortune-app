/**
 * 方位学の統合計算システム
 * Directional Studies Main Calculator
 */

import type { DirectionKey, DirectionQuality } from './constants';
import { BASE_LOSHU_LAYOUT, DIRECTIONS, LEGACY_DIRECTION_QUALITY } from './constants';
import type { DirectionCategory } from './colors';
import {
  CATEGORY_PRIORITY,
  DIRECTION_CATEGORY_LABEL,
  getDirectionColorClass,
  isKippouCategory,
  isKyouCategory,
  pickTopCategory,
} from './colors';
import { classifyHouiShin, classifyMonthShin, type HouiShinName } from './houi-shin';
import type { LoshuBoards, LoshuLayout } from './loshu';
import {
  calculateAllLoshuBoards,
  getStarAtDirection
} from './loshu';
import {
  getEtoBranchName,
  getYearEtoBranch,
  getYearTenkanName,
} from './eto-tables';
import { calculateMaxKippou, getCompatibleStars } from '../nine-star-ki/calculator';
import { getKigakuMonthRange, getKigakuYearMonth } from '../nine-star-ki/koyomi';
import {
  type SatsuInfo,
  calculateAllSatsu,
  calculateAnkenSatsu,
  calculateGetsuhaSatsu,
  calculateGoohSatsu,
  calculateHonmeiSatsu,
  calculateHonmeiTekiSatsu,
  calculateNippaSatsu,
  calculateSaihaSatsu,
  calculateShoniSatsu,
  calculateTsukimeiSatsu,
  calculateTsukimeitekiSatsu,
  getOppositeDirection,
} from './satsu';

export type DirectionBoardType = 'year' | 'month' | 'day' | 'time';
export type DirectionClassification = DirectionCategory[] & { houiShinNames: HouiShinName[] };

/**
 * 方位の分析結果
 */
export interface DirectionAnalysis {
  direction: DirectionKey;
  directionName: string;
  categories: DirectionCategory[];
  topCategory: DirectionCategory;
  colorClass: string;
  quality: DirectionQuality;
  score: number; // 0-100（既存UIの並び替え用）
  yearStar: number;
  monthStar: number;
  dayStar: number;
  satsu: SatsuInfo | null;
  satsuList: SatsuInfo[];
  houiShinNames: HouiShinName[];
  isLucky: boolean;
  reason: string;
}

/**
 * 方位学の完全な読み取り結果
 */
export interface DirectionalReading {
  date: Date;
  honmeiStar: number;
  tsukimeiStar?: number;
  loshuBoards: LoshuBoards;
  directions: DirectionAnalysis[];
  luckyDirections: DirectionKey[];
  summary: string;
}

/**
 * 破（歳破・月破・日破）と小児殺の判定に使う年月日
 * 年盤は気学の年、月盤は気学の月（年は節入り日の暦の年）、日盤・時盤は暦の年月日
 */
function getBreakDateParts(boardType: DirectionBoardType, date: Date): { year: number; month: number; day: number } {
  const calendar = { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  if (boardType === 'day' || boardType === 'time') return calendar;

  const kigaku = getKigakuYearMonth(date);
  if (boardType === 'year') return { ...calendar, year: kigaku.year };

  return { ...calendar, year: getKigakuMonthRange(kigaku).start.getFullYear(), month: kigaku.month };
}

export function classifyDirection(args: {
  direction: DirectionKey;
  honmei: number;
  getsumei: number;
  layout: LoshuLayout;
  boardType: DirectionBoardType;
  date: Date;
}): DirectionClassification {
  const cats = Object.assign([] as DirectionCategory[], {
    houiShinNames: [] as HouiShinName[],
  }) as DirectionClassification;
  const add = (cat: DirectionCategory) => {
    if (!cats.includes(cat)) cats.push(cat);
  };
  const addSatsu = (satsu: SatsuInfo | null) => {
    if (satsu?.direction === args.direction) add(satsu.type);
  };
  const kigaku = getKigakuYearMonth(args.date);
  const breakDate = getBreakDateParts(args.boardType, args.date);

  addSatsu(calculateGoohSatsu(args.layout));
  addSatsu(calculateAnkenSatsu(args.layout));

  if (isTeiiTaichu(args.layout, args.direction)) {
    add('teii_taichu');
  }

  if (args.boardType === 'year') {
    addSatsu(calculateSaihaSatsu(breakDate.year));
  } else if (args.boardType === 'month') {
    addSatsu(calculateGetsuhaSatsu(breakDate.year, breakDate.month));
    addSatsu(calculateShoniSatsu(breakDate.year, breakDate.month));
  } else if (args.boardType === 'day') {
    addSatsu(calculateNippaSatsu(breakDate.year, breakDate.month, breakDate.day));
  }

  addSatsu(calculateHonmeiSatsu(args.layout, args.honmei));
  addSatsu(calculateHonmeiTekiSatsu(args.layout, args.honmei));

  if (isStarNumber(args.getsumei)) {
    addSatsu(calculateTsukimeiSatsu(args.layout, args.getsumei));
    addSatsu(calculateTsukimeitekiSatsu(args.layout, args.getsumei));
  }

  // TODO: 都天殺は暦注テーブル必須・要spec追記

  // 中宮は方位ではないので吉にしない。五黄も吉にしない
  const targetStar = getStarAtDirection(args.layout, args.direction);
  if (args.direction !== 'CENTER' && targetStar !== 5) {
    const hasGetsumei = isStarNumber(args.getsumei);

    if (hasGetsumei && calculateMaxKippou(args.honmei, args.getsumei).includes(targetStar)) {
      add('max_kippou');
    } else if (getCompatibleStars(args.honmei).includes(targetStar)) {
      add('kichi');
    }
  }

  if (cats.length === 0) add('normal');

  // 方位神：年盤は年の神、月盤は月の神、日盤は天道だけ、時盤は無し
  const directionLabel = DIRECTIONS[args.direction];
  if (args.boardType === 'year') {
    cats.houiShinNames = classifyHouiShin(
      getEtoBranchName(getYearEtoBranch(kigaku.year)),
      getYearTenkanName(kigaku.year),
      directionLabel
    );
  } else if (args.boardType === 'month') {
    cats.houiShinNames = classifyMonthShin(kigaku.month, directionLabel);
  } else if (args.boardType === 'day') {
    cats.houiShinNames = classifyMonthShin(kigaku.month, directionLabel).filter((name) => name === '天道');
  }

  return cats;
}

/**
 * 方位の吉凶を評価
 */
export function analyzeDirection(
  direction: DirectionKey,
  loshuBoards: LoshuBoards,
  honmeiStar: number,
  satsuList: SatsuInfo[],
  boardType: DirectionBoardType,
  options: {
    tsukimeiStar?: number;
    date: Date;
  }
): DirectionAnalysis {
  const targetLayout = loshuBoards[boardType];
  const targetStar = getStarAtDirection(targetLayout, direction);
  const yearStar = getStarAtDirection(loshuBoards.year, direction);
  const monthStar = getStarAtDirection(loshuBoards.month, direction);
  const dayStar = getStarAtDirection(loshuBoards.day, direction);

  const categories = classifyDirection({
    direction,
    honmei: honmeiStar,
    getsumei: options.tsukimeiStar ?? 0,
    layout: targetLayout,
    boardType,
    date: options.date,
  });
  const topCategory = pickTopCategory(categories);
  const directionSatsuList = satsuList.filter(item => item.direction === direction);
  // いちばん上の種別と同じ殺。無ければ（定位対冲がいちばん上のとき）その方位の殺のうち優先度がいちばん高いもの
  const satsu =
    directionSatsuList.find(item => item.type === topCategory) ??
    [...directionSatsuList].sort((a, b) => CATEGORY_PRIORITY[b.type] - CATEGORY_PRIORITY[a.type])[0] ??
    null;
  const score = scoreCategories(categories);
  const isLucky = isKippouCategory(categories) && !isKyouCategory(categories);
  const reason = generateReason(direction, categories, satsu, targetStar);

  return {
    direction,
    directionName: DIRECTIONS[direction],
    categories,
    topCategory,
    colorClass: getDirectionColorClass(categories),
    quality: toLegacyQuality(categories),
    score,
    yearStar,
    monthStar,
    dayStar,
    satsu,
    // 赤い欄は、札の語（categories）と同じ順で出す
    satsuList: [...directionSatsuList].sort((a, b) => categories.indexOf(a.type) - categories.indexOf(b.type)),
    houiShinNames: categories.houiShinNames,
    isLucky,
    reason
  };
}

function isStarNumber(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 9;
}

function isTeiiTaichu(layout: LoshuLayout, direction: DirectionKey): boolean {
  if (direction === 'CENTER') return false;

  const opposite = getOppositeDirection(direction);
  if (opposite === 'CENTER') return false;

  return layout[direction] === BASE_LOSHU_LAYOUT[opposite];
}

function scoreCategories(cats: DirectionCategory[]): number {
  const top = pickTopCategory(cats);

  if (CATEGORY_PRIORITY[top] >= CATEGORY_PRIORITY.gooh) return 0;
  if (CATEGORY_PRIORITY[top] >= CATEGORY_PRIORITY.honmei) return 15;
  if (CATEGORY_PRIORITY[top] >= CATEGORY_PRIORITY.teii_taichu) return 40;
  if (top === 'max_kippou') return 90;
  if (top === 'kichi') return 70;
  return 50;
}

function toLegacyQuality(cats: DirectionCategory[]): DirectionQuality {
  const top = pickTopCategory(cats);

  if (CATEGORY_PRIORITY[top] >= CATEGORY_PRIORITY.honmei) return LEGACY_DIRECTION_QUALITY.AVOID;
  if (CATEGORY_PRIORITY[top] >= CATEGORY_PRIORITY.teii_taichu) return LEGACY_DIRECTION_QUALITY.CAUTION;
  if (top === 'max_kippou') return LEGACY_DIRECTION_QUALITY.EXCELLENT;
  if (top === 'kichi') return LEGACY_DIRECTION_QUALITY.GOOD;
  return LEGACY_DIRECTION_QUALITY.NEUTRAL;
}

/**
 * 理由を生成
 */
function generateReason(
  direction: DirectionKey,
  cats: DirectionCategory[],
  satsu: SatsuInfo | null,
  targetStar: number
): string {
  const starNames: Record<number, string> = {
    1: '一白水星', 2: '二黒土星', 3: '三碧木星',
    4: '四緑木星', 5: '五黄土星', 6: '六白金星',
    7: '七赤金星', 8: '八白土星', 9: '九紫火星'
  };

  const top = pickTopCategory(cats);
  let reason = `${DIRECTIONS[direction]}には${starNames[targetStar]}が回座しています。`;

  if (satsu && satsu.type === top) {
    reason += `${satsu.name}にあたり、${satsu.description}`;
  } else if (CATEGORY_PRIORITY[top] >= CATEGORY_PRIORITY.teii_taichu) {
    reason += `${DIRECTION_CATEGORY_LABEL[top]}にあたるため、重要な移動や新規事業は慎重に判断してください。`;
  } else if (top === 'max_kippou') {
    reason += `最大吉方です。移動や開運行動に活用しやすい方位です。`;
  } else if (top === 'kichi') {
    reason += `吉方位です。通常の移動や活動に向いています。`;
  } else {
    reason += `吉凶の付かない方位です。`;
  }

  return reason;
}

/** 方位を吉方位と凶方位に分ける。中宮は方位ではないので入れない（仕様書 §6.2.3） */
export function splitDirections(directions: DirectionAnalysis[]): { kichi: DirectionAnalysis[]; kyou: DirectionAnalysis[] } {
  const around = directions.filter(d => d.direction !== 'CENTER');
  return {
    kichi: around.filter(d => d.isLucky),
    kyou: around.filter(d => isKyouCategory(d.categories)),
  };
}

/**
 * 完全な方位学の読み取りを生成
 */
export function generateDirectionalReading(
  date: Date,
  honmeiStar: number,
  tsukimeiStar?: number,
  boardType: DirectionBoardType = 'month'
): DirectionalReading {
  const loshuBoards = calculateAllLoshuBoards(date);
  const targetLoshuLayout = loshuBoards[boardType];

  const satsuList = calculateAllSatsu(targetLoshuLayout, honmeiStar, tsukimeiStar, {
    boardType,
    ...getBreakDateParts(boardType, date),
  });

  const directions = (Object.keys(DIRECTIONS) as DirectionKey[]).map(direction =>
    analyzeDirection(direction, loshuBoards, honmeiStar, satsuList, boardType, {
      tsukimeiStar,
      date,
    })
  );

  // 吉の方位（中宮を除く）を点数の高い順に（最大吉方が先）
  const luckyDirections = directions
    .filter(d => d.direction !== 'CENTER' && d.isLucky && !d.satsu)
    .sort((a, b) => b.score - a.score)
    .map(d => d.direction);
  const summary = generateSummary(date, directions, luckyDirections, satsuList);

  return {
    date,
    honmeiStar,
    tsukimeiStar,
    loshuBoards,
    directions,
    luckyDirections,
    summary
  };
}

/**
 * サマリーを生成
 */
function generateSummary(
  date: Date,
  directions: DirectionAnalysis[],
  luckyDirections: DirectionKey[],
  satsuList: SatsuInfo[]
): string {
  const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  // 凶の方位（中宮を除く）を強い順に
  const kyouDirections = splitDirections(directions).kyou
    .sort((a, b) => CATEGORY_PRIORITY[b.topCategory] - CATEGORY_PRIORITY[a.topCategory])
    .map(d => d.direction);
  const joinNames = (keys: DirectionKey[]) =>
    keys.length > 0 ? keys.map(d => DIRECTIONS[d]).join('、') : 'なし';

  let summary = `${dateStr}の方位\n\n`;
  summary += `◎ 吉方位: ${joinNames(luckyDirections)}\n`;
  summary += `× 凶方位: ${joinNames(kyouDirections)}\n\n`;

  if (satsuList.length > 0) {
    summary += `【注意すべき殺】\n`;
    satsuList.forEach(satsu => {
      const dirName = satsu.direction === 'CENTER' ? '中央' : DIRECTIONS[satsu.direction as DirectionKey];
      summary += `• ${satsu.name}（${dirName}）: ${satsu.description}\n`;
    });
  }

  return summary;
}

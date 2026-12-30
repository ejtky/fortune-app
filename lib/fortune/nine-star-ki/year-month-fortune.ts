/**
 * 九星気学の年運・月運計算
 * Year and Month Fortune Calculation
 */

import { STAR_NAMES, ELEMENT_MAP } from './constants';
import { getYearCenterStar } from './koyomi';
import { generateDirectionalReading, type DirectionAnalysis } from '../directional/calculator';
import {
  CATEGORY_PRIORITY,
  DIRECTION_CATEGORY_LABEL,
  isKyouCategory,
} from '../directional/colors';

export type FortuneLevel = 'excellent' | 'good' | 'neutral' | 'caution' | 'challenging';

export interface DirectionalFortune {
  direction: string;
  star: number;
  starName: string;
  element: string;
  level: FortuneLevel;
  description: string;
  advice: string;
}

export interface MonthFortune {
  year: number;
  month: number;
  centerStar: number;
  centerStarName: string;
  overallLevel: FortuneLevel;
  overallDescription: string;
  keyTheme: string;
  luckyDirections: string[];
  cautionDirections: string[];
  advice: string;
  directionalFortunes: DirectionalFortune[];
}

export interface YearFortune {
  year: number;
  centerStar: number;
  centerStarName: string;
  overallLevel: FortuneLevel;
  overallDescription: string;
  yearTheme: string;
  luckyMonths: number[];
  cautionMonths: number[];
  annualAdvice: string;
  monthlyFortunes: MonthFortune[];
}

/**
 * 方位ごとの運勢を作る（吉凶は月盤の判定結果を使う）
 */
function calculateDirectionalFortunes(
  directions: DirectionAnalysis[],
  userStar: number
): DirectionalFortune[] {
  return directions
    .filter((analysis) => analysis.direction !== 'CENTER')
    .map((analysis) => {
      const star = analysis.monthStar;

      return {
        direction: analysis.directionName,
        star,
        starName: STAR_NAMES[star],
        element: ELEMENT_MAP[star],
        ...describeDirection(analysis, userStar)
      };
    });
}

/**
 * 判定結果から、段階と文を決める
 */
function describeDirection(
  analysis: DirectionAnalysis,
  userStar: number
): { level: FortuneLevel; description: string; advice: string } {
  const { directionName, categories, topCategory, isLucky, monthStar } = analysis;

  if (isKyouCategory(categories)) {
    const description = `${directionName}は${DIRECTION_CATEGORY_LABEL[topCategory]}の方位です。`;

    return CATEGORY_PRIORITY[topCategory] >= CATEGORY_PRIORITY.honmei
      ? {
          level: 'challenging',
          description,
          advice: 'この方位への移動や重要な決断は避けましょう。特に引っ越しや新規事業の開始には不向きです。'
        }
      : {
          level: 'caution',
          description,
          advice: '長期滞在や重要な決断は避けた方が無難です。短期的な用事程度に留めましょう。'
        };
  }

  if (isLucky) {
    const relationship = evaluateDirectionalRelationship(userStar, monthStar, directionName);
    if (relationship.level === 'excellent' || relationship.level === 'good') return relationship;

    return {
      level: 'good',
      description: `${directionName}はあなたと同じ五行の星が回る吉方位です。`,
      advice: relationship.advice
    };
  }

  return {
    level: 'neutral',
    description: `${directionName}は中立的な方位です。特別な吉凶はありません。`,
    advice: '通常通りの行動で問題ありません。ただし、慎重さは忘れずに。'
  };
}

/**
 * 方位の吉凶を評価
 */
function evaluateDirectionalRelationship(
  userStar: number,
  directionStar: number,
  direction: string
): { level: FortuneLevel; description: string; advice: string } {
  const userElement = ELEMENT_MAP[userStar];
  const dirElement = ELEMENT_MAP[directionStar];

  // 本命星と同じ星 - 本命殺（凶方位）
  if (userStar === directionStar) {
    return {
      level: 'challenging',
      description: `${direction}は本命殺の方位です。自分自身の星があるため、エネルギーが強すぎて不調和を起こす可能性があります。`,
      advice: 'この方位への移動や重要な決断は避けましょう。特に引っ越しや新規事業の開始には不向きです。'
    };
  }

  // 五行の相生関係をチェック
  const generationMap: Record<string, string> = {
    '木': '火',
    '火': '土',
    '土': '金',
    '金': '水',
    '水': '木'
  };

  // 相生（吉方位）
  if (generationMap[userElement] === dirElement) {
    return {
      level: 'excellent',
      description: `${direction}はあなたのエネルギーを高める吉方位です。${userElement}が${dirElement}を生じる相生の関係にあります。`,
      advice: '積極的に活用できる方位です。この方位への旅行や引っ越し、商談などは良い結果をもたらします。'
    };
  }

  if (generationMap[dirElement] === userElement) {
    return {
      level: 'good',
      description: `${direction}はサポートを受けられる方位です。${dirElement}があなたの${userElement}を育ててくれます。`,
      advice: '助けや協力を得られる方位です。人との出会いや新しい学びに適しています。'
    };
  }

  // 相剋関係をチェック
  const controllingMap: Record<string, string> = {
    '木': '土',
    '土': '水',
    '水': '火',
    '火': '金',
    '金': '木'
  };

  if (controllingMap[userElement] === dirElement) {
    return {
      level: 'caution',
      description: `${direction}はあなたが抑制する方位です。エネルギーを消耗しやすい傾向があります。`,
      advice: '長期滞在や重要な決断は避けた方が無難です。短期的な用事程度に留めましょう。'
    };
  }

  if (controllingMap[dirElement] === userElement) {
    return {
      level: 'challenging',
      description: `${direction}はあなたを抑制する方位です。プレッシャーを感じたり、思うように進まないことがあります。`,
      advice: 'できるだけ避けたい方位です。やむを得ない場合は、十分な準備と慎重な行動を心がけてください。'
    };
  }

  // その他（中立）
  return {
    level: 'neutral',
    description: `${direction}は中立的な方位です。特別な吉凶はありません。`,
    advice: '通常通りの行動で問題ありません。ただし、慎重さは忘れずに。'
  };
}

/**
 * 月運を計算
 */
export function calculateMonthFortune(
  year: number,
  month: number,
  userStar: number
): MonthFortune {
  // 15日は必ずその月の節入りの後
  const reading = generateDirectionalReading(new Date(year, month - 1, 15), userStar, undefined, 'month');
  const centerStar = reading.loshuBoards.month.CENTER;
  const centerStarName = STAR_NAMES[centerStar];
  const directionalFortunes = calculateDirectionalFortunes(reading.directions, userStar);

  // 吉方位と凶方位を抽出
  const luckyDirections = directionalFortunes
    .filter(d => d.level === 'excellent' || d.level === 'good')
    .map(d => d.direction);

  const cautionDirections = directionalFortunes
    .filter(d => d.level === 'challenging' || d.level === 'caution')
    .map(d => d.direction);

  // 総合運勢レベルを判定（8方位の星と本命星の五行の関係の数で決める）
  const relationshipLevels = directionalFortunes.map(
    d => evaluateDirectionalRelationship(userStar, d.star, d.direction).level
  );
  const excellentCount = relationshipLevels.filter(level => level === 'excellent').length;
  const challengingCount = relationshipLevels.filter(level => level === 'challenging').length;

  let overallLevel: FortuneLevel = 'neutral';
  if (excellentCount >= 3) overallLevel = 'excellent';
  else if (excellentCount >= 2) overallLevel = 'good';
  else if (challengingCount >= 3) overallLevel = 'challenging';
  else if (challengingCount >= 2) overallLevel = 'caution';

  const monthThemes: Record<number, string> = {
    1: '新年の計画と準備',
    2: '新しいスタートの時期',
    3: '成長と発展',
    4: '調和とバランス',
    5: '活動と拡大',
    6: '調整と見直し',
    7: '収穫と実り',
    8: '変化と転換',
    9: '整理と準備',
    10: '深化と充実',
    11: '内省と学び',
    12: '締めくくりと感謝'
  };

  return {
    year,
    month,
    centerStar,
    centerStarName,
    overallLevel,
    overallDescription: `${month}月は${centerStarName}が中宮に入る月です。`,
    keyTheme: monthThemes[month],
    luckyDirections,
    cautionDirections,
    advice: luckyDirections.length > 0
      ? `${month}月は${monthThemes[month]}の時期です。吉方位（${luckyDirections.join('、')}）を活用して、積極的に行動しましょう。`
      : `${month}月は${monthThemes[month]}の時期です。この月は吉方位がありません。`,
    directionalFortunes
  };
}

/**
 * 年運を計算
 */
export function calculateYearFortune(year: number, userStar: number): YearFortune {
  const centerStar = getYearCenterStar(year);
  const centerStarName = STAR_NAMES[centerStar];

  // 12ヶ月分の月運を計算
  const monthlyFortunes = Array.from({ length: 12 }, (_, i) =>
    calculateMonthFortune(year, i + 1, userStar)
  );

  // 吉月と凶月を判定
  const luckyMonths = monthlyFortunes
    .filter(m => m.overallLevel === 'excellent' || m.overallLevel === 'good')
    .map(m => m.month);

  const cautionMonths = monthlyFortunes
    .filter(m => m.overallLevel === 'challenging' || m.overallLevel === 'caution')
    .map(m => m.month);

  // 年全体の運勢レベル
  const excellentMonthCount = monthlyFortunes.filter(m => m.overallLevel === 'excellent').length;
  const challengingMonthCount = monthlyFortunes.filter(m => m.overallLevel === 'challenging').length;

  let overallLevel: FortuneLevel = 'neutral';
  if (excellentMonthCount >= 4) overallLevel = 'excellent';
  else if (excellentMonthCount >= 2) overallLevel = 'good';
  else if (challengingMonthCount >= 4) overallLevel = 'challenging';
  else if (challengingMonthCount >= 2) overallLevel = 'caution';

  const yearThemes: Record<number, string> = {
    1: '静かな知恵と準備の年',
    2: '堅実な基盤作りの年',
    3: '成長と発展の年',
    4: '調和と人脈の年',
    5: '中心となって活躍する年',
    6: '責任と完成の年',
    7: '収穫と喜びの年',
    8: '変化と継承の年',
    9: '完成と新たな始まりの年'
  };

  return {
    year,
    centerStar,
    centerStarName,
    overallLevel,
    overallDescription: `${year}年は${centerStarName}が中宮に入る年です。`,
    yearTheme: yearThemes[centerStar],
    luckyMonths,
    cautionMonths,
    annualAdvice: `${year}年は${yearThemes[centerStar]}となります。特に${luckyMonths.slice(0, 3).join('月、')}月が運気の高い時期です。計画的に行動しましょう。`,
    monthlyFortunes
  };
}

/**
 * 運勢レベルに応じた色を取得
 */
export function getFortuneLevelColor(level: FortuneLevel): string {
  switch (level) {
    case 'excellent':
      return 'bg-green-100 border-green-300 text-green-900';
    case 'good':
      return 'bg-blue-100 border-blue-300 text-blue-900';
    case 'neutral':
      return 'bg-gray-100 border-gray-300 text-gray-900';
    case 'caution':
      return 'bg-yellow-100 border-yellow-400 text-yellow-900';
    case 'challenging':
      return 'bg-red-100 border-red-300 text-red-900';
  }
}

/**
 * 運勢レベルのラベルを取得
 */
export function getFortuneLevelLabel(level: FortuneLevel): string {
  switch (level) {
    case 'excellent':
      return '大吉';
    case 'good':
      return '吉';
    case 'neutral':
      return '中吉';
    case 'caution':
      return '小凶';
    case 'challenging':
      return '凶';
  }
}

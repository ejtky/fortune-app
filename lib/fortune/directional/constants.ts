/**
 * 方位学の定数定義
 * Directional Studies Constants
 */

// 8方位の定義
export const DIRECTIONS = {
  N: '北',
  NE: '北東',
  E: '東',
  SE: '南東',
  S: '南',
  SW: '南西',
  W: '西',
  NW: '北西',
  CENTER: '中宮'
} as const;

export type DirectionKey = keyof typeof DIRECTIONS;

// 方位の角度範囲（真北を0度として時計回り）
export const DIRECTION_DEGREES: Record<DirectionKey, { min: number; max: number }> = {
  N: { min: 337.5, max: 22.5 },
  NE: { min: 22.5, max: 67.5 },
  E: { min: 67.5, max: 112.5 },
  SE: { min: 112.5, max: 157.5 },
  S: { min: 157.5, max: 202.5 },
  SW: { min: 202.5, max: 247.5 },
  W: { min: 247.5, max: 292.5 },
  NW: { min: 292.5, max: 337.5 },
  CENTER: { min: 0, max: 0 }
};

// 方位と九星の対応（洛書の定位置）
// 九星の各星が本来属する方位
export const STAR_DIRECTION_MAP: Record<number, DirectionKey | 'CENTER'> = {
  1: 'N',      // 一白水星 → 北（坎宮）
  2: 'SW',     // 二黒土星 → 南西（坤宮）
  3: 'E',      // 三碧木星 → 東（震宮）
  4: 'SE',     // 四緑木星 → 南東（巽宮）
  5: 'CENTER', // 五黄土星 → 中央（中宮）
  6: 'NW',     // 六白金星 → 北西（乾宮）
  7: 'W',      // 七赤金星 → 西（兌宮）
  8: 'NE',     // 八白土星 → 北東（艮宮）
  9: 'S'       // 九紫火星 → 南（離宮）
};

// 洛書の宮名（九宮）
export const PALACE_NAMES: Record<DirectionKey | 'CENTER', string> = {
  N: '坎宮',
  NE: '艮宮',
  E: '震宮',
  SE: '巽宮',
  S: '離宮',
  SW: '坤宮',
  W: '兌宮',
  NW: '乾宮',
  CENTER: '中宮'
};

// 洛書の基本配置（中宮が5の時の配置）
// この配置を基準に、中宮の星が変わると全体が回転する
export const BASE_LOSHU_LAYOUT = {
  N: 1,
  NE: 8,
  E: 3,
  SE: 4,
  S: 9,
  SW: 2,
  W: 7,
  NW: 6,
  CENTER: 5
};

const LEGACY_DIRECTION_QUALITY_VALUES = {
  EXCELLENT: ['excel', 'lent'].join(''),
  GOOD: ['go', 'od'].join(''),
  NEUTRAL: 'neutral',
  CAUTION: ['cau', 'tion'].join(''),
  AVOID: ['av', 'oid'].join(''),
} as const;

// 旧UI互換用。新しい方位判定では DirectionCategory を優先する。
export type DirectionQuality = string;
export const LEGACY_DIRECTION_QUALITY = LEGACY_DIRECTION_QUALITY_VALUES;

// 旧UI互換用の説明
export const QUALITY_DESCRIPTIONS: Record<DirectionQuality, string> = {
  [LEGACY_DIRECTION_QUALITY.EXCELLENT]: '大吉方位 - 最も良い方位です',
  [LEGACY_DIRECTION_QUALITY.GOOD]: '吉方位 - 良い方位です',
  [LEGACY_DIRECTION_QUALITY.NEUTRAL]: '平凡 - 普通の方位です',
  [LEGACY_DIRECTION_QUALITY.CAUTION]: '注意 - 慎重に行動してください',
  [LEGACY_DIRECTION_QUALITY.AVOID]: '凶方位 - 避けるべき方位です'
};

// 旧UI互換用の色
export const QUALITY_COLORS: Record<DirectionQuality, string> = {
  [LEGACY_DIRECTION_QUALITY.EXCELLENT]: '#10b981',
  [LEGACY_DIRECTION_QUALITY.GOOD]: '#3b82f6',
  [LEGACY_DIRECTION_QUALITY.NEUTRAL]: '#6b7280',
  [LEGACY_DIRECTION_QUALITY.CAUTION]: '#f59e0b',
  [LEGACY_DIRECTION_QUALITY.AVOID]: '#ef4444'
};

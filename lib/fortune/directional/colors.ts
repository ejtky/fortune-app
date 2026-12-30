import type { DirectionKey } from './constants';

export type DirectionCategory =
  | 'max_kippou'
  | 'kichi'
  | 'normal'
  | 'honmei'
  | 'honmeiteki'
  | 'tsukimei'
  | 'tsukimeiteki'
  | 'teii_taichu'
  | 'shoni'
  | 'gooh'
  | 'anken'
  | 'saiha'
  | 'getsuha'
  | 'nippa'
  | 'toten';

export type DirectionCategoryMap = Partial<Record<DirectionKey, DirectionCategory[]>>;

export const DIRECTION_COLOR_CLASS: Record<DirectionCategory, string> = {
  gooh: 'bg-red-800/40',
  anken: 'bg-red-800/40',
  saiha: 'bg-red-800/40',
  toten: 'bg-red-800/40',
  getsuha: 'bg-orange-400/40',
  nippa: 'bg-orange-400/40',
  honmei: 'bg-orange-400/40',
  honmeiteki: 'bg-orange-400/40',
  tsukimei: 'bg-orange-400/40',
  tsukimeiteki: 'bg-orange-400/40',
  teii_taichu: 'bg-orange-400/40',
  shoni: 'bg-orange-400/40',
  max_kippou: 'bg-blue-700/60',
  kichi: 'bg-lime-500/40',
  normal: 'bg-white',
};

export const DIRECTION_TEXT_CLASS: Record<DirectionCategory, string> = {
  gooh: 'text-white',
  anken: 'text-white',
  saiha: 'text-white',
  toten: 'text-white',
  getsuha: 'text-gray-900',
  nippa: 'text-gray-900',
  honmei: 'text-gray-900',
  honmeiteki: 'text-gray-900',
  tsukimei: 'text-gray-900',
  tsukimeiteki: 'text-gray-900',
  teii_taichu: 'text-gray-900',
  shoni: 'text-gray-900',
  max_kippou: 'text-white',
  kichi: 'text-white',
  normal: 'text-white',
};

export const DIRECTION_BADGE_CLASS: Record<DirectionCategory, string> = {
  gooh: 'bg-red-100 text-red-800 border-red-300',
  anken: 'bg-red-100 text-red-800 border-red-300',
  saiha: 'bg-red-100 text-red-800 border-red-300',
  toten: 'bg-red-100 text-red-800 border-red-300',
  getsuha: 'bg-orange-50 text-orange-600 border-orange-200',
  nippa: 'bg-orange-50 text-orange-600 border-orange-200',
  honmei: 'bg-orange-50 text-orange-600 border-orange-200',
  honmeiteki: 'bg-orange-50 text-orange-600 border-orange-200',
  tsukimei: 'bg-orange-50 text-orange-600 border-orange-200',
  tsukimeiteki: 'bg-orange-50 text-orange-600 border-orange-200',
  teii_taichu: 'bg-orange-50 text-orange-600 border-orange-200',
  shoni: 'bg-orange-50 text-orange-600 border-orange-200',
  max_kippou: 'bg-blue-100 text-blue-800 border-blue-300',
  kichi: 'bg-lime-100 text-lime-800 border-lime-300',
  normal: 'bg-gray-100 text-gray-700 border-gray-200',
};

export const DIRECTION_COLOR_HEX: Record<DirectionCategory, string> = {
  gooh: '#991B1B',
  anken: '#991B1B',
  saiha: '#991B1B',
  toten: '#991B1B',
  getsuha: '#FB923C',
  nippa: '#FB923C',
  honmei: '#FB923C',
  honmeiteki: '#FB923C',
  tsukimei: '#FB923C',
  tsukimeiteki: '#FB923C',
  teii_taichu: '#FB923C',
  shoni: '#FB923C',
  max_kippou: '#1D4ED8',
  kichi: '#84CC16',
  normal: '#6B7280',
};

export const DIRECTION_FILL_COLOR_HEX: Record<DirectionCategory, string> = {
  gooh: '#fee2e2',
  anken: '#fee2e2',
  saiha: '#fee2e2',
  toten: '#fee2e2',
  getsuha: '#ffedd5',
  nippa: '#ffedd5',
  honmei: '#ffedd5',
  honmeiteki: '#ffedd5',
  tsukimei: '#ffedd5',
  tsukimeiteki: '#ffedd5',
  teii_taichu: '#ffedd5',
  shoni: '#ffedd5',
  max_kippou: '#dbeafe',
  kichi: '#ecfccb',
  normal: '#f3f4f6',
};

// spec §7.5「最終色の優先順位」に従う：大凶 > 凶 > 条件付き凶・注意 > 最大吉 > 吉 > 吉凶なし
export const CATEGORY_PRIORITY: Record<DirectionCategory, number> = {
  // 大凶（danger）
  gooh: 600,
  anken: 600,
  saiha: 600,
  toten: 600,
  // 凶（bad）
  getsuha: 500,
  nippa: 500,
  honmei: 500,
  honmeiteki: 500,
  // 条件付き凶（caution）
  tsukimei: 400,
  tsukimeiteki: 400,
  teii_taichu: 400,
  shoni: 400,
  // 最大吉（best）
  max_kippou: 300,
  // 吉（good）
  kichi: 200,
  // 吉凶なし
  normal: 100,
};

export const DIRECTION_CATEGORY_LABEL: Record<DirectionCategory, string> = {
  gooh: '五黄殺',
  anken: '暗剣殺',
  saiha: '歳破',
  toten: '都天殺',
  getsuha: '月破',
  nippa: '日破',
  honmei: '本命殺',
  honmeiteki: '本命的殺',
  tsukimei: '月命殺',
  tsukimeiteki: '月命的殺',
  teii_taichu: '定位対冲',
  shoni: '小児殺',
  max_kippou: '最大吉方',
  kichi: '吉方',
  normal: '－',
};

export function pickTopCategory(cats: DirectionCategory[]): DirectionCategory {
  if (cats.length === 0) return 'normal';
  return [...cats].sort((a, b) => CATEGORY_PRIORITY[b] - CATEGORY_PRIORITY[a])[0];
}

export function getDirectionColorClass(cats: DirectionCategory[]): string {
  return DIRECTION_COLOR_CLASS[pickTopCategory(cats)];
}

export function getDirectionTextClass(cats: DirectionCategory[]): string {
  return DIRECTION_TEXT_CLASS[pickTopCategory(cats)];
}

export function getDirectionBadgeClass(cats: DirectionCategory[]): string {
  return DIRECTION_BADGE_CLASS[pickTopCategory(cats)];
}

export function getDirectionColorHex(cats: DirectionCategory[]): string {
  return DIRECTION_COLOR_HEX[pickTopCategory(cats)];
}

export function getDirectionFillColorHex(cats: DirectionCategory[]): string {
  return DIRECTION_FILL_COLOR_HEX[pickTopCategory(cats)];
}

export function getDirectionCategoryLabel(cats: DirectionCategory[]): string {
  return DIRECTION_CATEGORY_LABEL[pickTopCategory(cats)];
}

// 色が吉凶なし(normal)と同じ＝マップ/方位盤で色を描かない（透明扱い）
export function isHiddenOnMap(category: DirectionCategory): boolean {
  return DIRECTION_COLOR_HEX[category] === DIRECTION_COLOR_HEX.normal;
}

export function isKippouCategory(cats: DirectionCategory[]): boolean {
  return cats.some((cat) =>
    cat === 'max_kippou' ||
    cat === 'kichi'
  );
}

export function isKyouCategory(cats: DirectionCategory[]): boolean {
  return CATEGORY_PRIORITY[pickTopCategory(cats)] >= CATEGORY_PRIORITY.teii_taichu;
}

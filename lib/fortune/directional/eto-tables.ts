import type { DirectionKey } from './constants';

export type EtoBranchIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type EtoBranchName = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';
export type TenkanName = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';

export const ETO_BRANCH_NAMES: Record<EtoBranchIndex, EtoBranchName> = {
  0: '子',
  1: '丑',
  2: '寅',
  3: '卯',
  4: '辰',
  5: '巳',
  6: '午',
  7: '未',
  8: '申',
  9: '酉',
  10: '戌',
  11: '亥',
};

export const TENKAN_NAMES: Record<number, TenkanName> = {
  0: '甲',
  1: '乙',
  2: '丙',
  3: '丁',
  4: '戊',
  5: '己',
  6: '庚',
  7: '辛',
  8: '壬',
  9: '癸',
};

export const ETO_BRANCH_DIRECTIONS: Record<EtoBranchIndex, DirectionKey> = {
  0: 'N',
  1: 'NE',
  2: 'NE',
  3: 'E',
  4: 'SE',
  5: 'SE',
  6: 'S',
  7: 'SW',
  8: 'SW',
  9: 'W',
  10: 'NW',
  11: 'NW',
};

export const ETO_BRANCH_AZIMUTH: Record<EtoBranchName, number> = {
  子: 0,
  丑: 30,
  寅: 60,
  卯: 90,
  辰: 120,
  巳: 150,
  午: 180,
  未: 210,
  申: 240,
  酉: 270,
  戌: 300,
  亥: 330,
};

const ETO_BRANCH_INDEX_BY_NAME: Record<EtoBranchName, EtoBranchIndex> = {
  子: 0,
  丑: 1,
  寅: 2,
  卯: 3,
  辰: 4,
  巳: 5,
  午: 6,
  未: 7,
  申: 8,
  酉: 9,
  戌: 10,
  亥: 11,
};

const DAY_BASE_UTC = Date.UTC(2000, 0, 1);
const DAY_BASE_BRANCH: EtoBranchIndex = 6;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function normalizeBranchIndex(index: number): EtoBranchIndex {
  const normalized = ((index % 12) + 12) % 12;
  return normalized as EtoBranchIndex;
}

export function getYearEtoBranch(year: number): EtoBranchIndex {
  return normalizeBranchIndex(year - 4);
}

export function getYearTenkanName(year: number): TenkanName {
  const index = ((year - 4) % 10 + 10) % 10;
  return TENKAN_NAMES[index];
}

export function getMonthEtoBranch(month: number): EtoBranchIndex {
  return normalizeBranchIndex(month);
}

export function getDayEtoBranch(year: number, month: number, day: number): EtoBranchIndex {
  const targetUtc = Date.UTC(year, month - 1, day);
  const daysSinceBase = Math.floor((targetUtc - DAY_BASE_UTC) / MS_PER_DAY);
  return normalizeBranchIndex(DAY_BASE_BRANCH + daysSinceBase);
}

export function getOppositeEtoBranch(branch: EtoBranchIndex): EtoBranchIndex {
  return normalizeBranchIndex(branch + 6);
}

export function getEtoBranchDirection(branch: EtoBranchIndex): DirectionKey {
  return ETO_BRANCH_DIRECTIONS[branch];
}

export function getEtoBranchName(branch: EtoBranchIndex): string {
  return ETO_BRANCH_NAMES[branch];
}

export function getOppositeEtoDirection(branch: EtoBranchIndex): DirectionKey {
  return getEtoBranchDirection(getOppositeEtoBranch(branch));
}

export function etoToAzimuth(eto: string): number | null {
  if (!isEtoBranchName(eto)) return null;
  return ETO_BRANCH_AZIMUTH[eto];
}

export function getEtoDirection(eto: string): DirectionKey | null {
  if (!isEtoBranchName(eto)) return null;
  return ETO_BRANCH_DIRECTIONS[ETO_BRANCH_INDEX_BY_NAME[eto]];
}

export function oppositeEto(eto: string | undefined): EtoBranchName | undefined {
  if (!eto || !isEtoBranchName(eto)) return undefined;
  return ETO_BRANCH_NAMES[getOppositeEtoBranch(ETO_BRANCH_INDEX_BY_NAME[eto])];
}

function isEtoBranchName(value: string): value is EtoBranchName {
  return value in ETO_BRANCH_INDEX_BY_NAME;
}

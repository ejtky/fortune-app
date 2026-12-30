import {
  DAISHOGUN_BY_ETO_GROUP,
  MONTH_SHIN_BY_MONTH,
  OUBAN_BY_ETO,
  SAIKEI_BY_ETO,
  SAIROKU_BY_TENKAN,
  SAISATSU_BY_ETO,
  TAIIN_BY_ETO,
  TOSHITOKU_BY_TENKAN,
} from './houi-shin-tables';
import { oppositeEto } from './eto-tables';

// 年の神（年盤に出す）
export type YearShinName =
  | '太歳神'
  | '歳破神'
  | '大将軍'
  | '歳徳神'
  | '黄幡神'
  | '豹尾神'
  | '歳殺神'
  | '歳刑神'
  | '大陰神'
  | '歳禄神';

// 月の神（月盤に出す。日盤は天道だけ）
export type MonthShinName = '天道' | '天徳' | '天徳合' | '月徳' | '月徳合' | '生気' | '月空';

export type HouiShinName = YearShinName | MonthShinName;

// 月の神を出す順
const MONTH_SHIN_ORDER: MonthShinName[] = ['天道', '天徳', '天徳合', '月徳', '月徳合', '生気', '月空'];

const ETO_BY_DIRECTION: Record<string, string[]> = {
  北: ['子'],
  北東: ['丑', '寅'],
  東: ['卯'],
  南東: ['辰', '巳'],
  南: ['午'],
  南西: ['未', '申'],
  西: ['酉'],
  北西: ['戌', '亥'],
};

function containsEto(directionLabel: string, eto: string | undefined): boolean {
  if (!eto) return false;
  return ETO_BY_DIRECTION[directionLabel]?.includes(eto) ?? false;
}

export function classifyHouiShin(
  yearEto: string,
  yearTenkan: string,
  directionLabel: string
): YearShinName[] {
  const result: YearShinName[] = [];

  if (containsEto(directionLabel, yearEto)) result.push('太歳神');
  if (containsEto(directionLabel, oppositeEto(yearEto))) result.push('歳破神');

  if (directionLabel === DAISHOGUN_BY_ETO_GROUP[yearEto]) result.push('大将軍');
  if (containsEto(directionLabel, TOSHITOKU_BY_TENKAN[yearTenkan])) result.push('歳徳神');

  const ouban = OUBAN_BY_ETO[yearEto];
  if (containsEto(directionLabel, ouban)) result.push('黄幡神');
  if (containsEto(directionLabel, oppositeEto(ouban))) result.push('豹尾神');
  if (containsEto(directionLabel, TAIIN_BY_ETO[yearEto])) result.push('大陰神');
  if (containsEto(directionLabel, SAIKEI_BY_ETO[yearEto])) result.push('歳刑神');
  if (containsEto(directionLabel, SAISATSU_BY_ETO[yearEto])) result.push('歳殺神');
  if (containsEto(directionLabel, SAIROKU_BY_TENKAN[yearTenkan])) result.push('歳禄神');

  return result;
}

/** 気学の月の、その方位にある月の神 */
export function classifyMonthShin(month: number, directionLabel: string): MonthShinName[] {
  const directionByName = MONTH_SHIN_BY_MONTH[month];
  return MONTH_SHIN_ORDER.filter((name) => directionByName[name] === directionLabel);
}

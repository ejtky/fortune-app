/**
 * 方位に出す文字を作る所。盤・一覧・地図はここの語をそのまま出し、画面ごとに組み立てない
 */
import type { DirectionBoardType } from './calculator';
import {
  CATEGORY_PRIORITY,
  DIRECTION_CATEGORY_LABEL,
  DIRECTION_COLOR_HEX,
  type DirectionCategory,
} from './colors';
import type { HouiShinName } from './houi-shin';

// category：吉凶の語 / usable・unusable：天道などの月の吉神（使える・使えない） / yearShin：年の神
export type DirectionWord = { text: string; tone: 'category' | 'usable' | 'unusable' | 'yearShin' };
export type DirectionWordMode = 'kichikyou' | 'houishin' | 'both';

// 天道・月の神の文字の色。アプリではオレンジが凶の色なので、使えるときは吉の黄緑、使えないときは灰色にする。
// 無い tone は、出す画面の文字の色をそのまま使う
export const DIRECTION_WORD_COLOR: Partial<Record<DirectionWord['tone'], string>> = {
  usable: DIRECTION_COLOR_HEX.kichi,
  unusable: DIRECTION_COLOR_HEX.normal,
};

// これと重なる方位の天道・月の神は使えない。月盤の「方位神」には、この凶も出す
const BLOCKING_CATEGORIES: DirectionCategory[] = ['gooh', 'anken', 'saiha', 'getsuha', 'nippa'];

type DirectionWordArgs = {
  categories: DirectionCategory[];
  houiShinNames: HouiShinName[];
} & (
  // 吉凶の語は、盤の種類で変わらない
  | { mode: 'kichikyou'; boardType?: DirectionBoardType }
  | { mode: DirectionWordMode; boardType: DirectionBoardType }
);

export function getDirectionWords({ boardType, categories, houiShinNames, mode }: DirectionWordArgs): DirectionWord[] {
  const toWord = (category: DirectionCategory): DirectionWord => ({
    text: DIRECTION_CATEGORY_LABEL[category],
    tone: 'category',
  });
  const blocking = categories.filter((category) => BLOCKING_CATEGORIES.includes(category));
  const shinWords = houiShinNames.map((name): DirectionWord => ({
    text: name,
    tone: boardType === 'year' ? 'yearShin' : blocking.length > 0 ? 'unusable' : 'usable',
  }));

  if (mode === 'houishin') {
    return boardType === 'month' ? [...blocking.map(toWord), ...shinWords] : shinWords;
  }

  // 凶があれば凶だけ。無ければ最大吉方か吉方。normal は何も出さない
  const kyou = categories.filter((category) => CATEGORY_PRIORITY[category] >= CATEGORY_PRIORITY.teii_taichu);
  const judged = (kyou.length > 0 ? kyou : categories.filter((category) => category !== 'normal')).map(toWord);

  if (mode === 'kichikyou') return [...judged, ...shinWords.filter((word) => word.text === '天道')];
  return [...judged, ...shinWords];
}

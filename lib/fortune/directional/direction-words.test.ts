import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateDirectionalReading, type DirectionBoardType } from './calculator';
import { DIRECTION_COLOR_HEX, isHiddenOnMap, type DirectionCategory } from './colors';
import type { DirectionKey } from './constants';
import { getDirectionWords } from './direction-words';
import boards from './testdata/yakumoin-labels.json';

const DIRECTIONS_8: Exclude<DirectionKey, 'CENTER'>[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

// アプリが塗る色から、色の段を読む（歳破は、アプリも八雲院も大凶の色）
const STAGE_BY_COLOR: Record<string, string> = {
  [DIRECTION_COLOR_HEX.max_kippou]: 'max_kippou',
  [DIRECTION_COLOR_HEX.kichi]: 'kichi',
  [DIRECTION_COLOR_HEX.honmei]: 'kyou',
  [DIRECTION_COLOR_HEX.gooh]: 'daikyou',
};

function colorStage(topCategory: DirectionCategory): string {
  return isHiddenOnMap(topCategory) ? 'none' : STAGE_BY_COLOR[DIRECTION_COLOR_HEX[topCategory]];
}

test('八雲院の144枚の盤と、方位の文字・並び・色の段が同じ', () => {
  assert.equal(boards.length, 144);
  const differences: string[] = [];

  for (const entry of boards) {
    const [year, month, day] = entry.date.split('-').map(Number);
    const boardType = entry.board as DirectionBoardType;
    const reading = generateDirectionalReading(new Date(year, month - 1, day), entry.honmei, entry.getsumei, boardType);

    for (const direction of DIRECTIONS_8) {
      const expected: { kichikyou: string[]; fill: string; houishin?: string[] } = entry.directions[direction];
      const { categories, topCategory, houiShinNames } = reading.directions.find((item) => item.direction === direction)!;
      const label = `${entry.board} ${entry.date} 本命${entry.honmei} 月命${entry.getsumei} ${direction}`;
      const compare = (name: string, actual: string, wanted: string) => {
        if (actual !== wanted) differences.push(`${label} ${name}: 八雲院=${wanted || 'なし'} / アプリ=${actual || 'なし'}`);
      };
      const textsOf = (mode: 'kichikyou' | 'houishin') =>
        getDirectionWords({ boardType, categories, houiShinNames, mode }).map((word) => word.text).join('・');

      compare('吉凶', textsOf('kichikyou'), expected.kichikyou.join('・'));
      if (boardType === 'month') compare('方位神', textsOf('houishin'), expected.houishin!.join('・'));
      compare('色', colorStage(topCategory), expected.fill);
    }
  }

  assert.deepEqual(differences, []);
});

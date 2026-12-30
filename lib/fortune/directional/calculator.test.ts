import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateDirectionalReading, splitDirections, type DirectionBoardType } from './calculator';
import { DIRECTION_CATEGORY_LABEL, isKyouCategory } from './colors';
import type { DirectionKey } from './constants';
import boards from './testdata/yakumoin-boards.json';
import months from './testdata/yakumoin-months-5-2.json';

// 凶の種類（五黄殺〜小児殺の11種）
const KYOU_WORDS = ['五黄殺', '暗剣殺', '歳破', '月破', '日破', '本命殺', '本命的殺', '月命殺', '月命的殺', '定位対冲', '小児殺'];
const DIRECTIONS_8: Exclude<DirectionKey, 'CENTER'>[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function parseDate(text: string): Date {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

test('八雲院の盤と8方位の判定が同じ', () => {
  assert.equal(boards.length, 157);
  const differences: string[] = [];

  for (const entry of boards) {
    for (const dateText of [entry.start, entry.end]) {
      const reading = generateDirectionalReading(
        parseDate(dateText),
        entry.honmei,
        entry.getsumei,
        entry.board as DirectionBoardType
      );
      const label = `${entry.board} ${dateText} 本命${entry.honmei} 月命${entry.getsumei}`;
      assert.ok(!reading.luckyDirections.includes('CENTER'), `${label}: 中宮が吉方位に入っている`);

      for (const direction of DIRECTIONS_8) {
        const analysis = reading.directions.find((item) => item.direction === direction)!;
        const words: string[] = entry.words[direction];
        const expectedKyou = words.filter((word) => KYOU_WORDS.includes(word)).sort();
        const actualKyou = analysis.categories
          .map((category) => DIRECTION_CATEGORY_LABEL[category])
          .filter((word) => KYOU_WORDS.includes(word))
          .sort();

        const verdictOk = expectedKyou.length > 0
          ? isKyouCategory(analysis.categories)
          : words.includes('最大吉方')
            ? analysis.topCategory === 'max_kippou'
            : words.includes('吉方')
              ? analysis.isLucky && analysis.topCategory !== 'max_kippou'
              : analysis.topCategory === 'normal';

        if (actualKyou.join() !== expectedKyou.join() || !verdictOk) {
          differences.push(
            `${label} ${direction}: 八雲院=${words.join('・') || 'なし'} / 判定=${analysis.categories.join('・')}`
          );
        }
      }
    }
  }

  assert.deepEqual(differences, []);
});

test('吉方位と凶方位の分け方が、八雲院の言葉と同じで、中宮が入らない', () => {
  assert.equal(boards.length, 157);
  for (const entry of boards) {
    const isKyouWords = (words: string[]) => words.some((word) => KYOU_WORDS.includes(word));
    const expectedKyou = DIRECTIONS_8.filter((direction) => isKyouWords(entry.words[direction]));
    const expectedKichi = DIRECTIONS_8.filter((direction) => {
      const words: string[] = entry.words[direction];
      return !isKyouWords(words) && (words.includes('最大吉方') || words.includes('吉方'));
    });

    for (const dateText of [entry.start, entry.end]) {
      const reading = generateDirectionalReading(
        parseDate(dateText),
        entry.honmei,
        entry.getsumei,
        entry.board as DirectionBoardType
      );
      const { kichi, kyou } = splitDirections(reading.directions);
      const label = `${entry.board} ${dateText} 本命${entry.honmei} 月命${entry.getsumei}`;
      assert.deepEqual(kichi.map((item) => item.direction).sort(), [...expectedKichi].sort(), `${label}: 吉方位`);
      assert.deepEqual(kyou.map((item) => item.direction).sort(), [...expectedKyou].sort(), `${label}: 凶方位`);
    }
  }
});

test('殺の説明と理由の文は、いちばん上の種別に合わせる（2026年12月の月盤の南は月破）', () => {
  const reading = generateDirectionalReading(parseDate('2026-12-15'), 5, 2, 'month');
  const south = reading.directions.find((item) => item.direction === 'S')!;
  assert.equal(south.satsu?.name, '月破');
  assert.ok(south.reason.includes('月破にあたり'), south.reason);
});

test('2025・2027・2028年の月盤で、最大吉方の方位が八雲院と同じ', () => {
  assert.equal(months.length, 36);
  for (const entry of months) {
    for (const dateText of [entry.start, entry.end]) {
      const reading = generateDirectionalReading(parseDate(dateText), entry.honmei, entry.getsumei, 'month');
      const actual = reading.directions
        .filter((item) => item.topCategory === 'max_kippou')
        .map((item) => item.direction);
      assert.deepEqual(actual.sort(), [...entry.maxKippou].sort(), dateText);
    }
  }
});

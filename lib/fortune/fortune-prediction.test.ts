import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateFortunePrediction } from './fortune-prediction';
import { DIRECTIONS, type DirectionKey } from './directional/constants';
import type { NineStarNumber } from './nine-star-calculator';
import boards from './directional/testdata/yakumoin-boards.json';

// 凶の種類（五黄殺〜小児殺の11種）
const KYOU_WORDS = ['五黄殺', '暗剣殺', '歳破', '月破', '日破', '本命殺', '本命的殺', '月命殺', '月命的殺', '定位対冲', '小児殺'];
const DIRECTIONS_8: Exclude<DirectionKey, 'CENTER'>[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function parseDate(text: string): Date {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

test('日運の吉方位・凶方位の数とラッキー方位が、八雲院の日盤と同じ', () => {
  const dayBoards = boards.filter((entry) => entry.board === 'day');
  assert.equal(dayBoards.length, 12);

  for (const entry of dayBoards) {
    const isKyouWords = (words: string[]) => words.some((word) => KYOU_WORDS.includes(word));
    const namesWith = (word: string) =>
      DIRECTIONS_8.filter((direction) => {
        const words: string[] = entry.words[direction];
        return !isKyouWords(words) && words.includes(word);
      }).map((direction) => DIRECTIONS[direction] as string);
    const maxKichi = namesWith('最大吉方');
    const kichi = namesWith('吉方');
    const kichiCount = DIRECTIONS_8.filter((direction) => {
      const words: string[] = entry.words[direction];
      return !isKyouWords(words) && (words.includes('最大吉方') || words.includes('吉方'));
    }).length;
    const kyouCount = DIRECTIONS_8.filter((direction) => isKyouWords(entry.words[direction])).length;

    const { daily } = calculateFortunePrediction(
      parseDate(entry.start),
      entry.honmei as NineStarNumber,
      entry.getsumei as NineStarNumber
    );
    const label = `day ${entry.start} 本命${entry.honmei} 月命${entry.getsumei}`;

    assert.ok(
      daily.description.includes(`吉方位が${kichiCount}方位、凶方位が${kyouCount}方位`),
      `${label}: ${daily.description}`
    );
    const expected = maxKichi.length > 0 ? maxKichi : kichi.length > 0 ? kichi : ['なし'];
    assert.ok(
      expected.includes(daily.luckyDirection!),
      `${label}: ラッキー方位=${daily.luckyDirection} / 八雲院=${expected.join('・')}`
    );
  }
});

test('回座の方位が、日盤・月盤・年盤で星がある方位になる', () => {
  const { daily, monthly, yearly } = calculateFortunePrediction(parseDate('2026-12-30'), 5, 2);

  assert.ok(daily.description.includes('あなたの星は南東に回座'), daily.description);
  assert.ok(monthly.description.includes('あなたの星は東に回座'), monthly.description);
  assert.ok(yearly.description.includes('あなたの星は南に回座'), yearly.description);
});

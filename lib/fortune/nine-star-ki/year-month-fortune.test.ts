import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateDirectionalReading } from '../directional/calculator';
import { isKyouCategory } from '../directional/colors';
import { calculateMonthFortune, calculateYearFortune } from './year-month-fortune';

test('2026年の中宮は一白', () => {
  assert.equal(calculateYearFortune(2026, 1).centerStar, 1);
});

test('2026年の月ごとの吉凶の方位は、月盤の判定と同じ', () => {
  for (let month = 1; month <= 12; month++) {
    for (let star = 1; star <= 9; star++) {
      const fortune = calculateMonthFortune(2026, month, star);
      const reading = generateDirectionalReading(new Date(2026, month - 1, 15), star, undefined, 'month');
      const directions = reading.directions.filter((item) => item.direction !== 'CENTER');
      const lucky = directions
        .filter((item) => reading.luckyDirections.includes(item.direction))
        .map((item) => item.directionName);
      const kyou = directions
        .filter((item) => isKyouCategory(item.categories))
        .map((item) => item.directionName);

      assert.deepEqual(fortune.luckyDirections, lucky, `${month}月 本命${star}`);
      assert.deepEqual(fortune.cautionDirections, kyou, `${month}月 本命${star}`);
    }
  }
});

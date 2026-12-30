import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateShoniSatsu } from './satsu';
import months from './testdata/yakumoin-months-5-2.json';

test('小児殺の方位が、八雲院の2025・2027・2028年の月盤と同じ', () => {
  assert.equal(months.length, 36);
  for (const entry of months) {
    const [year, month] = entry.start.split('-').map(Number);
    // 中宮にある月は方位が無い
    assert.equal(calculateShoniSatsu(year, month)?.direction ?? 'CENTER', entry.shoni, entry.start);
  }
});

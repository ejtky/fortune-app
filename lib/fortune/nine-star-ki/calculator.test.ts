import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateMaxKippou } from './calculator';

const sorted = (stars: number[]) => [...stars].sort((a, b) => a - b);

test('最大吉方は本命星・月命星の両方に合う星', () => {
  assert.deepEqual(sorted(calculateMaxKippou(5, 2)), [6, 7, 8, 9]);
  assert.deepEqual(sorted(calculateMaxKippou(3, 7)), [1]);
  assert.deepEqual(sorted(calculateMaxKippou(6, 8)), [2, 7]);
});

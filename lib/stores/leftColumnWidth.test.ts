import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampLeftColumnWidth, normalizeLeftColumnWidth } from './leftColumnWidth';

test('覚えた値が壊れていれば初めの幅、範囲の外なら端の幅にする', () => {
  assert.equal(normalizeLeftColumnWidth(null), 288);
  assert.equal(normalizeLeftColumnWidth(''), 288);
  assert.equal(normalizeLeftColumnWidth('abc'), 288);
  assert.equal(normalizeLeftColumnWidth(Number.NaN), 288);
  assert.equal(normalizeLeftColumnWidth('99999'), 640);
  assert.equal(normalizeLeftColumnWidth('-5'), 240);
  assert.equal(normalizeLeftColumnWidth('400'), 400);
  assert.equal(normalizeLeftColumnWidth(400.6), 401);
});

test('地図が320pxより狭くなる幅では止める', () => {
  // 1024 - 右224 - 線8 - 地図320 = 472
  assert.equal(clampLeftColumnWidth(640, 1024), 472);
  assert.equal(clampLeftColumnWidth(472, 1024), 472);
  assert.equal(clampLeftColumnWidth(300, 1024), 300);
  // 幅に小数があっても、地図は320を割らない
  assert.equal(clampLeftColumnWidth(640, 1024.5), 472);
});

test('広い窓では640、狭くても240より小さくしない', () => {
  assert.equal(clampLeftColumnWidth(9999, 1920), 640);
  assert.equal(clampLeftColumnWidth(100, 1920), 240);
  assert.equal(clampLeftColumnWidth(640, 500), 240);
  assert.equal(clampLeftColumnWidth(640, Number.POSITIVE_INFINITY), 640);
});

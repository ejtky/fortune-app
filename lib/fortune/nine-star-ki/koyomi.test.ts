import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateHonmeiStar, calculateMonthStar } from './calculator';
import months from '../directional/testdata/yakumoin-months-5-2.json';
import {
  formatJstDate,
  getKigakuMonthRange,
  getKigakuYearMonth,
  getMonthCenterStar,
  getSetsuiriDay,
  getYearCenterStar,
} from './koyomi';

test('節入りの日（日本時間）', () => {
  const cases: [number, number, number][] = [
    [2026, 2, 4], [2026, 12, 7], [2027, 1, 5], [2023, 1, 6], [2024, 1, 6], [2027, 2, 4], [2021, 2, 3],
    [1964, 9, 7], [1981, 8, 7], [1953, 1, 6], [1982, 10, 9], [2013, 4, 5], [1991, 12, 7],
  ];
  for (const [year, month, day] of cases) {
    assert.equal(getSetsuiriDay(year, month), day, `${year}年${month}月`);
  }
});

test('月盤の期間が、八雲院の2025・2027・2028年の月盤と同じ', () => {
  for (const entry of months) {
    const [year, month, day] = entry.start.split('-').map(Number);
    const [endYear, endMonth, endDay] = entry.end.split('-').map(Number);
    const range = getKigakuMonthRange(getKigakuYearMonth(new Date(year, month - 1, day)));
    assert.deepEqual(range, { start: new Date(year, month - 1, day), end: new Date(endYear, endMonth - 1, endDay) }, entry.start);
  }
});

test('立春をはさむ年の変わり目', () => {
  assert.deepEqual(getKigakuYearMonth(new Date(2027, 1, 3)), { year: 2026, month: 1 });
  assert.deepEqual(getKigakuYearMonth(new Date(2027, 1, 4)), { year: 2027, month: 2 });
  assert.deepEqual(getKigakuYearMonth(new Date(2027, 0, 4)), { year: 2026, month: 12 });
});

test('1900年から2030年の全部の日で、本命星・月命星が1〜9', () => {
  const end = new Date(2030, 11, 31);
  for (const date = new Date(1900, 0, 1); date <= end; date.setDate(date.getDate() + 1)) {
    const { year, month } = getKigakuYearMonth(date);
    const honmei = getYearCenterStar(year);
    const getsumei = getMonthCenterStar(honmei, month);
    for (const star of [honmei, getsumei]) {
      assert.ok(Number.isInteger(star) && star >= 1 && star <= 9, `${date.toDateString()}: ${star}`);
    }
  }
});

test('1977年の大雪をはさむ本命星・月命星', () => {
  const before = new Date(1977, 11, 6);
  assert.equal(calculateHonmeiStar(before), 5);
  assert.equal(calculateMonthStar(before, 5), 2);
  assert.equal(calculateMonthStar(new Date(1977, 11, 7), 5), 1);
});

test('日本の日付の文字（世界標準時の15時から次の日）', () => {
  assert.equal(formatJstDate(new Date('2026-12-29T14:59:59Z')), '2026-12-29');
  assert.equal(formatJstDate(new Date('2026-12-29T15:00:00Z')), '2026-12-30');
  assert.equal(formatJstDate(new Date('2026-12-31T23:30:00Z')), '2027-01-01');
});

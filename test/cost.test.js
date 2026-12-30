import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COST_RULES, DEFAULT_SETTINGS } from '../src/data/event.js';
import { pointsFor, tenPullCost } from '../src/lib/cost.js';

const costWith = (changes) => tenPullCost({ ...DEFAULT_SETTINGS, ...changes }, COST_RULES);
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} ≠ ${expected}`);

test('非高風險：GASH 折扣', () => {
  close(costWith({}).net, 251.1);
  close(costWith({ gashRate: '' }).net, 270);
  close(costWith({ cardReader: true }).net, 251.1); // 讀卡機只對高風險有效
});

test('高風險：讀卡機優惠，GASH 折扣無效', () => {
  close(costWith({ highRisk: true }).net, 270);
  close(costWith({ highRisk: true, cardReader: true }).net, 257.14);
});

test('VIP 回饋', () => {
  const rebates = { none: 0, silver: 14.4, gold: 21.6, diamond: 28.8, royal: 36 };
  for (const [vip, rebate] of Object.entries(rebates)) close(costWith({ vip }).rebate, rebate);
  close(costWith({ vip: 'royal' }).net, 215.1);
  close(costWith({ vip: 'royal', mapleValue: '' }).net, 251.1);
});

test('抽數換算成點數', () => {
  assert.equal(pointsFor(0, COST_RULES), 0);
  assert.equal(pointsFor(13, COST_RULES), 360);
  assert.equal(pointsFor(100, COST_RULES), 2700);
});

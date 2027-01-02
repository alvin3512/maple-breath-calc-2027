import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COST_RULES, DEFAULT_SETTINGS } from '../src/data/event.js';
import { saleIncome, summarizeSales } from '../src/lib/sales.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} ≠ ${expected}`);
const summarize = (sales, cost, changes) => summarizeSales(sales, cost, { ...DEFAULT_SETTINGS, ...changes }, COST_RULES);

// 1 億楓幣 = 4 元；VIP「無」手續費 5%，金牌 3%
const sales = [
  { count: 100, total: 1000, channel: 'auction', sold: true }, // 1000×0.95×4 = 3800
  { count: 2, total: 1200, channel: 'cash', sold: true }, // 1200
  { count: 2, total: 500, channel: 'auction', sold: false }, // 500×0.95×4 = 1900
  { count: 1, total: 700, channel: 'cash', sold: false }, // 700
];

test('已售出和販賣中分開計算', () => {
  const result = summarize(sales, 6000);
  assert.equal(result.sold.count, 102);
  assert.equal(result.selling.count, 3);
  close(result.sold.income, 5000);
  close(result.selling.income, 2600);
  close(result.profitNow, -1000);
  close(result.profitAll, 1600);
});

test('VIP 手續費只影響拍賣', () => {
  const result = summarize(sales, 0, { vip: 'gold' });
  close(result.sold.income, 3880 + 1200);
  close(result.selling.income, 1940 + 700);
});

test('沒有紀錄或還沒填價格，都當作 0', () => {
  close(summarize([], 500).profitAll, -500);
  close(saleIncome({ channel: 'cash', total: '' }, DEFAULT_SETTINGS, COST_RULES), 0);
  const blank = summarize([{ count: '', total: '', channel: 'auction', sold: true }], 0);
  assert.deepEqual(blank.sold, { count: 0, income: 0 });
});

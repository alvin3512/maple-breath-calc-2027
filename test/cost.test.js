import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COST_RULES, DEFAULT_SETTINGS } from '../src/data/event.js';
import { auctionIncome, bestSale, pointsFor, tenPullCost } from '../src/lib/cost.js';

const costWith = (changes) => tenPullCost({ ...DEFAULT_SETTINGS, ...changes }, COST_RULES);
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} ≠ ${expected}`);

// 每組十抽都有 VIP 回饋，「無」是 270×20÷300 = 18 楓葉點數
// 18÷54×10 億 = 3.3333 億楓幣，÷2500 萬 = 13.3333 元
test('非高風險：GASH 折扣', () => {
  close(costWith({}).net, 237.7667);
  close(costWith({ gashRate: '' }).net, 256.6667);
  close(costWith({ cardReader: true }).net, 237.7667); // 讀卡機只對高風險有效
});

test('高風險：讀卡機優惠，GASH 折扣無效', () => {
  close(costWith({ highRisk: true }).net, 256.6667);
  close(costWith({ highRisk: true, cardReader: true }).net, 243.8095);
});

test('VIP 回饋', () => {
  const rebates = { none: 13.3333, silver: 13.3333, gold: 20, diamond: 26.6667, royal: 33.3333 };
  for (const [vip, rebate] of Object.entries(rebates)) close(costWith({ vip }).rebate, rebate);
  close(costWith({ vip: 'royal' }).net, 217.7667);
  close(costWith({ vip: 'royal', maplePerTrade: 27 }).rebate, 66.6667);
  close(costWith({ vip: 'royal', mesoPerCash: 5000 }).rebate, 16.6667);
  for (const blank of ['', 0]) {
    close(costWith({ maplePerTrade: blank }).net, 251.1);
    close(costWith({ mesoPerCash: blank }).net, 251.1);
  }
});

test('箱子實拿：現金和拍賣選高的，拍賣要扣手續費', () => {
  const sale = (cash, auction, changes) => bestSale(cash, auction, { ...DEFAULT_SETTINGS, ...changes }, COST_RULES);
  // 100 億楓幣 ÷ 2500 萬 = 400 元，扣 5% 剩 380，扣 3% 剩 388
  const nets = { none: 380, silver: 380, gold: 388, diamond: 388, royal: 388 };
  for (const [vip, net] of Object.entries(nets)) close(sale('', 100, { vip }).price, net);

  // 沒被採用時，也要能換算出拍賣實拿多少：12 億 ÷ 2500 萬 = 48 元，扣 3% 剩 46.56
  close(auctionIncome(12, { ...DEFAULT_SETTINGS, vip: 'gold' }, COST_RULES), 46.56);

  assert.deepEqual(sale(385, 100, { vip: 'none' }), { price: 385, channel: 'cash' });
  assert.equal(sale(385, 100, { vip: 'gold' }).channel, 'auction');
  assert.deepEqual(sale(50, '', {}), { price: 50, channel: 'cash' });
  assert.deepEqual(sale('', '', {}), { price: 0, channel: null });
  assert.deepEqual(sale('', 100, { mesoPerCash: '' }), { price: 0, channel: null });
});

test('抽數換算成點數', () => {
  assert.equal(pointsFor(0, COST_RULES), 0);
  assert.equal(pointsFor(13, COST_RULES), 360);
  assert.equal(pointsFor(100, COST_RULES), 2700);
});

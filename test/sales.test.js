import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COST_RULES, DEFAULT_SETTINGS } from '../src/data/event.js';
import { convertOldSales, emptySales, summarizeSales } from '../src/lib/sales.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} ≠ ${expected}`);
const noVip = { earned: 0, value: 0, unsold: '' };
const summarize = (data, changes) => summarizeSales({ sales: emptySales(4), cash: 0, breath: 0, vip: noVip, ...data }, { ...DEFAULT_SETTINGS, ...changes }, COST_RULES);

// 1 億楓幣 = 4 元；VIP「無」手續費 5%，金牌 3%
const sales = emptySales(4);
sales[0].sold = { count: 102, auction: 1000, cash: 1200 }; // 1000×0.95×4 + 1200 = 5000
sales[2].unsold = { count: 2, auction: 500, cash: '' }; // 500×0.95×4 = 1900
sales[3].unsold = { count: 1, auction: '', cash: 700 }; // 700

test('已售出和未售出分開計算', () => {
  const result = summarize({ sales, cash: 6000 });
  close(result.got.total, 5000);
  close(result.pending.total, 2600);
  close(result.profitNow, -1000);
  close(result.profitAll, 1600);
});

test('VIP 手續費只影響拍賣', () => {
  const result = summarize({ sales }, { vip: 'gold' });
  close(result.got.boxes, 3880 + 1200);
  close(result.pending.boxes, 1940 + 700);
});

test('還沒換的氣息算在未獲得', () => {
  const result = summarize({ cash: 1000, breath: 300 });
  close(result.pending.breath, 300);
  close(result.profitNow, -1000);
  close(result.profitAll, -700);
});

test('VIP 點數拆成已賣和未賣，總和不變', () => {
  const result = summarize({ cash: 1000, vip: { earned: 400, value: 80, unsold: 100 } });
  close(result.got.vip, 60);
  close(result.pending.vip, 20);
  close(result.profitAll, -920);
  // 填得比得到的多，最多只算得到的
  const over = summarize({ vip: { earned: 400, value: 80, unsold: 9999 } });
  close(over.got.vip, 0);
  close(over.pending.vip, 80);
});

test('全部留空都當作 0', () => {
  const result = summarize({ cash: 500 });
  close(result.got.total, 0);
  close(result.profitAll, -500);
});

test('舊紀錄轉成新格式：同種箱子、同狀態加總', () => {
  const result = convertOldSales(
    [
      { box: 0, count: 2, total: 0.1, channel: 'auction', sold: true },
      { box: 0, count: 3, total: 0.2, channel: 'auction', sold: true },
      { box: 0, count: 1, total: 50, channel: 'cash', sold: true },
      { box: 2, count: 4, total: '', channel: 'auction', sold: false },
    ],
    4,
  );
  assert.deepEqual(result[0].sold, { count: 6, auction: 0.3, cash: 50 });
  assert.deepEqual(result[2].unsold, { count: 4, auction: '', cash: '' });
  assert.deepEqual(result[1], emptySales(1)[0]);
});

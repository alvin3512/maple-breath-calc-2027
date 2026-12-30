import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOXES } from '../src/data/event.js';
import { bestExchange, planExchange } from '../src/lib/exchange.js';

const withPrices = (...prices) => BOXES.map((box, i) => ({ ...box, price: prices[i] }));

// 笨但一定正確的做法：試過每一種箱子和每一種生肖選法
function bruteForce(counts, boxes) {
  const memo = new Map();
  const solve = (state) => {
    const sorted = [...state].sort((a, b) => b - a);
    const key = sorted.join();
    if (memo.has(key)) return memo.get(key);
    let best = 0;
    for (let set = 1; set < 4096; set++) {
      let size = 0;
      let ok = true;
      for (let i = 0; i < 12 && ok; i++) if (set & (1 << i)) (size++, (ok = sorted[i] > 0));
      const box = ok && boxes.find((b) => b.need === size);
      if (box) best = Math.max(best, (box.price || 0) + solve(sorted.map((n, i) => (set & (1 << i) ? n - 1 : n))));
    }
    memo.set(key, best);
    return best;
  };
  return solve(counts);
}

test('和窮舉法的答案相同，而且真的排得出來', () => {
  let seed = 7;
  const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const priceSets = [[50, 70, 600, 700], ['', '', 600, 700], [50, 150, 200, 700], [100, 190, 310, 390], ['', 70, '', 700]];
  for (let round = 0; round < 60; round++) {
    const counts = Array.from({ length: 12 }, () => random(3));
    const boxes = withPrices(...priceSets[round % priceSets.length]);
    const best = bestExchange(counts, boxes);
    assert.equal(best.total, bruteForce(counts, boxes), counts.join());

    const { plan, left } = planExchange(counts, boxes, best.amounts);
    assert.ok(left.every((n) => n >= 0), '不能用超過持有數');
    assert.equal(plan.reduce((sum, p) => sum + p.times * boxes[p.box].price, 0), best.total);
  }
});

test('稀有生肖拿去湊大吉，可能比換超越更賺', () => {
  // 18 個：1 個超越剩 6 個只能再換中吉（770），拆成 2 個大吉是 1200
  const counts = [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2];
  assert.deepEqual(bestExchange(counts, withPrices(50, 70, 600, 700)), { amounts: [0, 0, 2, 0], total: 1200 });
});

test('數量很多時也排得出來', () => {
  const counts = [2, 1, 4, 9, 8, 12, 24, 31, 36, 290, 301, 288];
  const boxes = withPrices(50, 70, 600, 700);
  const { amounts } = bestExchange(counts, boxes);
  assert.ok(planExchange(counts, boxes, amounts).left.every((n) => n >= 0));
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOXES, ZODIACS } from '../src/data/event.js';
import { pickTop, simulate } from '../src/lib/simulate.js';

const probs = ZODIACS.map((z) => z.chance / 100);

test('模擬平均接近精確值：抽 3 次換到小吉', () => {
  let chance = 0;
  for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) chance += 6 * probs[i] * probs[j] * probs[k];
  const { results } = simulate({ probs, boxes: BOXES, draws: 3, samples: 50000 });
  const average = results.reduce((sum, r) => sum + r.total, 0) / results.length;
  assert.ok(Math.abs(average - chance * 50) < 0.5);
});

test('結果由好到壞排序，每人剛好抽 draws 次', () => {
  const { results, finished } = simulate({ probs, boxes: BOXES, draws: 200, samples: 1000 });
  assert.equal(finished, true);
  results.forEach((r, i) => {
    assert.equal(r.counts.reduce((a, b) => a + b), 200);
    if (i) assert.ok(results[i - 1].total >= r.total);
  });
});

test('超過時間就提早停止', () => {
  const { results, finished } = simulate({ probs, boxes: BOXES, draws: 1000, samples: 1e9, timeLimit: 50 });
  assert.equal(finished, false);
  assert.ok(results.length > 0);
});

test('取出前 10%、前 50%', () => {
  const list = Array.from({ length: 100 }, (_, i) => i + 1);
  assert.equal(pickTop(list, 0.1), 10);
  assert.equal(pickTop(list, 0.5), 50);
});

test('從已有的氣息繼續抽：數量會累加，而且不會改到原本的資料', () => {
  const owned = [1, 0, 2, 1, 1, 1, 16, 15, 27, 75, 85, 90];
  const before = [...owned];
  const { results } = simulate({ probs, boxes: BOXES, draws: 50, samples: 200, owned });
  for (const { counts } of results) {
    assert.equal(counts.reduce((a, b) => a + b), 314 + 50);
    counts.forEach((count, i) => assert.ok(count >= before[i]));
  }
  assert.deepEqual(owned, before);
});

test('只差猴就能換超越：再抽 100 次換到的機率接近 1 − (1 − 0.26%)^100', () => {
  const owned = ZODIACS.map((z) => (z.name === '猴' ? 0 : 1));
  const boxes = BOXES.map((box) => ({ ...box, price: box.need === 12 ? 700 : 0 }));
  const { results } = simulate({ probs, boxes, draws: 100, samples: 20000, owned });
  const rate = results.filter((r) => r.amounts[3] > 0).length / results.length;
  assert.ok(Math.abs(rate - (1 - 0.9974 ** 100)) < 0.01);
});

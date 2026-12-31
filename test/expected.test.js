import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOXES, ZODIACS } from '../src/data/event.js';
import { chanceWithin, drawsForChance, expectedDraws } from '../src/lib/expected.js';

const probs = ZODIACS.map((z) => z.chance / 100);
const close = (actual, expected, gap = 1e-3) => assert.ok(Math.abs(actual - expected) < gap, `${actual} ≠ ${expected}`);

test('機率加起來是 100%', () => close(probs.reduce((a, b) => a + b), 1, 1e-9));

test('兩種各半：平均 3 抽集滿', () => close(expectedDraws([0.5, 0.5], 2), 3, 1e-9));

// 換成新一年的機率後，下面兩個測試的數字也要更新
test('從零開始的平均抽數', () => {
  const answers = [4.4972, 31.4645, 124.5137, 733.2704];
  BOXES.forEach((box, i) => close(expectedDraws(probs, box.need), answers[i]));
});

test('集滿 12 種的機率', () => {
  close(chanceWithin(probs, 12, 500), 0.3638);
  close(chanceWithin(probs, 12, 1000), 0.7823);
  assert.equal(drawsForChance(probs, 12, 0.5), 623);
});

test('只缺羊：平均 1/0.0022 抽', () => {
  const owned = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  close(expectedDraws(probs, 12, owned), 1 / 0.0022);
  close(chanceWithin(probs, 12, 100, owned), 1 - 0.9978 ** 100, 1e-9);
});

test('平均抽數等於各次「還沒湊到」機率的總和（兩種算法互相驗證）', () => {
  for (const [need, owned] of [[3, []], [6, [9, 10]], [9, [0, 9, 11]]]) {
    let sum = 0;
    for (let n = 0; n < 4000; n++) sum += 1 - chanceWithin(probs, need, n, owned);
    close(sum, expectedDraws(probs, need, owned));
  }
});

test('已經湊到就不用再抽', () => {
  assert.equal(expectedDraws(probs, 3, [0, 1, 2]), 0);
  assert.equal(chanceWithin(probs, 3, 0, [0, 1, 2]), 1);
  assert.equal(chanceWithin(probs, 3, 0, []), 0);
});

// 模擬很多人各抽 draws 次，看運氣好壞差多少。純計算，不碰 Vue。
import { bestExchange } from './exchange.js';

// 有種子的亂數（mulberry32）：種子相同，結果就相同
function createRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 模擬 samples 個人，每個人都用最賺的方式兌換。
 * owned 是抽之前就有的生肖（各幾個），會和新抽到的合在一起兌換；不給就是從零開始。
 * 超過 timeLimit 毫秒就提早停止，只用已經跑完的次數。
 *
 * 回傳 { results, finished }，results 依回收金額由多到少排序，
 * 每一筆是 { total: 回收金額, counts: 全部的生肖（含 owned）, amounts: 各換幾箱 }
 */
export function simulate({ probs, boxes, draws, samples, owned = probs.map(() => 0), timeLimit = Infinity, seed = 1, onProgress = () => {} }) {
  const random = createRandom(seed);
  // 機率高的先比對，抽起來比較快
  const order = probs.map((_, i) => i).sort((x, y) => probs[y] - probs[x]);
  const startedAt = Date.now();
  let reportedAt = startedAt;

  const results = [];
  while (results.length < samples) {
    const counts = [...owned];
    for (let n = 0; n < draws; n++) {
      let point = random();
      let k = 0;
      while (k < order.length - 1 && point >= probs[order[k]]) point -= probs[order[k++]];
      counts[order[k]]++;
    }
    results.push({ counts, ...bestExchange(counts, boxes) });

    const now = Date.now();
    if (now - startedAt >= timeLimit) break;
    if (now - reportedAt >= 200) {
      reportedAt = now;
      onProgress(results.length);
    }
  }

  results.sort((a, b) => b.total - a.total);
  return { results, finished: results.length === samples };
}

/** 從排序好的結果中，取出排在前 top（例如 0.1）位置的那一筆 */
export function pickTop(results, top) {
  return results[Math.max(0, Math.ceil(results.length * top) - 1)];
}

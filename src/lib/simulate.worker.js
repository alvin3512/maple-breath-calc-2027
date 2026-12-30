// 在背景執行模擬，頁面才不會卡住。用 postMessage 和頁面溝通。
import { pickTop, simulate } from './simulate.js';

self.onmessage = ({ data }) => {
  const { tops, ...options } = data;
  const { results, finished } = simulate({
    ...options,
    onProgress: (count) => self.postMessage({ type: 'progress', count }),
  });
  self.postMessage({
    type: 'done',
    finished,
    totals: results.map((result) => result.total),
    cases: tops.map((top) => pickTop(results, top)),
  });
};

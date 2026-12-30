// 找出賣最多錢的兌換方式。純計算，不碰 Vue。
//
// 共同參數：
//   counts  每種生肖各有幾個，例如 [0, 1, 0, 3, ...]
//   boxes   四種箱子 [{ need, price }, ...]，由小到大（小吉、中吉、大吉、超越）

const priceOf = (box) => Math.max(0, Number(box.price) || 0); // 沒填就當作不賣

/**
 * 最賺的兌換組合，回傳 { amounts: [小吉, 中吉, 大吉, 超越], total }
 *
 * 關鍵：同一個箱子裡的生肖不能重複，所以開 k 個箱子時，每種生肖最多用 k 個。
 * 能用的總數就是 usable(k) = 每種 min(持有數, k) 的總和。
 * 箱子由大排到小，只要在每次換箱種的地方檢查「需要的數量 <= usable(箱子數)」，
 * 就能確定排得出來（Gale–Ryser 定理）。
 */
export function bestExchange(counts, boxes) {
  const [small, mid, big, top] = boxes.map((box) => ({ need: box.need, price: priceOf(box) }));
  const usable = (k) => {
    let sum = 0;
    for (let i = 0; i < counts.length; i++) sum += counts[i] < k ? counts[i] : k;
    return sum;
  };
  const all = counts.reduce((a, b) => a + b, 0);
  const bestSmallRate = Math.max(small.price / small.need, mid.price / mid.need);

  // 已經有 opened 個箱子、用掉 used 個生肖時，最多還能再開幾個某種箱子
  const maxMore = (box, opened, used) => {
    if (box.price === 0) return 0;
    let low = 0;
    let high = Math.floor((all - used) / box.need);
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (used + middle * box.need <= usable(opened + middle)) low = middle;
      else high = middle - 1;
    }
    return low;
  };

  let best = { amounts: [0, 0, 0, 0], total: 0 };
  for (let d = maxMore(top, 0, 0); d >= 0; d--) {
    const usedTop = d * top.need;
    for (let c = maxMore(big, d, usedTop); c >= 0; c--) {
      const opened = d + c;
      const used = usedTop + c * big.need;
      const money = d * top.price + c * big.price;
      // 剩下的就算全部換成最划算的小箱子也贏不了，跳過
      if (money + (all - used) * bestSmallRate <= best.total) continue;

      const maxMid = maxMore(mid, opened, used);
      let a = maxMore(small, opened, used);
      for (let b = 0; b <= maxMid; b++) {
        // 中吉越多，小吉只會越少，所以 a 只要往下減
        while (a > 0 && used + b * mid.need + a * small.need > usable(opened + b + a)) a--;
        const total = money + b * mid.price + a * small.price;
        if (total > best.total) best = { amounts: [a, b, c, d], total };
      }
    }
  }
  return best;
}

/**
 * 安排每個箱子要放哪些生肖：大箱子先放，每次都拿剩最多的幾種。
 * 回傳 { plan: [{ box, zodiacs, times }], left }，box 和 zodiacs 都是索引
 */
export function planExchange(counts, boxes, amounts) {
  const left = [...counts];
  const groups = new Map();
  for (let box = boxes.length - 1; box >= 0; box--) {
    for (let n = 0; n < amounts[box]; n++) {
      const zodiacs = left
        .map((count, index) => ({ count, index }))
        .sort((x, y) => y.count - x.count || y.index - x.index)
        .slice(0, boxes[box].need)
        .map((item) => item.index)
        .sort((x, y) => x - y);
      zodiacs.forEach((index) => left[index]--);

      const key = `${box}:${zodiacs}`;
      if (!groups.has(key)) groups.set(key, { box, zodiacs, times: 0 });
      groups.get(key).times++;
    }
  }
  return { plan: [...groups.values()], left };
}

// 純計算，不碰 Vue，所以可以單獨測試。
//
// 共同參數：
//   probs  每種生肖的機率（0～1），例如 [0.0022, 0.0026, ...]
//   owned  已經有的生肖，用 probs 的索引表示，例如 [9, 10]
//   need   目標：總共要有幾種不同的生肖

// 把 [0, 2] 變成二進位 101，用一個整數就能記錄「有哪些生肖」
const toMask = (indexes) => indexes.reduce((mask, i) => mask | (1 << i), 0);

// 對每一種組合，先算好「裡面有幾種」和「機率總和」
function describeSets(probs) {
  const total = 1 << probs.length;
  const count = new Array(total).fill(0);
  const sum = new Array(total).fill(0);
  for (let set = 1; set < total; set++) {
    const i = 31 - Math.clz32(set); // 最高位的生肖
    const rest = set ^ (1 << i); // 拿掉它之後的組合，前面已經算過
    count[set] = count[rest] + 1;
    sum[set] = sum[rest] + probs[i];
  }
  return { total, count, sum };
}

/** 平均還要抽幾次才會有 need 種 */
export function expectedDraws(probs, need, owned = []) {
  const { total, count, sum } = describeSets(probs);
  const reach = new Array(total).fill(0); // 過程中會經過這個組合的機率
  const start = toMask(owned);
  reach[start] = 1;

  let answer = 0;
  // 抽到新生肖只會讓整數變大，所以由小到大跑一次就夠
  for (let set = start; set < total; set++) {
    if (reach[set] === 0 || count[set] >= need) continue;
    const chanceOfNew = 1 - sum[set];
    answer += reach[set] / chanceOfNew; // 平均要 1/chanceOfNew 抽才會出現新的一種
    for (let i = 0; i < probs.length; i++) {
      if (set & (1 << i)) continue;
      reach[set | (1 << i)] += (reach[set] * probs[i]) / chanceOfNew;
    }
  }
  return answer;
}

function combinations(n, k) {
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return result;
}

/** 再抽 draws 次之內，湊到 need 種的機率（0～1），用排容原理 */
export function chanceWithin(probs, need, draws, owned = []) {
  const { total, count, sum } = describeSets(probs);
  const start = toMask(owned);
  // 缺的種類達到 failAt 種，就代表沒湊到
  const failAt = probs.length - need + 1;

  let fail = 0;
  for (let missing = 1; missing < total; missing++) {
    const size = count[missing];
    if (size < failAt || missing & start) continue; // 已經有的不可能缺
    const allMissing = Math.max(0, 1 - sum[missing]) ** draws;
    const sign = (size - failAt) % 2 === 0 ? 1 : -1;
    fail += sign * combinations(size - 1, failAt - 1) * allMissing;
  }
  return Math.min(1, Math.max(0, 1 - fail));
}

/** 最少抽幾次，成功機率才會達到 goal（例如 0.5） */
export function drawsForChance(probs, need, goal, owned = []) {
  if (chanceWithin(probs, need, 0, owned) >= goal) return 0;
  let low = 0;
  let high = 1;
  while (chanceWithin(probs, need, high, owned) < goal) high *= 2;
  // 二分搜尋：low 一定不夠，high 一定夠
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (chanceWithin(probs, need, middle, owned) >= goal) high = middle;
    else low = middle;
  }
  return high;
}

// 算出實際花多少現金、箱子賣掉實拿多少。純計算，不碰 Vue。

const numberOr = (value, fallback) => (value === '' || !Number.isFinite(Number(value)) ? fallback : Number(value));

/** 1 億楓幣約等於幾元；mesoPerCash 是「幾萬楓幣換 1 元」，空白或 0 當作楓幣不值錢 */
function cashPerYi(settings) {
  const mesoPerCash = numberOr(settings.mesoPerCash, 0);
  return mesoPerCash > 0 ? 10000 / mesoPerCash : 0;
}

/**
 * settings：
 *   highRisk       是否為高風險帳號
 *   gashRate       非高風險用：100 點數要付幾元（空白當作 100，沒有打折）
 *   cardReader     高風險用：是否有讀卡機優惠
 *   vip            VIP 等級的 id
 *   maplePerTrade  幾楓葉點數可以換 mesoPerTrade 億楓幣（空白當作不計算回饋）
 *   mesoPerCash    幾萬楓幣換 1 元（空白當作不計算楓幣的價值）
 */
export function tenPullCost(settings, { points, readerPoints, vipLevels, vipPerMaple, mesoPerTrade }) {
  // 100 元買得到幾點，或 100 點要付幾元，兩種優惠的算法不同
  const cash = settings.highRisk
    ? settings.cardReader ? (points * 100) / readerPoints : points
    : (points * numberOr(settings.gashRate, 100)) / 100;

  // VIP 點數 → 楓葉點數 → 楓幣 → 現金
  const level = vipLevels.find((item) => item.id === settings.vip);
  const maplePoints = (points * (level?.perPoint ?? 0)) / vipPerMaple;
  const maplePerTrade = numberOr(settings.maplePerTrade, 0);
  const meso = maplePerTrade > 0 ? (maplePoints / maplePerTrade) * mesoPerTrade : 0; // 億
  const rebate = meso * cashPerYi(settings);
  return { cash, maplePoints, rebate, net: cash - rebate };
}

/** 拍賣賣 auctionPrice 億楓幣，扣掉手續費後換成現金是幾元 */
export function auctionIncome(auctionPrice, settings, { vipLevels }) {
  const level = vipLevels.find((item) => item.id === settings.vip);
  return numberOr(auctionPrice, 0) * (1 - (level?.auctionFee ?? 0) / 100) * cashPerYi(settings);
}

/**
 * 一個箱子賣掉實拿幾元，自動選拿比較多的管道。
 * cashPrice 是現金售價（元），auctionPrice 是拍賣售價（億楓幣，要扣手續費），空白代表不走這個管道。
 * 回傳 { price, channel }，channel 是 'cash'、'auction' 或 null（不賣）
 */
export function bestSale(cashPrice, auctionPrice, settings, rules) {
  const cash = numberOr(cashPrice, 0);
  const auction = auctionIncome(auctionPrice, settings, rules);
  if (cash <= 0 && auction <= 0) return { price: 0, channel: null };
  return auction > cash ? { price: auction, channel: 'auction' } : { price: cash, channel: 'cash' };
}

/** 抽 draws 次總共要幾點數：先買十抽，零頭用單抽，零頭比十抽貴就直接買十抽 */
export function pointsFor(draws, { points, singlePoints }) {
  return Math.floor(draws / 10) * points + Math.min((draws % 10) * singlePoints, points);
}

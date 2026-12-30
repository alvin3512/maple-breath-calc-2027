// 算出每組十抽實際花多少現金。純計算，不碰 Vue。

const numberOr = (value, fallback) => (value === '' || !Number.isFinite(Number(value)) ? fallback : Number(value));

/**
 * settings：
 *   highRisk    是否為高風險帳號
 *   gashRate    非高風險用：100 點數要付幾元（空白當作 100，沒有打折）
 *   cardReader  高風險用：是否有讀卡機優惠
 *   vip         VIP 等級的 id
 *   mapleValue  1 楓葉點數約等於幾元（空白當作 0，不計算回饋）
 */
export function tenPullCost(settings, { points, readerPoints, vipLevels, vipPerMaple }) {
  // 100 元買得到幾點，或 100 點要付幾元，兩種優惠的算法不同
  const cash = settings.highRisk
    ? settings.cardReader ? (points * 100) / readerPoints : points
    : (points * numberOr(settings.gashRate, 100)) / 100;

  const level = vipLevels.find((item) => item.id === settings.vip);
  const maplePoints = (points * (level?.perPoint ?? 0)) / vipPerMaple;
  const rebate = maplePoints * numberOr(settings.mapleValue, 0);
  return { cash, maplePoints, rebate, net: cash - rebate };
}

/** 抽 draws 次總共要幾點數：先買十抽，零頭用單抽，零頭比十抽貴就直接買十抽 */
export function pointsFor(draws, { points, singlePoints }) {
  return Math.floor(draws / 10) * points + Math.min((draws % 10) * singlePoints, points);
}

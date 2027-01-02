// 統計販賣紀錄：已售出拿到多少、販賣中還能拿多少。純計算，不碰 Vue。
import { auctionIncome } from './cost.js';

/** 一筆紀錄實拿幾元。total 是整筆的總售價：拍賣是億楓幣（要扣手續費），現金是元 */
export function saleIncome({ channel, total }, settings, rules) {
  return channel === 'auction' ? auctionIncome(total, settings, rules) : Math.max(0, Number(total) || 0);
}

/**
 * sales 是 [{ count, total, channel: 'auction' | 'cash', sold }, ...]，cost 是抽氣息的總花費
 * 回傳 { sold, selling, profitNow, profitAll }
 *   sold、selling  已售出、販賣中的 { count: 箱數, income: 實拿金額 }
 *   profitNow      目前賺賠：只算已售出的
 *   profitAll      販賣中的也照填的價格全部賣掉之後的賺賠
 */
export function summarizeSales(sales, cost, settings, rules) {
  const sold = { count: 0, income: 0 };
  const selling = { count: 0, income: 0 };
  for (const sale of sales) {
    const group = sale.sold ? sold : selling;
    group.count += Number(sale.count) || 0;
    group.income += saleIncome(sale, settings, rules);
  }
  return { sold, selling, profitNow: sold.income - cost, profitAll: sold.income + selling.income - cost };
}

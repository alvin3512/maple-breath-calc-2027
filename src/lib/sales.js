// 統計販賣紀錄：已經拿到多少、還沒拿到多少。純計算，不碰 Vue。
import { auctionIncome } from './cost.js';

// 每種箱子各有已售出（sold）和未售出（unsold）兩組：箱數、拍賣總價（億楓幣）、現金總價（元）
const emptyGroup = () => ({ count: '', auction: '', cash: '' });
export const emptySales = (boxCount) => Array.from({ length: boxCount }, () => ({ sold: emptyGroup(), unsold: emptyGroup() }));

/** 一組箱子實拿幾元：拍賣扣手續費後換成現金，再加上現金 */
export function groupIncome({ auction, cash }, settings, rules) {
  return auctionIncome(auction, settings, rules) + Math.max(0, Number(cash) || 0);
}

/**
 * sales      emptySales 的格式
 * cash       抽氣息儲值付的現金，還沒扣 VIP 回饋
 * breath     還沒換的氣息，換成箱子賣掉值幾元
 * vip        { earned: 這些抽數得到的 VIP 點數, value: 全部值幾元, unsold: 還沒賣的點數 }
 *
 * 回傳的 got 是已獲得、pending 是未獲得，都是 { boxes, breath, vip, total }（元）
 */
export function summarizeSales({ sales, cash, breath, vip }, settings, rules) {
  const sum = (key) => sales.reduce((total, box) => total + groupIncome(box[key], settings, rules), 0);
  // 還沒賣的不會比得到的多；超過的是原本就有的點數，不算這次的利潤
  const unsoldRate = vip.earned > 0 ? Math.min(1, Math.max(0, Number(vip.unsold) || 0) / vip.earned) : 0;
  const withTotal = (group) => ({ ...group, total: group.boxes + group.breath + group.vip });

  const got = withTotal({ boxes: sum('sold'), breath: 0, vip: vip.value * (1 - unsoldRate) });
  const pending = withTotal({ boxes: sum('unsold'), breath, vip: vip.value * unsoldRate });
  return { got, pending, profitNow: got.total - cash, profitAll: got.total + pending.total - cash };
}

/** 舊版是一筆一筆的 { box, count, total, channel, sold }，把同一種箱子加總成新的格式 */
export function convertOldSales(rows, boxCount) {
  const sales = emptySales(boxCount);
  for (const row of rows) {
    const group = sales[row.box]?.[row.sold ? 'sold' : 'unsold'];
    if (!group || !['auction', 'cash'].includes(row.channel)) continue;
    for (const [key, value] of [['count', row.count], [row.channel, row.total]]) {
      if (Number(value) > 0) group[key] = Number(((Number(group[key]) || 0) + Number(value)).toFixed(8)); // 去掉小數誤差
    }
  }
  return sales;
}

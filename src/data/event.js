// 活動資料都放這裡。官方公布新機率時，只要改這個檔案。
// 機率與獎勵來源：https://maplestory-event.beanfun.com/eventad/eventad?eventadid=16019

export const EVENT_LABEL = '2027/01/01～2027/01/12 活動機率';

// chance 的單位是 %，全部加起來要等於 100
// 順序不要隨便改：「抽完換算」是照這個順序儲存使用者填的數量（見 App.vue 的 breath-owned-2027）
export const ZODIACS = [
  { name: '羊', chance: 0.22 },
  { name: '猴', chance: 0.26 },
  { name: '雞', chance: 0.3 },
  { name: '狗', chance: 0.8 },
  { name: '豬', chance: 0.9 },
  { name: '鼠', chance: 1 },
  { name: '牛', chance: 2.5 },
  { name: '虎', chance: 3 },
  { name: '兔', chance: 3.5 },
  { name: '龍', chance: 29.14 },
  { name: '蛇', chance: 29.19 },
  { name: '馬', chance: 29.19 },
];

// price：預設現金售價（元），拍賣售價預設留空，使用者可以在頁面上改
// need：需要幾種不同的生肖（3／6／9／12 來自玩家整理，請以遊戲內為準）
export const BOXES = [
  { name: '小吉', need: 3, price: 50, rewards: ['閃炫方塊', '結合方塊', '恢復附加方塊'] },
  { name: '中吉', need: 6, price: 70, rewards: ['高級自定義皮膚變更券交換券', '彩色稜鏡Pro交換券', '自定義混色染髮券'] },
  { name: '大吉', need: 9, price: 600, rewards: ['魔法賦予第3階段賦予卷軸', '魔法靈氣60個交換券', '魔法靈氣30個交換券'] },
  { name: '超越', need: 12, price: 700, rewards: ['輪迴碑石', '小雪人武器選擇券', '迷宮主人名牌/聊天戒指交換券'] },
];

// 儲值與 VIP 規則
export const COST_RULES = {
  points: 270, // 十抽要幾點數
  singlePoints: 30, // 單抽要幾點數（抽數不是 10 的倍數時，零頭用單抽）
  readerPoints: 105, // 讀卡機優惠：100 元得到幾點數
  vipPerMaple: 300, // 幾 VIP 點數換 1 楓葉點數
  mesoPerTrade: 10, // 楓葉點數每次換到幾億楓幣（單位「億」是推測的，待確認）
  // perPoint：每花 1 點數得到幾 VIP 點數（「無」和銀牌相同，是刻意的）
  // auctionFee：拍賣手續費（%）
  vipLevels: [
    { id: 'none', name: '無', perPoint: 20, auctionFee: 5 },
    { id: 'silver', name: '銀牌', perPoint: 20, auctionFee: 5 },
    { id: 'gold', name: '金牌', perPoint: 30, auctionFee: 3 },
    { id: 'diamond', name: '鑽石', perPoint: 40, auctionFee: 3 },
    { id: 'royal', name: '皇家', perPoint: 50, auctionFee: 3 },
  ],
};

// 儲值與 VIP 的預設選項
// maplePerTrade：幾楓葉點數換 mesoPerTrade 億楓幣；mesoPerCash：幾萬楓幣換 1 元
export const DEFAULT_SETTINGS = { highRisk: false, gashRate: 93, cardReader: false, vip: 'none', maplePerTrade: 54, mesoPerCash: 2500 };

// 模擬設定
export const SIMULATION = { samples: 10000, timeLimit: 60000 }; // 模擬次數、最多跑幾毫秒

// top：0.1 就是把結果由好到壞排，排在 10% 位置的那個人
export const LUCK_CASES = [
  { top: 0.1, name: '超級歐洲人' },
  { top: 0.3, name: '歐洲人' },
  { top: 0.5, name: '正常人' },
  { top: 0.7, name: '非洲人' },
  { top: 0.9, name: '超級非洲人' },
];

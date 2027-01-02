# 新年的氣息期望值計算

新楓之谷（TMS）「新年的氣息」活動的計算網頁：輸入預計抽幾個，模擬 10,000 次，算出用最賺的方式兌換並賣掉箱子後是賺是賠。

- 線上網址：https://alvin3512.github.io/maple-breath-calc-2027/
- 技術：Vue 3（`<script setup>`）＋ Vite，純 JavaScript，沒有後端
- 開發者是資工背景，第一次寫 Vue。請用繁體中文回答，用到新的 Vue 觀念時簡短說明

## 指令

```bash
npm run dev     # 開發，存檔後自動更新
npm test        # 計算測試（node --test）
npm run build   # 打包到 dist/
```

推到 `main` 後，GitHub Actions 會測試、打包並部署到 GitHub Pages。**測試沒過就不會上線**，所以推送前一定要先跑 `npm test`。

## 檔案

| 檔案 | 內容 |
|---|---|
| `src/data/event.js` | 所有活動資料與預設值：機率、箱子、VIP、模擬設定。改數字先看這裡 |
| `src/lib/cost.js` | 儲值折扣、VIP 回饋、楓幣換現金、拍賣手續費 |
| `src/lib/exchange.js` | `bestExchange` 找最賺的兌換組合，`planExchange` 排出每箱用哪些生肖 |
| `src/lib/simulate.js` | 模擬抽取；`simulate.worker.js` 讓它在背景執行 |
| `src/lib/sales.js` | 販賣紀錄的統計：已獲得、未獲得的金額與賺賠 |
| `src/lib/expected.js` | 第一次湊齊的期望抽數（DP）與機率（排容原理） |
| `src/App.vue` | 共用狀態，存在 localStorage（`breath-` 開頭） |
| `src/components/` | 畫面，由上到下：CostForm、PriceForm、DrawInput、LuckResult、ExpectedTable、ChanceCalculator（以上在「抽前試算」分頁）；「抽完換算」分頁有 OwnedExchange，並共用 PriceForm、DrawInput、LuckResult（多傳 `owned`，模擬從已有的氣息繼續抽）；「販賣紀錄」分頁有 ProfitSummary、DrawInput、SalesRecord、OwnedInput（和 OwnedExchange 共用）、VipInput |

## 活動規則

- 十抽 270 點數，單抽 30 點數。每抽得到 1 個生肖氣息
- 3／6／9／12 種**不同**的生肖可換小吉／中吉／大吉／超越，換完生肖會消耗，同一箱內不能重複
- 每種箱子開出三種獎勵之一，機率各 33.33%
- 2027 年的生肖機率與箱子獎勵已依[官網](https://maplestory-event.beanfun.com/eventad/eventad?eventadid=16019)更新（2026/12/31 核對）
- `ZODIACS` 的順序關係到 localStorage 存的數量，調整順序要換 key 並轉換舊紀錄

## 花費

- 非高風險帳號：GASH 折扣，預設 93（100 點數付 93 元）
- 高風險帳號：沒有 GASH 折扣；有讀卡機優惠時，100 元得 105 點數
- 每花 1 點數得到的 VIP 點數：無 20、銀牌 20、金牌 30、鑽石 40、皇家 50（「無」和銀牌相同，是刻意的）
- 回饋換算：300 VIP 點數 → 1 楓葉點數；54 楓葉點數 → 10 億楓幣；2500 萬楓幣 → 1 元。後兩個比值使用者可以改
- 實際花費 = 儲值現金 − VIP 回饋

- 「販賣紀錄」分頁的花費用儲值現金，VIP 回饋依「還沒賣的 VIP 點數」拆成已獲得和未獲得，不要再用實際花費，會重複扣

## 箱子售價

- 每種箱子有現金（元）和拍賣（億楓幣）兩個管道，自動選實拿較多的；都留空就不換這種箱子
- 拍賣手續費：無、銀牌 5%，金牌以上 3%。現金沒有手續費
- 預設現金售價：小吉 50、中吉 70、大吉 600、超越 700 元；拍賣預設留空

## 模擬

- 10,000 次，超過 1 分鐘就提早停止，並在頁面註明實際次數
- 依回收金額由多到少排序，取五個位置：前 10% 超級歐洲人、30% 歐洲人、50% 正常人、70% 非洲人、90% 超級非洲人
- 繼續抽的賺賠 = 抽完後總回收 − 現在就換的金額 − 繼續抽的花費
- 只有抽數、實際售價或已有的氣息改變才需要重新模擬；花費改變只要重算賺賠

## 還沒確認的事

- 3／6／9／12 的門檻來自玩家製作的模擬器，不是官方公告
- 假設兌換時可以自己選要用哪些生肖；如果遊戲是隨機扣，實際回收會較低
- 「54 點數換 10 億楓幣」的單位「億」是推測的（`mesoPerTrade`）

## 修改時注意

- `src/lib/` 保持純計算，不要引入 Vue，才能單獨測試
- 改 `src/data/event.js` 的機率、VIP 或預設值後，要一起更新 `test/` 裡的正確答案。答案要重新推算，不要只是把測試改成程式目前的輸出
- `bestExchange` 有窮舉法比對測試，修改後不能移除
- `vite.config.js` 的 `base: './'` 是為了 GitHub Pages，不要改成 `/`
- 版面要同時檢查手機寬度（375px）和深色模式

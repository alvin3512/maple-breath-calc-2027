# 新年的氣息期望值計算

計算新楓之谷「新年的氣息」抽下去可以回收多少錢：模擬 10,000 次，每次都用賣最多錢的方式兌換，再比較運氣好壞的差別。

## 在自己電腦上執行

需要 Node.js 24（LTS）或更新版本。

```bash
npm install
npm run dev
```

打開終端機顯示的網址（通常是 http://localhost:5173 ）。存檔後畫面會自動更新。

- `npm test`：檢查計算是否正確
- `npm run build`：產生可以上線的檔案，放在 `dist/`

## 建議的閱讀順序

1. `src/data/event.js`：機率、價格、門檻、預設值、模擬設定
2. `src/App.vue`：共用資料放在哪裡、怎麼傳給元件
3. `src/components/PriceForm.vue`：`v-for`、`v-model`
4. `src/components/ExpectedTable.vue`：`props`、`computed`
5. `src/components/LuckResult.vue`：`watch`，以及把工作交給背景執行
6. `src/lib/cost.js`：儲值優惠、VIP 回饋與箱子實拿價格
7. `src/lib/exchange.js`：最賺的兌換方式
8. `src/lib/simulate.js`、`src/lib/simulate.worker.js`：模擬抽取
9. `src/lib/expected.js`：第一次湊齊的期望值與機率

## 更新機率

改 `src/data/event.js`，再更新 `test/expected.test.js` 裡的正確答案。

## 部署到 GitHub Pages

1. 在 GitHub 建立 repo，把專案推到 `main`。
2. 到 repo 的 Settings → Pages，把 Source 改成 GitHub Actions。
3. 到 Actions 頁面重新執行 Deploy。之後每次推送都會自動測試並上線。

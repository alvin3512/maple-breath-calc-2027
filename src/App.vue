<script setup>
import { computed, ref, watch } from 'vue';
import ChanceCalculator from './components/ChanceCalculator.vue';
import CostForm from './components/CostForm.vue';
import DrawInput from './components/DrawInput.vue';
import ExpectedTable from './components/ExpectedTable.vue';
import LuckResult from './components/LuckResult.vue';
import OwnedExchange from './components/OwnedExchange.vue';
import OwnedInput from './components/OwnedInput.vue';
import PriceForm from './components/PriceForm.vue';
import ProfitSummary from './components/ProfitSummary.vue';
import SalesRecord from './components/SalesRecord.vue';
import VipInput from './components/VipInput.vue';
import { BOXES, COST_RULES, DEFAULT_SETTINGS, EVENT_LABEL, ZODIACS } from './data/event.js';
import { auctionIncome, bestSale, pointsFor, tenPullCost } from './lib/cost.js';
import { bestExchange } from './lib/exchange.js';
import { convertOldSales, emptySales, summarizeSales } from './lib/sales.js';

// 讀取上次輸入的內容；格式不對或瀏覽器不給存就用預設值
function load(key, fallback, valid = (n) => n === '' || n >= 0) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    const ok = Array.isArray(saved) && saved.length === fallback.length && saved.every((item) => valid(item));
    return ok ? saved : fallback;
  } catch {
    return fallback;
  }
}
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('breath-settings')) ?? {};
    // 只留下型別正確的項目，其他用預設值
    return Object.fromEntries(
      Object.entries(DEFAULT_SETTINGS)
        .filter(([key, value]) => typeof saved[key] === typeof value || (typeof value === 'number' && saved[key] === ''))
        .map(([key]) => [key, saved[key]]),
    );
  } catch {
    return {};
  }
}
function loadSales() {
  const number = (n) => n === '' || (typeof n === 'number' && n >= 0);
  const group = (item) => number(item?.count) && number(item?.auction) && number(item?.cash);
  const empty = emptySales(BOXES.length);
  const saved = load('breath-sales-boxes', empty, (box) => group(box?.sold) && group(box?.unsold));
  if (saved !== empty) return saved;
  try {
    // 沒有新格式的紀錄，就把舊版一筆一筆的紀錄（breath-sales）轉過來
    return convertOldSales(JSON.parse(localStorage.getItem('breath-sales')) ?? [], BOXES.length);
  } catch {
    return empty;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 存不了也不影響計算
  }
}

// 分頁：抽之前先試算，抽完之後看怎麼換，開賣之後記錄賺賠
const TABS = [
  { id: 'plan', name: '抽前試算' },
  { id: 'owned', name: '抽完換算' },
  { id: 'sales', name: '販賣紀錄' },
];
const tab = ref(load('breath-tab', ['plan'], (id) => TABS.some((item) => item.id === id))[0]);
watch(tab, (value) => save('breath-tab', [value]));

// 多個區塊共用的資料放在最上層
const prices = ref(load('breath-prices', BOXES.map((box) => box.price)));
const auctionPrices = ref(load('breath-auction-prices', BOXES.map(() => '')));
const settings = ref({ ...DEFAULT_SETTINGS, ...loadSettings() });
const draws = ref(load('breath-draws', [100])[0] || 0);
const moreDraws = ref(load('breath-more-draws', [100])[0] || 0); // 「抽完換算」分頁：預計再抽幾個
const sales = ref(loadSales()); // 「販賣紀錄」分頁
const salesDraws = ref(load('breath-sales-draws', [0])[0] || 0); // 「販賣紀錄」分頁：總共抽了幾個
const vipUnsold = ref(load('breath-vip-unsold', [''])[0]); // 「販賣紀錄」分頁：還沒賣的 VIP 點數
// 舊紀錄 breath-owned 的順序是「馬」排第一，現在排最後，所以把第一個移到最後面
const [oldHorse, ...oldOthers] = load('breath-owned', ZODIACS.map(() => 0), Number.isInteger);
const owned = ref(load('breath-owned-2027', [...oldOthers, oldHorse], Number.isInteger));
watch(owned, (value) => save('breath-owned-2027', value));
watch(prices, (value) => save('breath-prices', value));
watch(auctionPrices, (value) => save('breath-auction-prices', value));
watch(settings, (value) => save('breath-settings', value));
watch(draws, (value) => save('breath-draws', [value]));
watch(moreDraws, (value) => save('breath-more-draws', [value]));
watch(sales, (value) => save('breath-sales-boxes', value));
watch(vipUnsold, (value) => save('breath-vip-unsold', [value]));
watch(salesDraws, (value) => save('breath-sales-draws', [value]));

// 由上面的資料推算出來的，用 computed
// boxes 的 price 是實拿金額：現金和拍賣取高的，拍賣已扣手續費
const boxes = computed(() =>
  BOXES.map((box, i) => ({
    ...box,
    ...bestSale(prices.value[i], auctionPrices.value[i], settings.value, COST_RULES),
    auctionCash: auctionIncome(auctionPrices.value[i], settings.value, COST_RULES), // 拍賣換算成現金，只用來顯示
  })),
);
const fee = computed(() => COST_RULES.vipLevels.find((level) => level.id === settings.value.vip)?.auctionFee ?? 0);
const cost = computed(() => tenPullCost(settings.value, COST_RULES));
const costOf = (count) => (cost.value.net * pointsFor(count, COST_RULES)) / COST_RULES.points;
const totalCost = computed(() => costOf(draws.value));
const moreCost = computed(() => costOf(moreDraws.value));

// 「販賣紀錄」分頁：VIP 回饋要分已賣和未賣，所以花費用還沒扣回饋的現金
const salesPoints = computed(() => pointsFor(salesDraws.value, COST_RULES));
const salesCash = computed(() => (cost.value.cash * salesPoints.value) / COST_RULES.points);
const vip = computed(() => ({
  earned: salesPoints.value * (COST_RULES.vipLevels.find((level) => level.id === settings.value.vip)?.perPoint ?? 0),
  value: (cost.value.rebate * salesPoints.value) / COST_RULES.points,
  unsold: vipUnsold.value,
}));
const breath = computed(() => bestExchange(owned.value, boxes.value));
const breathText = computed(() => BOXES.map((box, i) => (breath.value.amounts[i] ? `${box.name} ${breath.value.amounts[i].toLocaleString()} 個` : '')).filter(Boolean).reverse().join('、'));
const summary = computed(() => summarizeSales({ sales: sales.value, cash: salesCash.value, breath: breath.value.total, vip: vip.value }, settings.value, COST_RULES));
</script>

<template>
  <main>
    <header>
      <h1>新年的氣息期望值計算</h1>
      <p>{{ EVENT_LABEL }}</p>
    </header>

    <nav class="tabs" aria-label="功能">
      <button v-for="item in TABS" :key="item.id" type="button" :aria-current="tab === item.id ? 'page' : null" @click="tab = item.id">{{ item.name }}</button>
    </nav>

    <!-- v-show 只是藏起來，元件還在，所以切換分頁不用重新模擬 -->
    <div v-show="tab === 'plan'">
      <CostForm v-model="settings" :cost="cost" />
      <PriceForm v-model:cash="prices" v-model:auction="auctionPrices" :boxes="boxes" :fee="fee" />
      <DrawInput v-model="draws" :cost="totalCost" />
      <LuckResult :draws="draws" :boxes="boxes" :cost="totalCost" />
      <ExpectedTable :ten-cost="cost.net" />
      <ChanceCalculator :draws="draws" />
    </div>
    <div v-if="tab === 'owned'">
      <OwnedExchange v-model="owned" :boxes="boxes" />
      <PriceForm v-model:cash="prices" v-model:auction="auctionPrices" :boxes="boxes" :fee="fee" />
      <p class="hint">售價和「抽前試算」共用。拍賣手續費與賣幣價格依那一頁的 VIP 等級和設定計算。</p>
      <DrawInput v-model="moreDraws" title="預計再抽的氣息數量" :cost="moreCost" />
      <LuckResult :draws="moreDraws" :boxes="boxes" :cost="moreCost" :owned="owned" />
    </div>
    <div v-if="tab === 'sales'">
      <ProfitSummary :summary="summary" :cash="salesCash" />
      <DrawInput v-model="salesDraws" title="總共抽了幾個氣息" cost-label="儲值花費" :cost="salesCash" />
      <SalesRecord v-model="sales" :settings="settings" :fee="fee" />
      <OwnedInput v-model="owned" title="還沒換的氣息">
        <p class="status">
          <template v-if="breath.total">最賺可換 {{ breathText }}，約 <strong>{{ Math.round(breath.total).toLocaleString() }} 元</strong></template>
          <template v-else>還不能換有售價的箱子，先當作 0 元</template>
        </p>
        <p class="hint">數量和箱子售價與「抽完換算」共用。已經換成箱子的氣息請扣掉，才不會重複計算。</p>
      </OwnedInput>
      <VipInput v-model="vipUnsold" :earned="vip.earned" :value="vip.value" />
      <p class="hint">花費、手續費與賣幣價格依「抽前試算」的儲值與 VIP 設定計算。紀錄只存在這個瀏覽器。</p>
    </div>

    <footer>
      假設兌換時可以自己選要用哪些生肖，拍賣售價已扣手續費，現金售價沒有手續費。這是玩家自製工具，與遊戲官方無關，機率與規則請以官方公告為準。
    </footer>
  </main>
</template>

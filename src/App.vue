<script setup>
import { computed, ref, watch } from 'vue';
import ChanceCalculator from './components/ChanceCalculator.vue';
import CostForm from './components/CostForm.vue';
import DrawInput from './components/DrawInput.vue';
import ExpectedTable from './components/ExpectedTable.vue';
import LuckResult from './components/LuckResult.vue';
import PriceForm from './components/PriceForm.vue';
import { BOXES, COST_RULES, DEFAULT_SETTINGS, EVENT_LABEL } from './data/event.js';
import { auctionIncome, bestSale, pointsFor, tenPullCost } from './lib/cost.js';

// 讀取上次輸入的內容；格式不對或瀏覽器不給存就用預設值
function load(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    const ok = Array.isArray(saved) && saved.length === fallback.length && saved.every((n) => n === '' || n >= 0);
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
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 存不了也不影響計算
  }
}

// 多個區塊共用的資料放在最上層
const prices = ref(load('breath-prices', BOXES.map((box) => box.price)));
const auctionPrices = ref(load('breath-auction-prices', BOXES.map(() => '')));
const settings = ref({ ...DEFAULT_SETTINGS, ...loadSettings() });
const draws = ref(load('breath-draws', [100])[0] || 0);
watch(prices, (value) => save('breath-prices', value));
watch(auctionPrices, (value) => save('breath-auction-prices', value));
watch(settings, (value) => save('breath-settings', value));
watch(draws, (value) => save('breath-draws', [value]));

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
const totalCost = computed(() => (cost.value.net * pointsFor(draws.value, COST_RULES)) / COST_RULES.points);
</script>

<template>
  <main>
    <header>
      <h1>新年的氣息期望值計算</h1>
      <p>{{ EVENT_LABEL }}</p>
    </header>

    <CostForm v-model="settings" :cost="cost" />
    <PriceForm v-model:cash="prices" v-model:auction="auctionPrices" :boxes="boxes" :fee="fee" />
    <DrawInput v-model="draws" :cost="totalCost" />
    <LuckResult :draws="draws" :boxes="boxes" :cost="totalCost" />
    <ExpectedTable :ten-cost="cost.net" />
    <ChanceCalculator :draws="draws" />

    <footer>
      假設兌換時可以自己選要用哪些生肖，拍賣售價已扣手續費，現金售價沒有手續費。這是玩家自製工具，與遊戲官方無關，機率與規則請以官方公告為準。
    </footer>
  </main>
</template>

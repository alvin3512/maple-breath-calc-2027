<script setup>
import { computed } from 'vue';
import { ZODIACS } from '../data/event.js';
import { bestExchange, planExchange } from '../lib/exchange.js';

// 已經抽到的 12 種生肖各有幾個
const owned = defineModel({ type: Array, required: true });
const props = defineProps({ boxes: { type: Array, required: true } });

const MAX = 9999;
const clean = (value) => Math.min(MAX, Math.max(0, Math.floor(Number(value) || 0)));
function setCount(index, value) {
  owned.value = owned.value.map((old, i) => (i === index ? clean(value) : old));
}
function onInput(index, input) {
  setCount(index, input.value);
  // 超過上限時數值可能沒變，Vue 就不會更新畫面，所以自己把欄位改回正確的數字
  if (input.value !== '' && Number(input.value) !== clean(input.value)) input.value = clean(input.value);
}

const totalOwned = computed(() => owned.value.reduce((a, b) => a + b, 0));
const canSell = computed(() => props.boxes.some((box) => box.price > 0));

// 數量或售價一改變，就重新找最賺的換法
const best = computed(() => {
  const { amounts, total } = bestExchange(owned.value, props.boxes);
  return { amounts, total, ...planExchange(owned.value, props.boxes, amounts) };
});
// 每種箱子一組，由大箱到小箱
const groups = computed(() =>
  props.boxes
    .map((box, i) => ({ ...box, amount: best.value.amounts[i], steps: best.value.plan.filter((step) => step.box === i) }))
    .filter((group) => group.amount > 0)
    .reverse(),
);
const leftText = computed(
  () =>
    best.value.left
      .map((count, i) => (count ? `${ZODIACS[i].name}×${count.toLocaleString()}` : ''))
      .filter(Boolean)
      .join('、') || '無',
);

const money = (n) => Math.round(n).toLocaleString();
const names = (indexes) => indexes.map((i) => ZODIACS[i].name).join(' ');
</script>

<template>
  <section>
    <div class="section-head">
      <h2>已經抽到的氣息</h2>
      <button v-if="totalOwned" type="button" class="link" @click="owned = owned.map(() => 0)">全部清除</button>
    </div>
    <p class="hint">按 +／− 或直接輸入數量，目前共 {{ totalOwned.toLocaleString() }} 個。</p>
    <ul class="zodiacs">
      <li v-for="(zodiac, index) in ZODIACS" :key="zodiac.name" class="zodiac" :class="{ has: owned[index] }">
        <strong>{{ zodiac.name }}</strong>
        <div class="stepper">
          <button type="button" :aria-label="`${zodiac.name}減 1`" :disabled="!owned[index]" @click="setCount(index, owned[index] - 1)">−</button>
          <input type="number" inputmode="numeric" min="0" :max="MAX" placeholder="0" :aria-label="`${zodiac.name}的數量`" :value="owned[index] || ''" @input="onInput(index, $event.target)" />
          <button type="button" :aria-label="`${zodiac.name}加 1`" :disabled="owned[index] >= MAX" @click="setCount(index, owned[index] + 1)">+</button>
        </div>
      </li>
    </ul>
  </section>

  <section>
    <h2>最賺的換法</h2>
    <p v-if="!totalOwned" class="hint">請先填抽到的氣息數量。</p>
    <p v-else-if="!canSell" class="hint">四種箱子都沒有售價，請先填下方的箱子售價。</p>
    <p v-else-if="!groups.length" class="hint">目前的生肖種類還不夠換有售價的箱子。</p>
    <template v-else>
      <p class="big">{{ money(best.total) }} 元</p>
      <p class="hint">全部賣掉的實拿金額，依下方的箱子售價計算。</p>
      <ul class="cases">
        <li v-for="group in groups" :key="group.name" class="case">
          <div class="case-head">
            <span><strong>{{ group.name }} × {{ group.amount.toLocaleString() }}</strong> <small>{{ group.channel === 'auction' ? '丟拍賣' : '直接賣' }}</small></span>
            <strong>{{ money(group.amount * group.price) }} 元</strong>
          </div>
          <p v-for="step in group.steps" :key="step.zodiacs.join()">{{ step.times.toLocaleString() }} 箱：{{ names(step.zodiacs) }}</p>
        </li>
      </ul>
      <p class="status">剩下：{{ leftText }}</p>
    </template>
  </section>
</template>

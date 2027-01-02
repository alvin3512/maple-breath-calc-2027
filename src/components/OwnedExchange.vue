<script setup>
import { computed } from 'vue';
import { ZODIACS } from '../data/event.js';
import { bestExchange, planExchange } from '../lib/exchange.js';
import OwnedInput from './OwnedInput.vue';

// 已經抽到的 12 種生肖各有幾個
const owned = defineModel({ type: Array, required: true });
const props = defineProps({ boxes: { type: Array, required: true } });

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
  <OwnedInput v-model="owned" />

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

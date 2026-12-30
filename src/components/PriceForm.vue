<script setup>
import { BOXES } from '../data/event.js';

// 四種箱子的售價；空白代表不賣
const prices = defineModel({ type: Array, required: true });

function setPrice(index, value) {
  const clean = value === '' ? '' : Math.max(0, Number(value) || 0);
  prices.value = prices.value.map((old, i) => (i === index ? clean : old));
}
</script>

<template>
  <section>
    <h2>箱子售價</h2>
    <p class="hint">留空代表不賣，計算時就不會換這種箱子。</p>
    <div class="prices">
      <label v-for="(box, index) in BOXES" :key="box.name">
        <span>{{ box.name }} <small>{{ box.need }} 種</small></span>
        <span class="money">
          <input type="number" inputmode="numeric" min="0" placeholder="不賣" :value="prices[index]" @input="setPrice(index, $event.target.value)" />
          元
        </span>
      </label>
    </div>
  </section>
</template>

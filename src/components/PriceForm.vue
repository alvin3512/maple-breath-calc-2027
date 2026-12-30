<script setup>
import { BOXES } from '../data/event.js';

// 四種箱子的售價；空白代表不走這個管道
// 一個元件可以有好幾個 v-model，用名字區分：v-model:cash、v-model:auction
const cash = defineModel('cash', { type: Array, required: true });
const auction = defineModel('auction', { type: Array, required: true });
defineProps({
  boxes: { type: Array, required: true }, // 已算好實拿價格與管道
  fee: { type: Number, required: true }, // 拍賣手續費（%）
});

function replaceAt(list, index, value) {
  const clean = value === '' ? '' : Math.max(0, Number(value) || 0);
  return list.map((old, i) => (i === index ? clean : old));
}
const money = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });
</script>

<template>
  <section>
    <h2>箱子售價</h2>
    <p class="hint">會自動選實拿較多的管道，拍賣已扣 {{ fee }}% 手續費。兩個都留空代表不賣，計算時就不會換這種箱子。</p>
    <div class="prices">
      <div v-for="(box, index) in BOXES" :key="box.name" class="price">
        <span>{{ box.name }} <small>{{ box.need }} 種</small></span>
        <label class="money">
          <small>現金</small>
          <input type="number" inputmode="decimal" min="0" step="any" placeholder="不賣" :aria-label="`${box.name}現金售價（元）`" :value="cash[index]" @input="cash = replaceAt(cash, index, $event.target.value)" />
          元
        </label>
        <label class="money">
          <small>拍賣</small>
          <input type="number" inputmode="decimal" min="0" step="any" placeholder="不賣" :aria-label="`${box.name}拍賣售價（億楓幣）`" :value="auction[index]" @input="auction = replaceAt(auction, index, $event.target.value)" />
          億
        </label>
        <small v-if="boxes[index].channel">{{ boxes[index].channel === 'auction' ? '拍賣' : '現金' }}實拿 {{ money(boxes[index].price) }} 元</small>
        <small v-else>不換這種箱子</small>
      </div>
    </div>
  </section>
</template>

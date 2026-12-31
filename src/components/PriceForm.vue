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
    <p class="hint">兩種賣法可以只填一種，都填會自動採用實拿較多的；都留空就不換這種箱子。拍賣換算成現金時，已扣 {{ fee }}% 手續費。</p>
    <div class="prices">
      <fieldset v-for="(box, index) in BOXES" :key="box.name" class="price">
        <legend><strong>{{ box.name }}</strong> <small>{{ box.need }} 種</small></legend>

        <label class="option" :class="{ chosen: boxes[index].channel === 'cash' }">
          <span class="option-head"><small>選項 1</small><small v-if="boxes[index].channel === 'cash'" class="tag">✓ 採用</small></span>
          <span>直接賣（現金）</span>
          <span class="money">
            <input type="number" inputmode="decimal" min="0" step="any" placeholder="不賣" :value="cash[index]" @input="cash = replaceAt(cash, index, $event.target.value)" />
            元
          </span>
        </label>

        <label class="option" :class="{ chosen: boxes[index].channel === 'auction' }">
          <span class="option-head"><small>選項 2</small><small v-if="boxes[index].channel === 'auction'" class="tag">✓ 採用</small></span>
          <span>丟拍賣（楓幣）</span>
          <span class="money">
            <input type="number" inputmode="decimal" min="0" step="any" placeholder="不賣" :value="auction[index]" @input="auction = replaceAt(auction, index, $event.target.value)" />
            億
          </span>
          <small v-if="!auction[index]">填楓幣售價，自動換算</small>
          <small v-else-if="!boxes[index].auctionCash">請先到「抽前試算」填賣幣價格</small>
          <span v-else>實拿 <strong>{{ money(boxes[index].auctionCash) }}</strong> 元</span>
        </label>
      </fieldset>
    </div>
  </section>
</template>

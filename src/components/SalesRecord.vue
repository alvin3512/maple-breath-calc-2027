<script setup>
import { computed } from 'vue';
import { BOXES, COST_RULES } from '../data/event.js';
import { groupIncome } from '../lib/sales.js';

// 每種箱子一筆 { sold, unsold }，格式見 lib/sales.js
const sales = defineModel({ type: Array, required: true });
const props = defineProps({
  settings: { type: Object, required: true },
  fee: { type: Number, required: true }, // 拍賣手續費（%）
});

const GROUPS = [
  { key: 'sold', name: '已售出' },
  { key: 'unsold', name: '未售出' },
];
const FIELDS = [
  { key: 'count', name: '箱數', unit: '箱' },
  { key: 'auction', name: '拍賣總價', unit: '億' },
  { key: 'cash', name: '現金總價', unit: '元' },
];

function update(index, group, field, value) {
  let clean = value === '' ? '' : Math.max(0, Number(value) || 0);
  if (field === 'count' && clean !== '') clean = Math.floor(clean);
  sales.value = sales.value.map((box, i) => (i === index ? { ...box, [group]: { ...box[group], [field]: clean } } : box));
}
const incomeOf = (group) => Math.round(groupIncome(group, props.settings, COST_RULES)).toLocaleString();
const needRate = computed(() => !Number(props.settings.mesoPerCash) && sales.value.some((box) => box.sold.auction || box.unsold.auction));
</script>

<template>
  <section>
    <h2>箱子</h2>
    <p class="hint">總價填全部加起來的金額，不是單價。拍賣填億楓幣，會自動扣 {{ fee }}% 手續費；沒有的欄位留空。未售出包含販賣中和還沒上架的，填預計的售價。</p>
    <p v-if="needRate" class="hint loss">請先到「抽前試算」填賣幣價格，拍賣的楓幣才能換算成元。</p>
    <ul class="cases">
      <li v-for="(box, index) in BOXES" :key="box.name" class="case">
        <strong>{{ box.name }}</strong>
        <fieldset v-for="group in GROUPS" :key="group.key" class="sale">
          <legend>{{ group.name }} <small>實拿 {{ incomeOf(sales[index][group.key]) }} 元</small></legend>
          <label v-for="field in FIELDS" :key="field.key" class="field">
            <small>{{ field.name }}</small>
            <span class="money">
              <input type="number" :inputmode="field.key === 'count' ? 'numeric' : 'decimal'" min="0" step="any" placeholder="0" :value="sales[index][group.key][field.key]" @input="update(index, group.key, field.key, $event.target.value)" />
              {{ field.unit }}
            </span>
          </label>
        </fieldset>
      </li>
    </ul>
  </section>
</template>

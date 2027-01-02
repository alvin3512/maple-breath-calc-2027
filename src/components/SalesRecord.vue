<script setup>
import { computed } from 'vue';
import { BOXES, COST_RULES } from '../data/event.js';
import { saleIncome, summarizeSales } from '../lib/sales.js';

// 每一筆是 { id, box, count, total, channel, sold }，box 是 BOXES 的索引
const sales = defineModel({ type: Array, required: true });
const props = defineProps({
  settings: { type: Object, required: true },
  cost: { type: Number, required: true }, // 抽氣息的總花費
  fee: { type: Number, required: true }, // 拍賣手續費（%）
});

const STATES = [
  { name: '販賣中', sold: false },
  { name: '已售出', sold: true },
];

function add() {
  // id 給 v-for 的 key 用，刪掉中間一筆時 Vue 才知道是哪一筆不見了
  const id = Math.max(0, ...sales.value.map((sale) => sale.id)) + 1;
  const last = sales.value.at(-1);
  sales.value = [...sales.value, { id, box: last?.box ?? 0, count: 1, total: '', channel: last?.channel ?? 'auction', sold: false }];
}
function update(id, changes) {
  sales.value = sales.value.map((sale) => (sale.id === id ? { ...sale, ...changes } : sale));
}
function remove(id) {
  sales.value = sales.value.filter((sale) => sale.id !== id);
}
const clean = (value) => (value === '' ? '' : Math.max(0, Number(value) || 0));
const cleanCount = (value) => (value === '' ? '' : Math.floor(clean(value)));

const summary = computed(() => summarizeSales(sales.value, props.cost, props.settings, COST_RULES));
const incomeOf = (sale) => saleIncome(sale, props.settings, COST_RULES);
const needRate = computed(() => !Number(props.settings.mesoPerCash) && sales.value.some((sale) => sale.channel === 'auction'));

const money = (n) => Math.round(n).toLocaleString();
const signed = (n) => (Math.round(n) > 0 ? `+${money(n)}` : money(n).replace('-', '−'));
const tone = (n) => (n < 0 ? 'loss' : 'gain');
</script>

<template>
  <section>
    <h2>目前利潤</h2>
    <dl class="stats two">
      <div><dt>已獲得（已售出 {{ summary.sold.count.toLocaleString() }} 箱）</dt><dd>{{ money(summary.sold.income) }} 元</dd></div>
      <div><dt>未獲得（販賣中 {{ summary.selling.count.toLocaleString() }} 箱）</dt><dd>{{ money(summary.selling.income) }} 元</dd></div>
      <div><dt>目前賺賠</dt><dd :class="tone(summary.profitNow)">{{ signed(summary.profitNow) }} 元</dd></div>
      <div><dt>全部賣掉後賺賠</dt><dd :class="tone(summary.profitAll)">{{ signed(summary.profitAll) }} 元</dd></div>
    </dl>
    <p class="hint">已獲得和未獲得是實拿金額，拍賣已扣 {{ fee }}% 手續費；賺賠再減掉抽氣息的花費 {{ money(cost) }} 元。</p>
    <p v-if="needRate" class="hint loss">請先到「抽前試算」填賣幣價格，拍賣的楓幣才能換算成元。</p>
  </section>

  <section>
    <h2>販賣紀錄</h2>
    <p class="hint">總售價填整筆的金額，不是單價；同一種箱子可以加總成一筆。賣掉後點「已售出」就會重新計算。</p>
    <ul class="cases">
      <li v-for="(sale, index) in sales" :key="sale.id" class="case">
        <div class="sale">
          <label class="field">
            <small>箱子</small>
            <select :value="sale.box" @change="update(sale.id, { box: Number($event.target.value) })">
              <option v-for="(box, i) in BOXES" :key="box.name" :value="i">{{ box.name }}</option>
            </select>
          </label>
          <label class="field">
            <small>箱數</small>
            <input type="number" inputmode="numeric" min="0" placeholder="0" :value="sale.count" @input="update(sale.id, { count: cleanCount($event.target.value) })" />
          </label>
          <label class="field">
            <small>總售價</small>
            <input type="number" inputmode="decimal" min="0" step="any" placeholder="0" :value="sale.total" @input="update(sale.id, { total: clean($event.target.value) })" />
          </label>
          <label class="field">
            <small>賣法</small>
            <select :value="sale.channel" @change="update(sale.id, { channel: $event.target.value })">
              <option value="auction">拍賣（億）</option>
              <option value="cash">現金（元）</option>
            </select>
          </label>
        </div>
        <div class="sale-foot">
          <div class="choices" role="group" :aria-label="`第 ${index + 1} 筆的狀態`">
            <label v-for="state in STATES" :key="state.name">
              <input type="radio" :name="`sale-${sale.id}`" :checked="sale.sold === state.sold" @change="update(sale.id, { sold: state.sold })" /><span>{{ state.name }}</span>
            </label>
          </div>
          <span>實拿 <strong>{{ money(incomeOf(sale)) }}</strong> 元</span>
          <button type="button" class="link" :aria-label="`刪除第 ${index + 1} 筆`" @click="remove(sale.id)">刪除</button>
        </div>
      </li>
    </ul>
    <p class="status"><button type="button" class="button" @click="add">＋ 新增一筆</button></p>
  </section>
</template>

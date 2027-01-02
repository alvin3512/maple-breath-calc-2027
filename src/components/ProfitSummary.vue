<script setup>
// 已獲得、未獲得的利潤總表；summary 是 lib/sales.js 的 summarizeSales 算出來的
defineProps({
  summary: { type: Object, required: true },
  cash: { type: Number, required: true }, // 儲值付的現金
});

const ROWS = [
  { key: 'boxes', name: '箱子' },
  { key: 'breath', name: '還沒換的氣息' },
  { key: 'vip', name: 'VIP 點數' },
  { key: 'total', name: '合計' },
];
const money = (n) => Math.round(n).toLocaleString();
const signed = (n) => (Math.round(n) > 0 ? `+${money(n)}` : money(n).replace('-', '−'));
const tone = (n) => (n < 0 ? 'loss' : 'gain');
</script>

<template>
  <section>
    <h2>目前利潤</h2>
    <dl class="stats two">
      <div><dt>目前賺賠</dt><dd :class="tone(summary.profitNow)">{{ signed(summary.profitNow) }} 元</dd></div>
      <div><dt>全部賣掉後賺賠</dt><dd :class="tone(summary.profitAll)">{{ signed(summary.profitAll) }} 元</dd></div>
    </dl>
    <div class="table-wrap">
      <table>
        <thead><tr><th>項目</th><th>已獲得（元）</th><th>未獲得（元）</th></tr></thead>
        <tbody>
          <tr v-for="row in ROWS" :key="row.key">
            <th>{{ row.name }}</th><td>{{ money(summary.got[row.key]) }}</td><td>{{ money(summary.pending[row.key]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="hint">目前賺賠是已獲得減掉儲值花費 {{ money(cash) }} 元；全部賣掉後再加上未獲得。</p>
  </section>
</template>

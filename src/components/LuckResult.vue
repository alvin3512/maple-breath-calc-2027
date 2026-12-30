<script setup>
import { computed, onUnmounted, ref, watch } from 'vue';
import { LUCK_CASES, SIMULATION, ZODIACS } from '../data/event.js';
import { planExchange } from '../lib/exchange.js';

const props = defineProps({
  draws: { type: Number, required: true },
  boxes: { type: Array, required: true },
  cost: { type: Number, required: true }, // 這些抽數的實際花費
});

const probs = ZODIACS.map((z) => z.chance / 100);
const result = ref(null); // 最近一次跑完的模擬結果
const progress = ref(0);
const running = ref(false);
const failed = ref(false);
const seed = ref(1);

let worker = null;
let timer = null;

function stop() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
}

function start() {
  worker = new Worker(new URL('../lib/simulate.worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') {
      progress.value = data.count;
      return;
    }
    result.value = data;
    running.value = false;
    stop();
  };
  worker.onerror = () => {
    failed.value = true;
    running.value = false;
    stop();
  };
  worker.postMessage({
    probs,
    draws: props.draws,
    boxes: props.boxes.map(({ need, price }) => ({ need, price })),
    samples: SIMULATION.samples,
    timeLimit: SIMULATION.timeLimit,
    seed: seed.value,
    tops: LUCK_CASES.map((item) => item.top),
  });
}

// 抽數或實際售價改變才重新模擬。售價串成文字來比較，只改花費時文字沒變，就不會重跑。
// 等 0.3 秒，避免打字時每按一下就跑一次
watch(
  [() => props.draws, () => props.boxes.map((box) => box.price).join(), seed],
  () => {
    stop();
    failed.value = false;
    progress.value = 0;
    running.value = props.draws > 0;
    if (running.value) timer = setTimeout(start, 300);
    else result.value = null;
  },
  { immediate: true },
);
onUnmounted(stop);

const cases = computed(() =>
  LUCK_CASES.map((item, i) => {
    const { total, counts, amounts } = result.value.cases[i];
    return { ...item, total, counts, amounts, profit: total - props.cost, ...planExchange(counts, props.boxes, amounts) };
  }),
);
const average = computed(() => result.value.totals.reduce((a, b) => a + b, 0) / result.value.totals.length);
const winChance = computed(() => result.value.totals.filter((total) => total > props.cost).length / result.value.totals.length);

const money = (n) => Math.round(n).toLocaleString();
const signed = (n) => (Math.round(n) > 0 ? `+${money(n)}` : money(n).replace('-', '−'));
const boxText = (amounts) =>
  props.boxes
    .map((box, i) => (amounts[i] ? `${box.name} ${amounts[i].toLocaleString()} 個` : ''))
    .filter(Boolean)
    .reverse()
    .join('、') || '沒有換到箱子';
const zodiacText = (counts) =>
  counts
    .map((count, i) => (count ? `${ZODIACS[i].name}×${count.toLocaleString()}` : ''))
    .filter(Boolean)
    .join('、') || '無';
const names = (indexes) => indexes.map((i) => ZODIACS[i].name).join(' ');
</script>

<template>
  <section>
    <div class="section-head">
      <h2>模擬結果</h2>
      <button v-if="draws" type="button" class="button" :disabled="running" @click="seed++">重新模擬</button>
    </div>

    <p class="hint status" role="status">
      <template v-if="failed">模擬沒有成功，請重新整理頁面再試一次。</template>
      <template v-else-if="running">模擬中… {{ progress.toLocaleString() }}／{{ SIMULATION.samples.toLocaleString() }} 次</template>
      <template v-else-if="!result">請先填預計抽取的數量。</template>
      <template v-else>
        已模擬 {{ result.totals.length.toLocaleString() }} 次，每次都用回收最多錢的方式兌換。<template v-if="!result.finished">因為超過 1 分鐘，已減少模擬次數。</template>
      </template>
    </p>

    <div v-if="result" :class="{ stale: running || failed }">
      <dl class="stats">
        <div><dt>平均回收</dt><dd>{{ money(average) }} 元</dd></div>
        <div><dt>平均賺賠</dt><dd :class="average < cost ? 'loss' : 'gain'">{{ signed(average - cost) }} 元</dd></div>
        <div><dt>賺錢機率</dt><dd>{{ (winChance * 100).toFixed(1) }}%</dd></div>
      </dl>

      <ul class="cases">
        <li v-for="item in cases" :key="item.top" class="case">
          <div class="case-head">
            <span><strong>{{ item.name }}</strong> <small>前 {{ item.top * 100 }}%</small></span>
            <span class="profit" :class="item.profit < 0 ? 'loss' : 'gain'">{{ signed(item.profit) }} 元</span>
          </div>
          <p>回收 {{ money(item.total) }} 元：{{ boxText(item.amounts) }}</p>
          <details>
            <summary>抽到的生肖與兌換方式</summary>
            <p>抽到：{{ zodiacText(item.counts) }}</p>
            <p v-for="step in item.plan" :key="`${step.box}:${step.zodiacs}`">
              {{ boxes[step.box].name }} × {{ step.times.toLocaleString() }}：{{ names(step.zodiacs) }}
            </p>
            <p>剩下：{{ zodiacText(item.left) }}</p>
          </details>
        </li>
      </ul>
      <p class="hint">把所有結果依回收金額由多到少排列，「前 10%」就是排在第 10% 的那個人，每 10 人約有 1 人和他一樣好或更好。</p>
    </div>
  </section>
</template>

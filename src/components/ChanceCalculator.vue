<script setup>
import { computed } from 'vue';
import { BOXES, ZODIACS } from '../data/event.js';
import { chanceWithin } from '../lib/expected.js';

const props = defineProps({ draws: { type: Number, required: true } });

const probs = ZODIACS.map((z) => z.chance / 100);
const rows = computed(() =>
  BOXES.map((box) => ({ ...box, chance: chanceWithin(probs, box.need, props.draws) })),
);

function percent(chance) {
  if (chance > 0.9999 && chance < 1) return '>99.99%';
  if (chance > 0 && chance < 0.0001) return '<0.01%';
  return `${(chance * 100).toFixed(2)}%`;
}
</script>

<template>
  <section>
    <h2>抽 {{ draws.toLocaleString() }} 次，至少湊齊一次的機率</h2>
    <ul class="chances">
      <li v-for="row in rows" :key="row.name">
        <div class="chance-line">
          <strong>{{ row.name }}</strong>
          <span>{{ percent(row.chance) }}</span>
        </div>
        <div class="bar"><div :style="{ width: `${row.chance * 100}%` }"></div></div>
        <small>開箱三選一，各 33.33%：{{ row.rewards.join('、') }}</small>
      </li>
    </ul>
  </section>
</template>

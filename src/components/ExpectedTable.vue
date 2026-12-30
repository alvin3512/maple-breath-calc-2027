<script setup>
import { computed } from 'vue';
import { BOXES, ZODIACS } from '../data/event.js';
import { drawsForChance, expectedDraws } from '../lib/expected.js';

const props = defineProps({
  tenCost: { type: Number, required: true }, // 每組十抽的實際花費
});

const probs = ZODIACS.map((z) => z.chance / 100);

// tenCost 一改變，computed 就會自動重算
const rows = computed(() =>
  BOXES.map((box) => {
    const average = expectedDraws(probs, box.need);
    return {
      ...box,
      average,
      cost: Math.round((average * props.tenCost) / 10),
      half: drawsForChance(probs, box.need, 0.5),
      ninety: drawsForChance(probs, box.need, 0.9),
    };
  }),
);
</script>

<template>
  <section>
    <h2>第一次湊齊要抽幾次</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>箱子</th>
            <th>平均抽數</th>
            <th>平均花費</th>
            <th>50% 機率</th>
            <th>90% 機率</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.name">
            <th>
              {{ row.name }} <small>{{ row.need }} 種</small>
            </th>
            <td>{{ row.average.toFixed(1) }}</td>
            <td>{{ row.cost.toLocaleString() }} 元</td>
            <td>{{ row.half.toLocaleString() }} 抽</td>
            <td>{{ row.ninety.toLocaleString() }} 抽</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="hint">
      花費以十抽的實際花費換算。「50% 機率」是指抽到這個次數時，有一半的人已經湊到。
    </p>
  </section>
</template>

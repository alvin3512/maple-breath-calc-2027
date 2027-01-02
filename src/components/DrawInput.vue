<script setup>
// 預計抽幾次
const draws = defineModel({ type: Number, required: true });
defineProps({
  cost: { type: Number, required: true },
  costLabel: { type: String, default: '實際花費' },
  title: { type: String, default: '預計抽取的氣息數量' },
});

const MAX = 100000;
function setDraws(value) {
  draws.value = Math.min(MAX, Math.max(0, Math.floor(Number(value) || 0)));
}
</script>

<template>
  <section>
    <h2>{{ title }}</h2>
    <div class="draws">
      <input
        type="number"
        inputmode="numeric"
        min="0"
        :max="MAX"
        step="10"
        placeholder="0"
        :aria-label="title"
        :value="draws || ''"
        @input="setDraws($event.target.value)"
      />
      <span>個，{{ costLabel }} {{ Math.round(cost).toLocaleString() }} 元</span>
    </div>
  </section>
</template>

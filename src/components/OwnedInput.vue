<script setup>
import { computed } from 'vue';
import { ZODIACS } from '../data/event.js';

// 12 種生肖各有幾個
const owned = defineModel({ type: Array, required: true });
defineProps({ title: { type: String, default: '已經抽到的氣息' } });

const MAX = 9999;
const clean = (value) => Math.min(MAX, Math.max(0, Math.floor(Number(value) || 0)));
function setCount(index, value) {
  owned.value = owned.value.map((old, i) => (i === index ? clean(value) : old));
}
function onInput(index, input) {
  setCount(index, input.value);
  // 超過上限時數值可能沒變，Vue 就不會更新畫面，所以自己把欄位改回正確的數字
  if (input.value !== '' && Number(input.value) !== clean(input.value)) input.value = clean(input.value);
}

const totalOwned = computed(() => owned.value.reduce((a, b) => a + b, 0));
</script>

<template>
  <section>
    <div class="section-head">
      <h2>{{ title }}</h2>
      <button v-if="totalOwned" type="button" class="link" @click="owned = owned.map(() => 0)">全部清除</button>
    </div>
    <p class="hint">按 +／− 或直接輸入數量，目前共 {{ totalOwned.toLocaleString() }} 個。</p>
    <ul class="zodiacs">
      <li v-for="(zodiac, index) in ZODIACS" :key="zodiac.name" class="zodiac" :class="{ has: owned[index] }">
        <strong>{{ zodiac.name }}</strong>
        <div class="stepper">
          <button type="button" :aria-label="`${zodiac.name}減 1`" :disabled="!owned[index]" @click="setCount(index, owned[index] - 1)">−</button>
          <input type="number" inputmode="numeric" min="0" :max="MAX" placeholder="0" :aria-label="`${zodiac.name}的數量`" :value="owned[index] || ''" @input="onInput(index, $event.target)" />
          <button type="button" :aria-label="`${zodiac.name}加 1`" :disabled="owned[index] >= MAX" @click="setCount(index, owned[index] + 1)">+</button>
        </div>
      </li>
    </ul>
    <!-- slot：讓使用這個元件的地方可以在這裡放自己的內容 -->
    <slot />
  </section>
</template>

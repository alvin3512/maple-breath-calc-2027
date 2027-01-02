<script setup>
// 還沒賣的 VIP 點數，空白當作 0
const unsold = defineModel({ type: [Number, String], required: true });
defineProps({ earned: { type: Number, required: true }, value: { type: Number, required: true } });

const clean = (value) => (value === '' ? '' : Math.max(0, Math.floor(Number(value) || 0)));
</script>

<template>
  <section>
    <div class="section-head">
      <h2>還沒賣的 VIP 點數</h2>
      <button v-if="earned" type="button" class="link" @click="unsold = earned">全部都還沒賣</button>
    </div>
    <div class="draws">
      <input type="number" inputmode="numeric" min="0" placeholder="0" aria-label="還沒賣的 VIP 點數" :value="unsold" @input="unsold = clean($event.target.value)" />
      <span>點</span>
    </div>
    <p class="hint">這些抽數共得到 {{ earned.toLocaleString() }} VIP 點數，約值 {{ Math.round(value).toLocaleString() }} 元。沒填的部分當作已經換成楓幣賣掉。</p>
    <p v-if="unsold > earned" class="hint loss">超過這次得到的點數，多的部分不算進利潤。</p>
  </section>
</template>

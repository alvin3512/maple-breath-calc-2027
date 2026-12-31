<script setup>
import { COST_RULES } from '../data/event.js';

const settings = defineModel({ type: Object, required: true });
defineProps({ cost: { type: Object, required: true } });

function set(key, value) {
  settings.value = { ...settings.value, [key]: value };
}
function setNumber(key, value, max) {
  set(key, value === '' ? '' : Math.min(max, Math.max(0, Number(value) || 0)));
}
const money = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });
</script>

<template>
  <section>
    <h2>儲值與 VIP</h2>
    <div class="fields">
      <fieldset>
        <legend>帳號類型</legend>
        <div class="choices">
          <label><input type="radio" name="risk" :checked="!settings.highRisk" @change="set('highRisk', false)" /><span>非高風險</span></label>
          <label><input type="radio" name="risk" :checked="settings.highRisk" @change="set('highRisk', true)" /><span>高風險</span></label>
        </div>
      </fieldset>

      <label v-if="settings.highRisk" class="check">
        <input type="checkbox" :checked="settings.cardReader" @change="set('cardReader', $event.target.checked)" />
        有讀卡機優惠（100 元得 {{ COST_RULES.readerPoints }} 點）
      </label>
      <label v-else class="field">
        <span>GASH 折扣 <small>100 點數要付幾元</small></span>
        <span class="money">
          <input type="number" inputmode="decimal" min="0" max="100" step="0.1" placeholder="100" :value="settings.gashRate" @input="setNumber('gashRate', $event.target.value, 100)" />
          元
        </span>
      </label>

      <fieldset>
        <legend>VIP 等級</legend>
        <div class="choices">
          <label v-for="level in COST_RULES.vipLevels" :key="level.id">
            <input type="radio" name="vip" :checked="settings.vip === level.id" @change="set('vip', level.id)" /><span>{{ level.name }}</span>
          </label>
        </div>
      </fieldset>

      <label class="field">
        <span class="money rate">
          <input type="number" inputmode="decimal" min="0" max="100000" step="any" placeholder="不計算" :value="settings.maplePerTrade" @input="setNumber('maplePerTrade', $event.target.value, 100000)" />
          楓葉點數換 {{ COST_RULES.mesoPerTrade }} 億楓幣
        </span>
        <small>楓幣商城</small>
      </label>
      <label class="field">
        <span class="money rate">
          <input type="number" inputmode="decimal" min="0" max="1000000" step="any" placeholder="不計算" :value="settings.mesoPerCash" @input="setNumber('mesoPerCash', $event.target.value, 1000000)" />
          萬楓幣換 1 元
        </span>
        <small>賣幣價格</small>
      </label>
    </div>

    <p class="cost-line">每組十抽實際花費 <strong>{{ money(cost.net) }} 元</strong></p>
    <p class="hint">
      {{ COST_RULES.points }} 點數要付 {{ money(cost.cash) }} 元<template v-if="cost.maplePoints">，拿回 {{ money(cost.maplePoints) }} 楓葉點數，約值 {{ money(cost.rebate) }} 元</template>。
    </p>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'

const phases = [
  ['on', '导通稳态'], ['fly', '刚关断'], ['off', '关断稳态'], ['fault', '关断后负端搭铁']
]
const phase = ref('on')
const highSense = ref(false)
const on = computed(() => phase.value === 'on')
const fly = computed(() => phase.value === 'fly')
const fault = computed(() => phase.value === 'fault')
const cases = computed(() => [true, false].map(high => {
  const bypass = fault.value && !high
  const feed = on.value || bypass
  const sensed = on.value || (bypass && highSense.value)
  const amps = feed || fly.value ? 12 / (2.4 + (bypass && !highSense.value ? 0 : 0.01)) : 0
  const shunt = highSense.value ? 48 : 268
  const mos = high ? (highSense.value ? 100 : 48) : (highSense.value ? 268 : 216)
  const coil = 109 + (Number(high) + Number(highSense.value)) * 52
  return {
    name: high ? '高侧开关' : '低侧开关', bypass, feed, sensed, shunt, mos, coil,
    current: (amps ? amps.toFixed(2) : '0') + ' A' + (fly.value ? ' ↘' : ''),
    drop: (sensed ? (amps * 10).toFixed(1) : '0') + ' mV'
  }
}))
const note = computed(() => {
  if (fly.value) return '二极管接手续流，线圈电流从关断前的数值逐渐下降。两处母线采样都读不到这股电流。'
  if (fault.value) return highSense.value
    ? '低侧开关被搭铁线旁路。正极分流电阻仍能测到电流，但这个开关已经无法切断它。'
    : '低侧开关和负极分流电阻都被搭铁线旁路。两边读数相同，线圈的通电状态却不同。'
  return on.value ? '供电电流经过线圈和分流电阻。移动采样点，压降大小保持不变。'
    : '线圈能量已经释放完毕。低侧开关断开时，线圈的上端仍接着电源。'
})
</script>

<template>
  <section class="paths" aria-label="比较两种开关的线圈电流和采样压降">
    <div class="options" role="group" aria-label="选择分流电阻位置">
      <span>采样位置</span>
      <button v-for="s in [true,false]" :key="String(s)" type="button"
        :aria-pressed="s === highSense" @click="highSense = s">{{ s ? '高侧' : '低侧' }}</button>
    </div>
    <div class="options" role="group" aria-label="选择工作状态">
      <button v-for="[id,label] in phases" :key="id" type="button"
        :aria-pressed="id === phase" @click="phase = id">{{ label }}</button>
    </div>
    <div class="pair">
      <div v-for="c in cases" :key="c.name" class="diagram">
        <strong>{{ c.name }}</strong>
        <svg viewBox="0 0 268 334" role="img" :aria-label="c.name + '，线圈电流 ' + c.current + '，采样压降 ' + c.drop">
          <text x="126" y="16">+12 V</text>
          <g :class="{ live: c.feed }">
            <path :d="'M116 22h20 M126 ' + (c.coil-87) + 'v29'"/>
          </g>
          <g :class="{ live: on }">
            <path :d="'M126 '+(c.coil+58)+'v23 M126 294v7m-11 0h22m-18 5h14m-10 5h6'"/>
          </g>
          <text x="126" y="329">GND</text>
          <g :transform="'translate(126 '+c.shunt+')'" :class="{ live: c.sensed }">
            <path d="M0 -26v10M0 16v10"/>
            <rect x="-6" y="-16" width="12" height="32"/>
            <text x="-18" y="5" text-anchor="end">10 mΩ</text>
            <text x="19" y="-10">+</text><text x="19" y="19">−</text>
          </g>
          <g :transform="'translate(126 '+c.mos+')'" :class="{ live: on }">
            <path d="M0 -26v12M0 14v12"/>
            <path :d="on ? 'M0 14V-14' : 'M0 14L-17 -10'"/>
            <circle cy="-14" r="3"/><circle cy="14" r="3"/>
            <text x="-26" y="4" text-anchor="end">MOS</text>
          </g>
          <g :transform="'translate(126 '+c.coil+')'">
            <g :class="{ live: c.feed, loop: fly }">
              <path d="M0 -58v30a7 7 0 0 1 0 14a7 7 0 0 1 0 14a7 7 0 0 1 0 14a7 7 0 0 1 0 14v30"/>
              <path v-if="c.feed || fly" d="M-5 -42l5 6 5 -6"/>
              <text x="-18" y="-4" text-anchor="end">线圈</text>
              <text x="-18" y="15" text-anchor="end">2.4 Ω</text>
            </g>
            <g :class="{ loop: fly }">
              <path d="M0 -58H64V-10m-10 0h20m-10 0l-10 20h20l-10 -20m0 20v48H0"/>
              <path v-if="fly" d="M59 -30l5 -6 5 6"/>
              <text x="80" y="-4" text-anchor="start">续流</text>
              <text x="80" y="15" text-anchor="start">二极管</text>
            </g>
            <g v-if="fault" :class="{ live: c.bypass }">
              <path d="M0 58H-99v16m-10 0h20m-17 5h14m-10 5h6"/>
              <path v-if="c.bypass" d="M-53 53l-6 5 6 5"/>
              <text x="-91" y="48">搭铁</text>
            </g>
            <g :class="{ live: c.feed, loop: fly }">
              <circle cy="-58" r="3"/><circle cy="58" r="3"/>
            </g>
          </g>
        </svg>
        <div class="values"><span>线圈电流 <b>{{ c.current }}</b></span><span>采样压降 <b>{{ c.drop }}</b></span></div>
      </div>
    </div>
    <div class="result" aria-live="polite">{{ note }}</div>
  </section>
</template>

<style scoped>
.paths { margin: 24px 0; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px; font-size: 14px; }
.options { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
.options span { margin-right: 6px; color: var(--vp-c-text-2); }
button { padding: 6px 12px; border-radius: 7px; background: var(--vp-c-bg-soft); font: inherit; line-height: 22px; }
button[aria-pressed="true"] { background: var(--vp-c-brand-3); color: white; }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(225px, 100%), 1fr)); gap: 16px; margin: 18px 0; text-align: center; }
.diagram { border-top: 1px solid var(--vp-c-divider); padding-top: 12px; }
svg { margin: 8px auto; width: 100%; max-width: 276px; color: var(--vp-c-text-3); text-anchor: middle; }
path, rect { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
rect { fill: var(--vp-c-bg); }
circle { fill: currentColor; }
.live { color: var(--vp-c-brand-1); }
.loop { color: var(--vp-c-warning-1); }
.live path, .loop path { stroke-width: 3; }
text { fill: var(--vp-c-text-1); font-size: 14px; }
.values { display: flex; justify-content: space-evenly; flex-wrap: wrap; gap: 8px; font-size: 13px; color: var(--vp-c-text-2); }
.values b { display: block; color: var(--vp-c-text-1); font-size: 17px; font-variant-numeric: tabular-nums; }
.result { background: var(--vp-c-brand-soft); padding: 12px 15px; border-radius: 8px; line-height: 1.75; }
</style>

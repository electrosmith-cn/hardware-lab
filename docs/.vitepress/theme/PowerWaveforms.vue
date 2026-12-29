<script setup>
import { computed, ref } from 'vue'

const modes = [
  ['三相逆变', '基波电角度', 0, 360],
  ['移相全桥', '右桥臂滞后角', 0, 180],
  ['DAB', '副边滞后角', -90, 90],
  ['两相交错', '第二路滞后角', 0, 360]
]
const mode = ref(0)
const angles = ref([90, 90, 45, 180])
const selected = computed(() => modes[mode.value])
const angle = computed(() => angles.value[mode.value])
const phases = ['A', 'B', 'C']
const duty = (t, i) => 0.5 + 0.4 * Math.sin(2 * Math.PI * (t - i / 3))
const duties = computed(() => phases.map((_, i) => duty(angle.value / 360, i)))
const mod = t => t - Math.floor(t)
const square = t => mod(t) < 0.5 ? 1 : -1
const triangle = t => 1 - 4 * Math.abs(mod(t) - 0.5)

// 横坐标归一化到一个周期，阶跃波形在每个开关时刻精确换向。
function path(fn, edges) {
  const points = []
  const point = (t, y) => points.push((1000*t).toFixed(2) + ',' + (30-23*y).toFixed(2))
  if (edges) {
    const cuts = [...new Set([0, ...edges, 1])].sort((a,b) => a-b)
    cuts.slice(1).forEach((t, i) => {
      const level = fn((cuts[i]+t)/2)
      point(cuts[i], level)
      point(t, level)
    })
  } else {
    for (let i = 0; i <= 360; i++) point(i/360, fn(i/360))
  }
  return points.join(' ')
}
const sines = phases.map((_, i) => path(t => 2*duty(t,i)-1))
const graph = computed(() => {
  const f = angle.value/360
  const rows = []
  const row = (name, scale, fn, edges) => rows.push({name, scale, points:path(fn,edges)})
  let result, note
  if (mode.value === 0) {
    const d = duties.value
    const high = (i,t) => Math.abs(t-0.5) < d[i]/2 ? 1 : 0
    const edges = d.map(v => [(1-v)/2,(1+v)/2])
    phases.forEach((p,i) => row(p+' 桥臂', '0 / 24 V', t => 2*high(i,t)-1, edges[i]))
    row('A − B', '±24 / 0 V', t => high(0,t)-high(1,t), edges.flat())
    result = '本周期 A、B 间平均电压为 '+(24*(d[0]-d[1])).toFixed(2)+' V'
    note = '三路采用同一载波。上图为一周基波，下图放大所选角度处的一个开关周期。'
  } else if (mode.value === 3) {
    row('电感 1', '纹波', t => triangle(t)/2)
    row('电感 2', '纹波', t => triangle(t-f)/2)
    row('两路之和', '纹波', t => (triangle(t)+triangle(t-f))/2)
    result = '合成纹波峰峰值为单路的 '+(200*Math.abs(1-2*f)).toFixed(1)+'%'
    note = '两路 Buck 都以 50% 占空比连续导电，电感相同。三行同尺度，已减去直流分量。'
  } else {
    const dab = mode.value === 2
    const edges = [0.5, mod(f), mod(f+0.5)]
    row(dab?'原边桥':'左桥臂', dab?'±24 V':'0 / 24 V', square, edges)
    row(dab?'副边折算':'右桥臂', dab?'±24 V':'0 / 24 V', t => square(t-f), edges)
    row(dab?'电感电压':'原边电压', dab?'±48 / 0 V':'±24 / 0 V', t => (square(t)-square(t-f))/2, edges)
    if (dab) {
      result = f === 0 ? '平均传输功率为零' : (f>0?'原边 → 副边':'副边 → 原边')+'，传输功率大小为峰值的 '+(800*Math.abs(f)*(1-2*Math.abs(f))).toFixed(1)+'%'
      note = '两桥方波折算后等幅，采用单移相控制。第三行为串联电感两端电压，峰值功率对应 ±90°。'
    } else {
      result = '原边非零电压占比 '+(200*f).toFixed(1)+'%，每周期共 '+(20*f).toFixed(2)+' μs'
      note = '母线 24 V，开关频率 100 kHz。两个桥臂各以 50% 占空比切换，忽略死区和换流过程。'
    }
  }
  return { rows, result, note }
})
</script>

<template>
  <section class="waves" aria-label="理想开关波形对照">
    <div class="choices" role="group" aria-label="选择拓扑">
      <button type="button" v-for="(m,i) in modes" :key="m[0]" :aria-pressed="mode===i"
        @click="mode=i">{{m[0]}}</button>
    </div>
    <label>
      <span>{{selected[1]}} <strong>{{angle}}°</strong></span>
      <input type="range" :min="selected[2]" :max="selected[3]" v-model.number="angles[mode]" :aria-label="selected[1]">
    </label>
    <div v-if="mode===0" class="fundamental">
      <div class="legend">
        <span v-for="(d,i) in duties" :key="i" :class="'ch'+i">{{phases[i]}} {{(100*d).toFixed(1)}}%</span>
      </div>
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none" role="img" aria-label="三相上管占空比随基波电角度变化">
        <polyline v-for="(s,i) in sines" :key="i" :points="s" :class="'ch'+i" :stroke-dasharray="['none','7 3','2 3'][i]" />
        <line :x1="angle/360*1000" :x2="angle/360*1000" y1="0" y2="60" />
      </svg>
      <div class="ticks"><span v-for="n in [0,90,180,270,360]" :key="n">{{n}}°</span></div>
    </div>
    <div v-for="(r,i) in graph.rows" :key="r.name" class="trace">
      <div>{{r.name}}<small>{{r.scale}}</small></div>
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none" role="img" :aria-label="r.name+' '+r.scale">
        <polyline :points="r.points" :class="'ch'+i" />
      </svg>
    </div>
    <div class="ticks period"><span v-for="t in ['0','¼ T','½ T','¾ T','T']" :key="t">{{t}}</span></div>
    <div class="result" aria-live="polite">{{ graph.result }}</div>
    <div class="note">{{graph.note}}</div>
  </section>
</template>

<style scoped>
.waves{--pad:78px;margin:24px 0;padding:18px;border:1px solid var(--vp-c-divider);border-radius:14px;font-size:14px;line-height:1.6;font-variant-numeric:tabular-nums}
.choices{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
button{font:inherit;color:var(--vp-c-text-2);background:var(--vp-c-bg-soft);border-radius:7px;padding:8px 0}
button[aria-pressed=true]{color:white;background:var(--vp-c-brand-3);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--vp-c-brand-1);outline-offset:2px}
label{margin:15px 0;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
input{flex:1;min-width:110px;accent-color:var(--vp-c-brand-1);cursor:pointer;height:24px;appearance:auto}
label span{min-width:146px}
label strong,.result{color:var(--vp-c-brand-1)}
.trace{display:grid;grid-template-columns:var(--pad) minmax(0,1fr);align-items:center}
small,.note,.ticks{display:block;font-size:12px;color:var(--vp-c-text-2)}
svg{display:block;width:100%;height:58px;overflow:visible;background:linear-gradient(var(--vp-c-divider),var(--vp-c-divider)) 0 50%/100% 1px no-repeat,linear-gradient(90deg,var(--vp-c-divider) 1px,transparent 1px) 0 0/25% 100%;border-right:1px solid var(--vp-c-divider)}
polyline,line{fill:none;stroke:currentColor;stroke-width:2;vector-effect:non-scaling-stroke;stroke-linejoin:round}
line{stroke-width:1.4}
.ch0{color:var(--vp-c-brand-1)}
.ch1{color:#bf5605}
.ch2{color:#5561c4}
.ch3{color:var(--vp-c-text-1)}
:global(.dark) .ch1{color:#ffac69}
:global(.dark) .ch2{color:#afb8ff}
.ticks,.legend{display:flex;justify-content:space-between}
.period{margin-left:var(--pad)}
.fundamental{margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid var(--vp-c-divider)}
.fundamental svg{height:90px;margin-top:5px}
.result{margin:14px 0 7px;font-weight:600}
@media(max-width:550px){.waves{padding:12px;--pad:68px;font-size:13px}.choices{grid-template-columns:repeat(2,1fr)}button{min-height:44px}label{display:grid;gap:3px}input{width:100%}}
</style>

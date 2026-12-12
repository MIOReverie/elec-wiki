<script setup lang="ts">
import { computed, ref } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { liveSource } from './source-svg'
import { solvePort, sourceNumber as f, type LoadCondition, type SourceParameters } from './source-model'

const parameters = ref<SourceParameters>({ e:12, r0:4, rl:8 })
const condition = ref<LoadCondition>('loaded')
const mode = ref<'voltage' | 'current'>('voltage')
const changed = ref<keyof SourceParameters | 'condition' | null>(null)
const cases = [
  { id:'loaded', label:'接入电阻负载' }, { id:'open', label:'理想开路' }, { id:'short', label:'理想短路' }
] as const
const controls = [
  { key:'e', label:'E', min:2, max:18, step:.5, unit:'V' },
  { key:'r0', label:'R₀', min:1, max:10, step:.5, unit:'Ω' },
  { key:'rl', label:'Rₗ', min:.5, max:30, step:.5, unit:'Ω' }
] as const

const d = computed(() => solvePort(parameters.value, condition.value))
const circuits = computed(() => ({
  voltage: liveSource('voltage',parameters.value,condition.value,d.value),
  current: liveSource('current',parameters.value,condition.value,d.value)
}))
const px = computed(() => 42 + 230 * d.value.i / d.value.is)
const py = computed(() => 131 - 93 * d.value.u / parameters.value.e)
const extension = computed(() => 1 / Math.max(d.value.i / d.value.is, d.value.u / parameters.value.e))
const losses = computed(() => Math.max(d.value.seriesLoss, d.value.shuntLoss, .001))
const lossMessage = computed(() => Math.abs(d.value.seriesLoss-d.value.shuntLoss) < 1e-9 ? '此处两内阻损耗相同' : '此处两内阻损耗不同')

function selectCondition(c: LoadCondition) {
  condition.value = c
  changed.value = 'condition'
}
function update(key: keyof SourceParameters,event: Event) {
  parameters.value = { ...parameters.value, [key]:(event.target as HTMLInputElement).valueAsNumber }
  if (key === 'rl') condition.value = 'loaded'
  changed.value = key
}
</script>

<template>
  <FigBox title="电源互换 · 同一个端口，两个内部模型" kind="参数实验" :inspect="false"
    note="切换模型时 A、B、负载及外特性上的工作点保持原位。宽实线与细虚线是重合的两条外特性。从原点出发的灰线代表负载，交点是实际读数。粒子速度按各支路电流调整，热损耗对比使用同一功率标尺。">
    <div class="st-lab">
      <div class="st-buttons" role="group" aria-label="负载工况">
        <button v-for="item in cases" :key="item.id" type="button" :aria-pressed="condition === item.id" @click="selectCondition(item.id)">{{ item.label }}</button>
        <button type="button" :aria-pressed="condition === 'loaded' && parameters.rl === parameters.r0" @click="parameters.rl = parameters.r0; selectCondition('loaded')">负载匹配</button>
      </div>
      <div class="st-controls">
        <label v-for="control in controls" :key="control.key" :class="{ 'st-mark': changed === control.key }">
          <span>{{ control.label }}</span><b>{{ parameters[control.key] }} {{ control.unit }}</b>
          <input type="range" :aria-label="control.label" :min="control.min" :max="control.max" :step="control.step"
            :value="parameters[control.key]" @input="update(control.key,$event)">
        </label>
      </div>
      <div class="st-buttons" role="group" aria-label="电源等效模型">
        <button type="button" :aria-pressed="mode === 'voltage'" @click="mode = 'voltage'">戴维南 · 电压源串联</button>
        <button type="button" :aria-pressed="mode === 'current'" @click="mode = 'current'">诺顿 · 电流源并联</button>
      </div>

      <div class="st-panels">
        <div class="st-panel"><strong>固定端口 A、B</strong>
          <div class="st-stage">
            <div v-for="(art,key) in circuits" :key="key" :class="{ 'st-active': mode === key }"
              :aria-hidden="mode !== key" v-html="art"></div>
          </div>
        </div>
        <div class="st-panel">
          <strong>外特性与负载线</strong>
          <svg viewBox="0 0 315 165" role="img" :aria-label="'两条重合外特性，工作点为 ' + f(d.i) + ' 安、' + f(d.u) + ' 伏'">
            <path d="M42 21V131H281" class="st-axis" />
            <path d="M42 38L272 131" class="st-curve-thevenin" />
            <path d="M42 38L272 131" class="st-curve-norton" />
            <path :d="'M42 ' + py + 'H' + px + 'V131'" class="st-guide" />
            <path :d="'M42 131L' + (42 + (px-42)*extension) + ' ' + (131 + (py-131)*extension)" stroke="var(--vp-c-text-2)" stroke-width="1.6" fill="none" />
            <circle :cx="px" :cy="py" r="5" class="st-point" />
            <text x="34" y="42" text-anchor="end">{{ f(parameters.e) }}</text>
            <text x="35" y="145" text-anchor="end">0</text>
            <text x="272" y="149" text-anchor="end">{{ f(d.is) }} A</text>
            <text x="7" y="20">U / V</text><text x="293" y="131">I</text>
          </svg>
          <div class="st-legend"><span>电压源外特性</span><span>电流源外特性</span></div>
        </div>
      </div>

      <div class="st-panel">
        <strong>按同一标尺比较内阻发热</strong>
        <div class="st-loss-line" :class="{ 'st-selected': mode === 'voltage' }">
          <span>串联内阻</span><span class="st-loss-track"><span :style="{width:100*d.seriesLoss/losses+'%'}"></span></span><b>{{ f(d.seriesLoss) }} W</b>
        </div>
        <div class="st-loss-line" :class="{ 'st-selected': mode === 'current' }">
          <span>并联内阻</span><span class="st-loss-track"><span :style="{width:100*d.shuntLoss/losses+'%'}"></span></span><b>{{ f(d.shuntLoss) }} W</b>
        </div>
        <div class="st-formulas">
          <div :class="{ 'st-mark': changed === 'e' || changed === 'r0' }">Iₛ = E/R₀ = {{ parameters.e }}/{{ parameters.r0 }} = <b>{{ f(d.is) }} A</b></div>
          <div :class="{ 'st-mark': changed !== null }">U = E − R₀I = R₀(Iₛ − I) = <b>{{ f(d.u) }} V</b>，I = <b>{{ f(d.i) }} A</b>，Pₗ = {{ f(d.loadPower) }} W</div>
          <div>串联 R₀：I²R₀ = ({{ f(d.seriesCurrent) }})² × {{ parameters.r0 }} = {{ f(d.seriesLoss) }} W</div>
          <div>并联 R₀：U²/R₀ = ({{ f(d.u) }})² / {{ parameters.r0 }} = {{ f(d.shuntLoss) }} W</div>
          <div>源发出功率 EI = {{ f(d.voltageSourcePower) }} W，UIₛ = {{ f(d.currentSourcePower) }} W</div>
          <p role="status">{{ lossMessage }}。{{ mode === 'voltage' ? '串联内阻电流等于端口电流。' : '并联内阻承受端口电压，源电流分到负载和内部电阻两边。' }}</p>
        </div>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.st-lab { --st-voltage:hsl(9 65% 44%); --st-current:hsl(158 74% 28%); display:grid; gap:10px; font-size:13px; }
.dark .st-lab { --st-voltage:hsl(9 92% 73%); --st-current:hsl(154 82% 65%); }
.st-buttons { display:flex; flex-wrap:wrap; gap:6px; }
.st-buttons button { border:1px solid var(--vp-c-divider); border-radius:7px; background:var(--vp-c-bg); padding:5px 9px; min-height:36px; }
.st-buttons button[aria-pressed="true"] { border-color:var(--vp-c-brand-1); color:var(--vp-c-brand-1); }
.st-controls { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; }
.st-controls label { padding:5px 8px; border-radius:7px; background:var(--vp-c-bg); }
.st-controls b { float:right; }
.st-controls input { width:100%; min-height:24px; accent-color:var(--vp-c-brand-1); }
.st-panels { display:grid; grid-template-columns:minmax(0,1.4fr) minmax(0,1fr); gap:8px; }
.st-panel { min-width:0; padding:10px; border:1px solid var(--vp-c-divider); border-radius:var(--wiki-radius); background:var(--vp-c-bg); }
.st-panel svg { margin-top:5px; }
.st-stage { display:grid; }
.st-stage > div { grid-area:1/1; opacity:0; visibility:hidden; transition:opacity 160ms ease, visibility 160ms; }
.st-stage > .st-active { opacity:1; visibility:visible; }
.st-stage > :not(.st-active) :deep(.st-flow) { animation-play-state:paused; }
.st-axis { fill:none; stroke:var(--vp-c-text-2); }
.st-curve-thevenin { fill:none; stroke:var(--st-voltage); stroke-width:5; }
.st-curve-norton { fill:none; stroke:var(--st-current); stroke-width:2.5; stroke-dasharray:6 4; }
.st-guide { fill:none; stroke:var(--vp-c-text-2); stroke-dasharray:4 3; }
.st-point { fill:var(--vp-c-brand-1); stroke:var(--vp-c-bg); stroke-width:1.5; }
.st-panel svg text { fill:var(--vp-c-text-1); font-size:12px; }
.st-legend { display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 9px; font-size:11px; }
.st-legend span:first-child { color:var(--st-voltage); }
.st-legend span:last-child { color:var(--st-current); }
.st-loss-line { display:grid; grid-template-columns:auto minmax(22px,1fr) minmax(54px,auto); gap:8px; align-items:center; margin:5px 0; padding:4px; border-radius:5px; }
.st-loss-line b { text-align:right; }
.st-loss-line.st-selected { background:var(--vp-c-bg-soft); }
.st-loss-track { height:9px; background:var(--vp-c-bg-soft); overflow:hidden; border-radius:5px; }
.st-loss-track span { display:block; background:var(--st-voltage); height:100%; }
.st-loss-line + .st-loss-line .st-loss-track span { background:var(--st-current); }
.st-formulas { margin-top:8px; }
.st-formulas div { margin:3px 0; overflow-wrap:anywhere; }
.st-formulas p { margin:6px 0 0; background:var(--vp-c-bg-soft); padding:5px 8px; }
.st-lab .st-mark { background:var(--vp-c-warning-soft); border-radius:5px; }
.st-lab :deep(.st-flow) { fill:none; stroke-width:3; stroke-dasharray:1 9; animation:st-flow var(--st-time) linear infinite; }
@keyframes st-flow { to { stroke-dashoffset:-20; } }
@media (max-width:620px) { .st-panels { grid-template-columns:minmax(0,1fr); } }
@media (prefers-reduced-motion:reduce) { .st-stage > div { transition:none; } .st-lab :deep(.st-flow) { animation:none; } }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { cutTerms, loopTerms, meshLoops, meshPresets, selectableNodes, signed, showNumber, solveMesh, type MeshInputs, type NodeName } from './kirchhoff-model'
import { drawKirchhoff } from './kirchhoff-svg'

const inputs = ref<MeshInputs>({ ...meshPresets[0] })
const active = ref<number | null>(0)
const view = ref<'cut' | 'loop'>('cut')
const selection = ref<NodeName[]>(['A', 'C'])
const outside = ref(false)
const loop = ref(0)
const reverse = ref(false)
const changed = ref<keyof MeshInputs | null>(null)
const knobs = [
  { key: 'ea', label: 'Eₐ', unit: 'V', min: -18, max: 18, step: .5 },
  { key: 'eb', label: 'Eᵦ', unit: 'V', min: -18, max: 18, step: .5 },
  { key: 'r1', label: 'R₁', unit: 'Ω', min: 1, max: 15, step: .5 },
  { key: 'r2', label: 'R₂', unit: 'Ω', min: 1, max: 15, step: .5 },
  { key: 'r3', label: 'R₃', unit: 'Ω', min: 1, max: 15, step: .5 }
] as const

const solution = computed(() => solveMesh(inputs.value))
const inside = computed<NodeName[]>(() => outside.value
  ? (['GND', ...selectableNodes] as NodeName[]).filter(n => !selection.value.includes(n))
  : selection.value)
const route = computed(() => reverse.value ? meshLoops[loop.value].nodes.slice().reverse() : meshLoops[loop.value].nodes)
const cut = computed(() => cutTerms(solution.value, inside.value))
const walk = computed(() => loopTerms(solution.value, route.value))
const cutSum = computed(() => cut.value.reduce((sum, term) => sum + term.contribution, 0))
const cutScale = computed(() => Math.max(1, ...cut.value.map(term => Math.abs(term.contribution))))
const currentWidth = (i: number) => 66 * Math.abs(i) / cutScale.value
const walkSum = computed(() => walk.value.reduce((sum, term) => sum + term.delta, 0))
const draw = computed(() => drawKirchhoff(inputs.value, solution.value, selection.value, outside.value, view.value === 'cut' ? cut.value : walk.value, view.value))
const horizontal = (i: number, length: number) => 39 + 246 * i / (length - 1)
const vertical = (v: number) => 88 - v * 2.85
const stair = computed(() => {
  const nodes = route.value
  let path = 'M39 ' + vertical(solution.value.v[nodes[0]])
  for (let i = 1; i < nodes.length; i++) path += ' H' + horizontal(i, nodes.length) + ' V' + vertical(solution.value.v[nodes[i]])
  return path
})

function usePreset(i: number) {
  inputs.value = { ...meshPresets[i] }
  changed.value = null
  active.value = i
}
function update(key: keyof MeshInputs, event: Event) {
  inputs.value = { ...inputs.value, [key]: (event.target as HTMLInputElement).valueAsNumber }
  changed.value = key
  active.value = null
}
function toggleNode(n: NodeName) {
  if (selection.value.includes(n)) {
    if (selection.value.length > 1) selection.value = selection.value.filter(node => node !== n)
  } else {
    selection.value = [...selection.value, n]
  }
}
</script>

<template>
  <FigBox title="双网孔实验 · 圈一块电路，绕一条回路" kind="参数实验" :inspect="false"
    note="运动的点沿实际电流前进。图上读数以高亮箭头为正，负号表示反向。琥珀箭头指向所选封闭面的内部，作为流入取正的方向；紫色箭头表示绕行，和实际电流无关。切回 KCL 时可以组合三个上方结点，取外侧则切换到含 GND 的互补封闭面。">
    <div class="kk-lab">
      <div class="kk-buttons" role="group" aria-label="预设工况">
        <button v-for="(preset, i) in meshPresets" :key="preset.label" type="button" :aria-pressed="active === i" @click="usePreset(i)">{{ preset.label }}</button>
      </div>
      <div class="kk-controls">
        <label v-for="knob in knobs" :key="knob.key" :class="{ 'kk-mark': changed === knob.key }">
          <span>{{ knob.label }}</span> <b>{{ inputs[knob.key] }} {{ knob.unit }}</b>
          <input type="range" :aria-label="knob.label" :min="knob.min" :max="knob.max" :step="knob.step" :value="inputs[knob.key]" @input="update(knob.key, $event)">
        </label>
      </div>
      <div class="kk-buttons" role="group" aria-label="守恒定律">
        <button type="button" :aria-pressed="view === 'cut'" @click="view = 'cut'">KCL 封闭面</button>
        <button type="button" :aria-pressed="view === 'loop'" @click="view = 'loop'">KVL 回路</button>
      </div>
      <div v-if="view === 'cut'" class="kk-buttons" role="group" aria-label="选择虚线内包含的结点">
        <button v-for="n in selectableNodes" :key="n" type="button" :aria-pressed="selection.includes(n)" :disabled="selection.length === 1 && selection.includes(n)" @click="toggleNode(n)">{{ n }}</button>
        <button type="button" :aria-pressed="outside" @click="outside = !outside">取外侧（含 GND）</button>
      </div>
      <div v-else class="kk-buttons" role="group" aria-label="选择绕行路径">
        <button v-for="(item, i) in meshLoops" :key="item.label" type="button" :aria-pressed="i === loop" @click="loop = i">{{ item.label }}</button>
        <button type="button" :aria-pressed="reverse" @click="reverse = !reverse">反向绕行</button>
      </div>

      <div class="kk-views">
        <div class="kk-panel"><strong>双网孔电路 · {{ view === 'cut' ? '跨界支路' : '所选回路' }}</strong><div v-html="draw"></div></div>
        <div v-if="view === 'cut'" class="kk-panel">
          <strong>实际穿界电流 / A</strong>
          <p>所取区域 {{ inside.join('、') }}</p>
          <svg :viewBox="'0 0 310 ' + (40 + 27 * cut.length)" role="img" aria-label="跨界电流，右侧流入，左侧流出">
            <text x="52" y="16">流出</text><text x="141" y="16" text-anchor="middle">0</text><text x="195" y="16">流入</text>
            <path :d="'M141 23V' + (33 + 27 * cut.length)" class="kk-axis" />
            <g v-for="(t,i) in cut" :key="t.id" :transform="'translate(0 ' + (28 + 27 * i) + ')'">
              <title>{{ t.label }}，支路参考 {{ t.a }} → {{ t.b }}，实际带符号跨界电流 {{ signed(t.contribution,4) }} A</title>
              <text x="9" y="14">{{ t.label }}</text>
              <rect :x="t.contribution < 0 ? 141 - currentWidth(t.contribution) : 141" y="2"
                :width="currentWidth(t.contribution)" height="16" rx="3" :class="t.contribution < 0 ? 'kk-out' : 'kk-in'" />
              <text x="304" y="14" text-anchor="end">{{ signed(t.contribution,4) }} A</text>
            </g>
          </svg>
        </div>
        <div v-else class="kk-panel">
          <strong>沿途电位阶梯 / V</strong>
          <svg viewBox="0 0 320 185" role="img" :aria-label="'沿 ' + route.join(' 到 ') + ' 的逐点电位'">
            <path d="M39 25V151 M39 88H285" class="kk-axis" />
            <text x="12" y="92">0</text>
            <path :d="stair" class="kk-stair" />
            <g v-for="(n,i) in route" :key="i">
              <circle :cx="horizontal(i,route.length)" :cy="vertical(solution.v[n])" r="3.5" class="kk-value" />
              <text :x="horizontal(i,route.length)" :y="vertical(solution.v[n]) + (i && solution.v[n] < solution.v[route[i-1]] ? 15 : -9)" text-anchor="middle">{{ showNumber(solution.v[n],2) }}</text>
              <text :x="horizontal(i,route.length)" y="171" text-anchor="middle">{{ n }}</text>
            </g>
          </svg>
        </div>
      </div>

      <div class="kk-panel kk-results">
        <div :class="{ 'kk-mark': changed !== null }">V<sub>C</sub> = (Eₐ/R₁ + Eᵦ/R₂) / (1/R₁ + 1/R₂ + 1/R₃) = <b>{{ showNumber(solution.v.C) }} V</b></div>
        <div v-if="view === 'cut'" class="kk-sum" aria-live="polite">ΣI（流入为正） = {{ cut.map(t => '(' + signed(t.contribution,4) + ')').join(' + ') }} = <b>{{ showNumber(cutSum) }} A</b></div>
        <template v-else>
          <div class="kk-route">{{ route.join(' → ') }}</div>
          <ul class="kk-terms kk-segments"><li v-for="(t,i) in walk" :key="i"><span>{{ t.from }} → {{ t.to }}</span><b>{{ signed(t.delta) }} V</b></li></ul>
          <div class="kk-sum" aria-live="polite">ΣU（沿途升降） = {{ walk.map(t => '(' + signed(t.delta) + ')').join(' + ') }} = <b>{{ showNumber(walkSum) }} V</b></div>
        </template>
        <div v-if="view === 'cut'" class="kk-balance">
          <span v-for="sign in [1,-1]" :key="sign">{{ sign === 1 ? '流入' : '流出' }}合计
            <b>{{ showNumber(cut.reduce((total,t) => total + Math.max(0,sign * t.contribution),0),4) }} A</b>
          </span>
        </div>
        <small>各项显示舍入值，守恒和由未舍入值计算。</small>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.kk-lab { --kk-cut: hsl(32 86% 34%); --kk-loop: hsl(273 58% 43%); display:grid; gap:10px; font-size:13px; }
.dark .kk-lab { --kk-cut: hsl(39 96% 68%); --kk-loop: hsl(272 86% 76%); }
.kk-buttons { display:flex; flex-wrap:wrap; gap:6px; }
.kk-buttons button { border:1px solid var(--vp-c-divider); border-radius:7px; background:var(--vp-c-bg); padding:5px 9px; min-height:36px; }
.kk-buttons button[aria-pressed="true"] { border-color:var(--vp-c-brand-1); color:var(--vp-c-brand-1); }
.kk-buttons button:disabled { cursor:default; }
.kk-controls { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
.kk-controls label { min-width:0; padding:5px 8px; border-radius:7px; background:var(--vp-c-bg); }
.kk-controls b { float:right; }
.kk-controls input { width:100%; min-height:24px; accent-color:var(--vp-c-brand-1); }
.kk-views { display:grid; grid-template-columns:minmax(0,1.33fr) minmax(0,1fr); gap:8px; }
.kk-panel { min-width:0; padding:10px; border:1px solid var(--vp-c-divider); border-radius:var(--wiki-radius); background:var(--vp-c-bg); }
.kk-panel p { margin:5px 0; }
.kk-panel svg { margin-top:6px; }
.kk-panel svg text { font-size:12px; fill:var(--vp-c-text-1); }
.kk-axis { fill:none; stroke:var(--vp-c-text-3); stroke-dasharray:3 4; }
.kk-stair { fill:none; stroke:var(--kk-loop); stroke-width:2.5; }
.kk-value { fill:var(--kk-loop); }
.kk-out { fill:var(--kk-cut); }
.kk-in { fill:var(--vp-c-brand-1); }
.kk-panel .kk-terms { list-style:none; margin:5px 0; padding:0; }
.kk-panel .kk-terms li { display:flex; justify-content:space-between; gap:8px; }
.kk-panel .kk-segments { display:grid; grid-template-columns:repeat(auto-fit,minmax(115px,1fr)); gap:5px 12px; }
.kk-panel .kk-segments li { margin:0; }
.kk-balance { display:flex; flex-wrap:wrap; gap:4px 18px; }
.kk-results > div { margin:4px 0; overflow-wrap:anywhere; }
.kk-lab .kk-mark { background:var(--vp-c-warning-soft); border-radius:4px; }
.kk-lab :deep(.kk-surface) { fill:var(--vp-c-warning-soft); stroke:var(--kk-cut); stroke-dasharray:5 4; }
.kk-lab :deep(.kk-flow) { fill:none; stroke-width:3; stroke-dasharray:1 9; animation:kk-flow var(--kk-time) linear infinite var(--kk-dir); }
@keyframes kk-flow { to { stroke-dashoffset:-20; } }

.kk-lab { container-type:inline-size; }
@container (max-width:740px) { .kk-views { grid-template-columns:minmax(0,1fr); } }
@media (max-width:400px) { .kk-controls { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (prefers-reduced-motion:reduce) { .kk-lab :deep(.kk-flow) { animation:none; } }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { drawNodalCircuit } from './nodal-drawings'
import { formatNodal as fmt, nodalPresets, solveNodal, type NodalParameters } from './nodal-model'

const selectedPreset = ref<number | null>(0)
const mode = ref<'ordinary' | 'floating'>('ordinary')
const values = ref<NodalParameters>({ ...nodalPresets[0] })
const changed = ref<keyof NodalParameters | 'preset' | null>(null)

const controls = [
  { key: 'r1', label: 'R₁', unit: 'kΩ', min: 0.5, max: 10, step: .5 },
  { key: 'r2', label: 'R₂', unit: 'kΩ', min: 0.5, max: 10, step: .5 },
  { key: 'r12', label: 'R₁₂', unit: 'kΩ', min: 0.5, max: 15, step: .5 },
  { key: 'injection', label: 'Iₛ', unit: 'mA', min: -8, max: 8, step: .5 },
  { key: 'groundSource', label: 'E₀', unit: 'V', min: -12, max: 12, step: .5 },
  { key: 'bridgeSource', label: 'E₁₂', unit: 'V', min: -10, max: 10, step: .5 }
] as const

const reasons: Record<keyof NodalParameters | 'preset', string> = {
  r1: 'R₁ 改变 g₁，只落在 G₁₁。其他结点电压与支路电流会跟着重算。',
  r2: 'R₂ 改变 g₂，既改 G₂₂ 的自导，也改第 2 行右端的 g₂E₀。',
  r12: 'R₁₂ 改变 g₁₂，两项自导加上它，两项互导减去它。',
  injection: 'Iₛ 只直接改变第 1 行的注入量。电导矩阵保持原值。',
  groundSource: 'E₀ 只直接改变第 2 行右端的 g₂E₀。标出该项和已知点 P。',
  bridgeSource: 'E₁₂ 改变约束 V₁ − V₂ 的右端，不改电导或电压源的关联符号。',
  preset: '按当前工况更新矩阵。悬浮源模式中的 ±1 表示电源电流在两条 KCL 中的方向。'
}

function choosePreset(index: number) {
  const preset = nodalPresets[index]
  values.value = { ...preset }
  mode.value = preset.mode
  selectedPreset.value = index
  changed.value = 'preset'
}
function toggleMode() {
  mode.value = mode.value === 'ordinary' ? 'floating' : 'ordinary'
  selectedPreset.value = null
  changed.value = 'preset'
}
function setParameter(key: keyof NodalParameters, event: Event) {
  values.value = { ...values.value, [key]: (event.target as HTMLInputElement).valueAsNumber }
  changed.value = key
  selectedPreset.value = null
}
const solution = computed(() => solveNodal(values.value, mode.value))
const circuit = computed(() => drawNodalCircuit(values.value, solution.value))
const matrixSymbols = [
  ['g₁ + g₁₂', '−g₁₂', '+1'],
  ['−g₁₂', 'g₂ + g₁₂', '−1'],
  ['+1', '−1', '0']
]
const variables = computed(() => solution.value.floating ? ['V₁', 'V₂', 'Iᵥ'] : ['V₁', 'V₂'])
const rhsLabels = ['Iₛ', 'g₂E₀', 'E₁₂']
const rowLabels = ['N₁ KCL', 'N₂ KCL', '电压约束']

function coefficientChanged(row: number, column: number) {
  if (changed.value === 'preset') return solution.value.floating && (row === 2 || column === 2)
  if (row > 1 || column > 1) return false
  switch (changed.value) {
    case 'r1': return row === 0 && column === 0
    case 'r2': return row === 1 && column === 1
    case 'r12': return true
    default: return false
  }
}

function rhsChanged(row: number) {
  return (row === 0 && changed.value === 'injection') ||
    (row === 1 && (changed.value === 'r2' || changed.value === 'groundSource')) ||
    (row === 2 && (changed.value === 'bridgeSource' || changed.value === 'preset'))
}

const branches = computed(() => {
  const d = solution.value
  const series = [
    { name: 'Iₛ', direction: 'N₀ → N₁', current: values.value.injection, color: 'teal' },
    { name: 'I₁', direction: 'N₁ → N₀', current: d.i1, color: 'teal' },
    { name: 'I₁₂', direction: 'N₁ → N₂', current: d.i12, color: 'violet' },
    { name: 'I₂', direction: 'N₂ → P', current: d.i2, color: 'amber' }
  ]
  if (d.floating) series.push({ name: 'Iᵥ', direction: 'N₁ → N₂', current: d.iv, color: 'violet' })
  return series
})
const halfScale = computed(() => {
  const max = Math.max(1, ...branches.value.map(branch => Math.abs(branch.current)))
  return Math.ceil(max / 2) * 2
})
const halfWidth = 80
const plotZero = 174
const width = (i: number) => Math.abs(i) * halfWidth / halfScale.value
const currentText = (i: number) => fmt(i) + ' mA'
const roundedResiduals = computed(() => solution.value.residual.map(i => Math.abs(i) < 1e-9 ? '0' : i.toExponential(1)))
</script>

<template>
  <FigBox title="NodalLab · 逐格观察 KCL 入矩阵" kind="参数实验" :inspect="false"
    note="青蓝表示 N₁ 支路，琥珀表示 N₂ 支路，紫色表示两个结点之间的支路。粒子沿实际电流移动；右图条形则用同一参考方向显示带符号的读数。矩阵里的高亮只标记被本次操作直接改动的项。">
    <div class="nodal-lab">
      <div class="nodal-presets" role="group" aria-label="典型工况">
        <button v-for="(preset, index) in nodalPresets" :key="preset.label" type="button"
          :aria-pressed="selectedPreset === index" @click="choosePreset(index)">{{ preset.label }}</button>
      </div>
      <div class="nodal-mode">
        <label><input type="checkbox" :checked="solution.floating" @change="toggleMode"> 接入悬浮电压源 E₁₂</label>
        <span>{{ solution.floating ? '3×3 · MNA' : '2×2 · 结点电压方程' }}</span>
      </div>

      <div class="nodal-controls">
        <template v-for="control in controls" :key="control.key">
          <label v-if="control.key !== 'bridgeSource' || solution.floating" :class="{ 'nodal-changed': changed === control.key }">
            <span>{{ control.label }} <strong>{{ fmt(values[control.key]) }} {{ control.unit }}</strong></span>
            <input type="range" :min="control.min" :max="control.max" :step="control.step" :value="values[control.key]"
              :aria-label="control.label" :aria-valuetext="fmt(values[control.key]) + ' ' + control.unit"
              @input="setParameter(control.key, $event)">
          </label>
        </template>
      </div>

      <div class="nodal-views">
        <div class="nodal-panel"><strong>电路 · 结点与流向</strong><div v-html="circuit"></div></div>
        <div class="nodal-panel">
          <strong>支路电流 · 以箭头为正</strong>
          <svg :viewBox="'0 0 330 ' + (55 + 33 * branches.length)" role="img" aria-label="各支路电流的正负方向与大小">
            <path :d="'M' + plotZero + ' 22V' + (42 + 33 * branches.length)" stroke="var(--vp-c-text-2)" stroke-dasharray="3 3" />
            <text :x="plotZero - halfWidth" y="17" text-anchor="middle">−{{ halfScale }}</text>
            <text :x="plotZero" y="17" text-anchor="middle">0</text>
            <text :x="plotZero + halfWidth" y="17" text-anchor="middle">+{{ halfScale }} mA</text>
            <g v-for="(branch, index) in branches" :key="branch.name" :transform="'translate(0 ' + (31 + index * 33) + ')'">
              <title>{{ branch.name }} 的正方向 {{ branch.direction }}，读数 {{ currentText(branch.current) }}</title>
              <text x="5" y="15" font-weight="700">{{ branch.name }}</text>
              <text class="nodal-direction" x="32" y="15">{{ branch.direction }}</text>
              <rect :x="branch.current < 0 ? plotZero - width(branch.current) : plotZero" y="3" :width="width(branch.current)" height="17" rx="3"
                :fill="'var(--nodal-' + branch.color + ')'"/>
              <text x="323" y="15" text-anchor="end" :fill="'var(--nodal-' + branch.color + ')'">{{ currentText(branch.current) }}</text>
            </g>
          </svg>
        </div>
      </div>

      <div class="nodal-panel nodal-equation">
        <strong>{{ solution.floating ? 'MNA 增广矩阵 [G b; bᵀ 0] × [V; Iᵥ] = [I注入; E₁₂]' : '标准结点方程 [G][V] = [Iₛ]' }}</strong>
        <div class="nodal-conductance">
          <span :class="{ 'nodal-changed': changed === 'r1' }">g₁ = {{ fmt(solution.g1) }} mS</span>
          <span :class="{ 'nodal-changed': changed === 'r2' }">g₂ = {{ fmt(solution.g2) }} mS</span>
          <span :class="{ 'nodal-changed': changed === 'r12' }">g₁₂ = {{ fmt(solution.g12) }} mS</span>
        </div>
        <div class="nodal-matrix-wrap" tabindex="0" aria-label="矩阵表格，窄屏可横向滚动">
          <table class="nodal-matrix">
            <caption>{{ solution.floating ? '左上 2×2 为 mS；关联项 ±1 无量纲' : '电导系数单位 mS；右端单位 mA' }}</caption>
            <thead><tr><th scope="col">方程</th><th v-for="variable in variables" :key="variable" scope="col">{{ variable }}</th><th scope="col">右端</th></tr></thead>
            <tbody>
              <tr v-for="(row, rowIndex) in solution.system" :key="rowLabels[rowIndex]">
                <th scope="row">{{ rowLabels[rowIndex] }}</th>
                <td v-for="(value, column) in row" :key="column" :class="{ 'nodal-changed': coefficientChanged(rowIndex, column) }">
                  <small>{{ matrixSymbols[rowIndex][column] }}</small><b>{{ fmt(value) }}</b>
                </td>
                <td :class="{ 'nodal-changed': rhsChanged(rowIndex) }">
                  <small>{{ rhsLabels[rowIndex] }}</small><b>{{ fmt(solution.rhs[rowIndex]) }} {{ rowIndex === 2 ? 'V' : 'mA' }}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ol class="nodal-rows" aria-label="展开后的数值方程">
          <li v-for="(row, rowIndex) in solution.system" :key="rowLabels[rowIndex]">
            <span class="nodal-row-label">{{ rowLabels[rowIndex] }}</span>
            <span v-for="(value, column) in row" :key="column" :class="{ 'nodal-changed': coefficientChanged(rowIndex, column) }">
              <template v-if="column > 0">{{ value < 0 ? ' − ' : ' + ' }}</template>{{ fmt(column === 0 ? value : Math.abs(value)) }}{{ variables[column] }}
            </span>
            = <span :class="{ 'nodal-changed': rhsChanged(rowIndex) }">{{ fmt(solution.rhs[rowIndex]) }}</span>
          </li>
        </ol>
        <div class="nodal-answer" aria-label="当前解">
          <b v-for="(value, index) in solution.unknowns" :key="index">{{ variables[index] }} = {{ fmt(value) }} {{ index < 2 ? 'V' : 'mA' }}</b>
        </div>
        <p class="nodal-check">KCL 残差：N₁ {{ roundedResiduals[0] }} mA，N₂ {{ roundedResiduals[1] }} mA。矩阵按三位小数展示，求解使用未舍入数值。</p>
        <p class="nodal-feedback" role="status">{{ changed ? reasons[changed] : '先拖动 R₁₂：四个电导格会同时高亮。切到悬浮电压源，观察第三行和第三列。' }}</p>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.nodal-lab {
  --nodal-teal: var(--vp-c-brand-1);
  --nodal-amber: hsl(30 88% 36%);
  --nodal-violet: hsl(272 54% 44%);
  --nodal-highlight: hsl(46 92% 88%);
  --nodal-highlight-text: hsl(30 80% 21%);
  display: grid;
  gap: 12px;
  min-width: 0;
}
.dark .nodal-lab {
  --nodal-amber: hsl(36 92% 70%);
  --nodal-violet: hsl(272 84% 78%);
  --nodal-highlight: hsl(38 57% 23%);
  --nodal-highlight-text: hsl(43 93% 86%);
}
.nodal-presets, .nodal-conductance, .nodal-answer { display: flex; flex-wrap: wrap; gap: 8px; }
.nodal-presets button { padding: 6px 10px; border-radius: 7px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); min-height: 36px; font-size: 13px; }
.nodal-presets button[aria-pressed="true"] { color: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); font-weight: 650; }
.nodal-presets button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.nodal-mode { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; font-size: 13px; }
.nodal-mode input { accent-color: var(--vp-c-brand-1); }
.nodal-controls { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.nodal-controls label { padding: 4px 8px; min-width: 0; border-radius: 7px; background: var(--vp-c-bg); }
.nodal-controls span { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 5px; font-size: 13px; }
.nodal-controls input { width: 100%; min-height: 26px; margin: 0; accent-color: var(--vp-c-brand-1); }
.nodal-views { display: grid; grid-template-columns: minmax(0, 1.48fr) minmax(0, 1fr); gap: 8px; }
.nodal-panel { min-width: 0; padding: 10px; border-radius: var(--wiki-radius); background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); font-size: 13px; }
.nodal-panel svg { margin: 7px 0 0; }
.nodal-panel svg text { fill: var(--vp-c-text-1); font-size: 13px; }
.nodal-panel svg .nodal-direction { font-size: 10.5px; }
.nodal-conductance { margin: 7px 0; }
.nodal-conductance span, .nodal-answer b { padding: 2px 7px; border-radius: 5px; background: var(--vp-c-bg-soft); }
.nodal-matrix-wrap { overflow-x: auto; }
.nodal-matrix-wrap .nodal-matrix { display: table; border-collapse: collapse; width: 100%; min-width: 0; margin: 5px 0; text-align: center; }
.nodal-matrix caption { text-align: left; padding-bottom: 5px; font-size: 12px; color: var(--vp-c-text-2); }
.nodal-matrix td, .nodal-matrix th { padding: 4px 5px; line-height: 1.35; white-space: nowrap; font-size: 12px; }
.nodal-matrix-wrap .nodal-matrix td { background: var(--vp-c-bg); }
.nodal-matrix-wrap .nodal-matrix th,
.nodal-matrix-wrap .nodal-matrix :where(tr:nth-child(even)) td { background: var(--vp-c-bg-soft); }
.nodal-matrix td small { display: block; font-size: 10px; color: inherit; }
.nodal-matrix td b, .nodal-rows, .nodal-answer { font-variant-numeric: tabular-nums; }
.nodal-matrix th:last-child, .nodal-matrix td:last-child { border-inline-start: 2px solid var(--vp-c-text-3); }
.nodal-panel .nodal-rows { margin: 9px 0; padding: 0; list-style: none; font-size: 12px; }
.nodal-rows li { margin-top: 3px; }
.nodal-row-label { font-weight: 650; margin-inline-end: 8px; }
.nodal-panel p { margin: 6px 0 0; font-size: 12px; }
.nodal-panel .nodal-feedback { padding: 5px 8px; background: var(--vp-c-bg-soft); border-radius: 5px; }
.nodal-lab .nodal-changed,
.nodal-matrix-wrap .nodal-matrix td.nodal-changed { background: var(--nodal-highlight); color: var(--nodal-highlight-text); }
.nodal-rows .nodal-changed { border-radius: 3px; padding: 1px 3px; }
.nodal-lab :deep(.nodal-flow) {
  fill: none;
  stroke-width: 4;
  stroke-dasharray: 1 10;
  stroke-linecap: round;
  pointer-events: none;
  animation: nodal-flow var(--nodal-period) linear infinite var(--nodal-direction);
}
@keyframes nodal-flow { to { stroke-dashoffset: -22; } }
@media (prefers-reduced-motion: reduce) { .nodal-lab :deep(.nodal-flow) { animation: none; } }
@media (max-width: 620px) { .nodal-views { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 405px) { .nodal-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>

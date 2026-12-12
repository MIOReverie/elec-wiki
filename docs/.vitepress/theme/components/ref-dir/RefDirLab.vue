<script setup lang="ts">
import { computed, ref } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { refDirCircuit } from './ref-dir-drawings'
import { driveResistance, refDirPresets, refNumber as fmt, solveRefDir, type RefDirParameters } from './ref-dir-model'

const parameters = ref<RefDirParameters>({ ...refDirPresets[0] })
const active = ref<number | null>(0)
const associated = ref(true)
const reverseVoltage = ref(false)
const changed = ref<keyof RefDirParameters | 'currentRef' | 'voltageRef' | null>(null)

const controls = [
  { key: 'drive', label: '驱动电动势', unit: 'V', min: 0, max: 18, step: .5 },
  { key: 'storage', label: '储能电动势', unit: 'V', min: 0, max: 18, step: .5 },
  { key: 'portResistance', label: '端口内电阻 R', unit: 'Ω', min: 1, max: 12, step: .5 }
] as const

const help = {
  drive: '驱动电动势改变两源电压差，回路电流、端口电压与吸收功率随之重算。',
  storage: '储能电动势改变端口的背电压。两个电动势相等时，回路电流和净功率均为零。',
  portResistance: '改变 R 会改变总回路电阻，并改变被测端口中的电阻压降。',
  currentRef: '切换关联性时，只有参考电流 I 和乘积 UI 改变符号。吸收功率的公式同时翻号，实际能量方向保持。',
  voltageRef: '保持关联性并对调电压极性时，参考电流箭头也反向。U 和 I 同时反号，乘积及吸收功率保持。'
}

function usePreset(index: number) {
  parameters.value = { ...refDirPresets[index] }
  active.value = index
  changed.value = null
}

function setParameter(key: keyof RefDirParameters, event: Event) {
  parameters.value = { ...parameters.value, [key]: (event.target as HTMLInputElement).valueAsNumber }
  active.value = null
  changed.value = key
}

function setAssociated(value: boolean) {
  if (value === associated.value) return
  associated.value = value
  changed.value = 'currentRef'
}

function flipVoltage() {
  reverseVoltage.value = !reverseVoltage.value
  changed.value = 'voltageRef'
}

const data = computed(() => solveRefDir(parameters.value, associated.value, reverseVoltage.value))
const drawing = computed(() => refDirCircuit(parameters.value, data.value))
const state = computed(() => data.value.absorbed > 0 ? '吸收功率' : data.value.absorbed < 0 ? '发出功率' : '净功率为零')
const chart = computed(() => [
  { label: 'U', value: data.value.voltage, unit: 'V', max: 18, color: 'voltage' },
  { label: 'I', value: data.value.current, unit: 'A', max: 6, color: 'current' },
  { label: 'UI', value: data.value.product, unit: 'W', max: 80, color: 'voltage' },
  { label: 'P吸', value: data.value.absorbed, unit: 'W', max: 80, color: 'energy' }
])
const referenceChanged = computed(() => changed.value === 'currentRef' || changed.value === 'voltageRef')
const physicalChanged = computed(() => changed.value !== null && !referenceChanged.value)
const width = (value: number, max: number) => 87 * Math.abs(value) / max
</script>

<template>
  <FigBox title="RefDirLab · 换箭头，还是换工况？" kind="参数实验" :inspect="false"
    note="蓝色实心粒子沿实际电流移动，蓝色固定箭头仅作参考。琥珀色 +/− 是电压标注。绿色能量箭头表示被测端口与外电路的净交换方向，不表示能量沿该条线束传播。下方符号条各有自己的单位和刻度。">
    <div class="ref-lab">
      <div class="ref-buttons" role="group" aria-label="典型电气工况">
        <button v-for="(preset, index) in refDirPresets" :key="preset.label" type="button"
          :aria-pressed="active === index" @click="usePreset(index)">{{ preset.label }}</button>
      </div>
      <div class="ref-controls">
        <label v-for="control in controls" :key="control.key" :class="{ 'ref-changed': changed === control.key }">
          <span>{{ control.label }} <strong>{{ fmt(parameters[control.key]) }} {{ control.unit }}</strong></span>
          <input type="range" :min="control.min" :max="control.max" :step="control.step" :value="parameters[control.key]"
            :aria-label="control.label" :aria-valuetext="fmt(parameters[control.key]) + ' ' + control.unit" @input="setParameter(control.key, $event)">
        </label>
      </div>

      <div class="ref-references">
        <div class="ref-buttons" role="group" aria-label="电流参考方向">
          <button type="button" :aria-pressed="associated" @click="setAssociated(true)">关联</button>
          <button type="button" :aria-pressed="!associated" @click="setAssociated(false)">非关联</button>
        </div>
        <button type="button" :aria-pressed="reverseVoltage" @click="flipVoltage">
          对调电压极性 · {{ reverseVoltage ? 'Uᵦₐ' : 'Uₐᵦ' }}
        </button>
      </div>

      <div class="ref-views">
        <div class="ref-panel">
          <strong>电路 · 参考与实流</strong>
          <div v-html="drawing"></div>
        </div>
        <div class="ref-panel">
          <strong>符号图 · 向右为正</strong>
          <svg viewBox="0 0 324 200" role="img" aria-label="电压、电流、乘积与实际吸收功率的带符号条形图">
            <path d="M145 24V179 M58 24V179 M232 24V179" class="ref-chart-grid"/>
            <text x="58" y="16" text-anchor="middle">负</text><text x="145" y="16" text-anchor="middle">0</text><text x="232" y="16" text-anchor="middle">正</text>
            <g v-for="(row, index) in chart" :key="row.label" :transform="'translate(0 ' + (32 + index * 36) + ')'">
              <title>{{ row.label }} = {{ fmt(row.value) }} {{ row.unit }}，本行范围 ±{{ row.max }} {{ row.unit }}</title>
              <text x="5" y="17">{{ row.label }}</text>
              <rect :class="'ref-bar-' + row.color" :x="row.value < 0 ? 145 - width(row.value, row.max) : 145" y="3" height="18"
                :width="width(row.value, row.max)" rx="3" />
              <text x="315" y="17" text-anchor="end">{{ fmt(row.value) }} {{ row.unit }}</text>
            </g>
          </svg>
        </div>
      </div>

      <div class="ref-panel ref-calculations">
        <p :class="{ 'ref-changed': physicalChanged }">按 A → B 为正，Iₐᵦ = ({{ parameters.drive }} − {{ parameters.storage }}) / ({{ driveResistance }} + {{ parameters.portResistance }}) = {{ fmt(data.actualCurrent) }} A</p>
        <p><span :class="{ 'ref-changed': changed === 'voltageRef' }">U = {{ fmt(data.voltage) }} V</span>，
          <span :class="{ 'ref-changed': referenceChanged }">I = {{ fmt(data.current) }} A</span></p>
        <p :class="{ 'ref-changed': referenceChanged }">代数乘积 UI = ({{ fmt(data.voltage) }}) × ({{ fmt(data.current) }}) = {{ fmt(data.product) }} W</p>
        <div class="ref-result" :class="{ 'ref-changed': physicalChanged }">
          <span>P吸 = {{ associated ? 'UI' : '−UI' }} = <b>{{ fmt(data.absorbed) }} W</b></span>
          <strong>{{ state }}</strong>
        </div>
        <p>全回路验算：驱动源 {{ fmt(data.driveSourcePower) }} W + 驱动内阻 {{ fmt(data.driveLoss) }} W + 被测端口 {{ fmt(data.absorbed) }} W = 0 W。</p>
        <p class="ref-hint" role="status">{{ changed ? help[changed] : '先记下绿色的功率和方向，再切到非关联。接着选“储能端回馈”，观察真正改变流向需要改什么。' }}</p>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.ref-lab {
  --ref-current: var(--vp-c-brand-1);
  --ref-voltage: hsl(34 86% 32%);
  --ref-energy: hsl(157 65% 28%);
  --ref-change: hsl(45 92% 88%);
  --ref-change-ink: hsl(32 80% 21%);
  display: grid;
  gap: 10px;
  min-width: 0;
  font-size: 13px;
}
.dark .ref-lab {
  --ref-voltage: hsl(40 95% 69%);
  --ref-energy: hsl(151 81% 66%);
  --ref-change: hsl(39 58% 23%);
  --ref-change-ink: hsl(43 93% 87%);
}
.ref-buttons, .ref-references { display: flex; flex-wrap: wrap; gap: 6px; }
.ref-references { justify-content: space-between; align-items: center; }
.ref-lab button { min-height: 36px; padding: 5px 9px; border-radius: 7px; border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); }
.ref-lab button[aria-pressed="true"] { color: var(--ref-current); border-color: var(--ref-current); font-weight: 650; }
.ref-lab button:focus-visible { outline: 2px solid var(--ref-current); outline-offset: 2px; }
.ref-controls { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.ref-controls label { min-width: 0; padding: 5px 7px; border-radius: 7px; background: var(--vp-c-bg); }
.ref-controls span { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; }
.ref-controls input { width: 100%; min-height: 26px; margin: 0; accent-color: var(--ref-current); }
.ref-views { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 8px; }
.ref-panel { min-width: 0; padding: 9px; border: 1px solid var(--vp-c-divider); border-radius: var(--wiki-radius); background: var(--vp-c-bg); }
.ref-panel svg { margin-top: 6px; }
.ref-panel svg text { fill: var(--vp-c-text-1); font-size: 14px; }
.ref-chart-grid { fill: none; stroke: var(--vp-c-text-2); stroke-dasharray: 3 4; }
.ref-bar-voltage { fill: var(--ref-voltage); }
.ref-bar-current { fill: var(--ref-current); }
.ref-bar-energy { fill: var(--ref-energy); }
.ref-calculations p { margin: 4px 0; font-variant-numeric: tabular-nums; }
.ref-result { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 5px 12px; padding: 6px 9px; border-radius: 7px; color: var(--ref-energy); background: var(--vp-c-bg-soft); }
.ref-result b { font-size: 18px; }
.ref-calculations .ref-hint { margin: 8px 0 0; padding: 6px 9px; border-radius: 7px; background: var(--vp-c-bg-soft); }
.ref-lab .ref-changed { border-radius: 5px; background: var(--ref-change); color: var(--ref-change-ink); }
.ref-lab :deep(.ref-pulse) {
  fill: none;
  stroke-width: 4;
  stroke-dasharray: 1 10;
  stroke-linecap: round;
  pointer-events: none;
  animation: ref-flow var(--ref-period) linear infinite var(--ref-direction);
}
.ref-lab :deep(.ref-power-pulse) { stroke-width: 5; stroke-dasharray: 2 9; }
@keyframes ref-flow { to { stroke-dashoffset: -22; } }
@media (max-width: 640px) { .ref-views { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 430px) { .ref-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (prefers-reduced-motion: reduce) { .ref-lab :deep(.ref-pulse) { animation: none; } }
</style>

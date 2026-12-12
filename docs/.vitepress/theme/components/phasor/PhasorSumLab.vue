<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { useReducedMotion } from '../../composables/useReducedMotion'

const { reduced } = useReducedMotion()
const phase = ref(90)
const angle = ref(0)
const playing = ref(false)
const threeMeters = ref(false)
const chartId = useId()
const presets = [{ value: 0, label: '同相' }, { value: 90, label: '正交' }, { value: 180, label: '反相' }]
const a = computed(() => threeMeters.value ? 60 : 10)
const b = computed(() => threeMeters.value ? 80 : 10)
const total = computed(() => Math.hypot(a.value + b.value * Math.cos(rad(phase.value)), b.value * Math.sin(rad(phase.value))))
const format = (value: number) => Number(value.toFixed(2)).toString()

const origin = { x: 150, y: 122 }
const radius = 89
const period = 5200
let frame = 0
let previous: number | undefined

function rad(degrees: number) {
  return degrees * Math.PI / 180
}

function polar(length: number, degrees: number) {
  return { x: origin.x + length * Math.cos(rad(degrees)), y: origin.y - length * Math.sin(rad(degrees)) }
}

const first = computed(() => polar(radius * a.value / (a.value + b.value), angle.value))
const second = computed(() => polar(radius * b.value / (a.value + b.value), angle.value + phase.value))
const sum = computed(() => ({ x: first.value.x + second.value.x - origin.x, y: first.value.y + second.value.y - origin.y }))
const sector = computed(() => {
  const start = polar(27, angle.value)
  const end = polar(27, angle.value + phase.value)
  return 'M' + start.x + ',' + start.y + ' A27,27 0 0 0 ' + end.x + ',' + end.y
})
const phiLabel = computed(() => polar(42, angle.value + phase.value / 2))
const plot = { x0: 60, x1: 413, y0: 108, height: 65 }
const peakScale = computed(() => Math.SQRT2 * (a.value + b.value))
const lines = [{ key: 'u1', label: 'u₁' }, { key: 'u2', label: 'u₂' }, { key: 'sum', label: 'u₁ + u₂' }] as const
const ticks = [{ angle: 0, label: '0' }, { angle: 90, label: 'T/4' }, { angle: 180, label: 'T/2' }, { angle: 270, label: '3T/4' }, { angle: 360, label: 'T' }]

function signal(key: typeof lines[number]['key'], degrees: number) {
  const u1 = Math.SQRT2 * a.value * Math.sin(rad(degrees))
  const u2 = Math.SQRT2 * b.value * Math.sin(rad(degrees + phase.value))
  return key === 'u1' ? u1 : key === 'u2' ? u2 : u1 + u2
}

const px = (degrees: number) => plot.x0 + degrees / 360 * (plot.x1 - plot.x0)
const py = (value: number) => plot.y0 - plot.height * value / peakScale.value
const traces = computed(() => lines.map(line => ({
  ...line,
  points: Array.from({ length: 181 }, (_, i) => px(i * 2).toFixed(2) + ',' + py(signal(line.key, i * 2)).toFixed(2)).join(' ')
})))

function animate(now: number) {
  if (previous !== undefined) angle.value = (angle.value + (now - previous) * 360 / period) % 360
  previous = now
  frame = requestAnimationFrame(animate)
}

function syncFrame() {
  cancelAnimationFrame(frame)
  previous = undefined
  if (playing.value && !document.hidden) frame = requestAnimationFrame(animate)
}

function useMeterCase() {
  threeMeters.value = !threeMeters.value
  phase.value = 90
}

watch(playing, syncFrame)
watch(reduced, value => { if (value) playing.value = false })
onMounted(() => document.addEventListener('visibilitychange', syncFrame))
onUnmounted(() => {
  cancelAnimationFrame(frame)
  document.removeEventListener('visibilitychange', syncFrame)
})
</script>

<template>
  <FigBox
    title="相量合成实验室"
    kind="联动实验"
    note="左图箭头按有效值比例绘制，放大 √2 后的虚轴投影就是右图游标上的瞬时值。比较蓝、琥珀两条波形，最后看绿线相加。切到 60 V / 80 V，再选 90°，即可复现三电压表。"
  >
    <div class="phasor-lab">
      <div class="phasor-controls">
        <label class="phasor-slider">
          <span>相位差 φ <output>{{ phase }}°</output></span>
          <input v-model.number="phase" type="range" min="0" max="180" step="1" :aria-valuetext="phase + ' 度'">
        </label>
        <div class="phasor-toolbar">
          <div class="phasor-presets" role="group" aria-label="相位差快捷档">
            <button v-for="preset in presets" :key="preset.value" type="button" :aria-pressed="phase === preset.value" @click="phase = preset.value">
              {{ preset.value }}° {{ preset.label }}
            </button>
          </div>
          <button type="button" class="phasor-play" @click="playing = !playing">{{ playing ? '暂停旋转' : '播放旋转' }}</button>
        </div>
        <button type="button" class="phasor-case" :aria-pressed="threeMeters" @click="useMeterCase">
          {{ threeMeters ? '当前 60 V / 80 V · 恢复等幅' : '当前 10 V / 10 V · 切换到三表案例' }}
        </button>
      </div>

      <div class="phasor-panels">
        <div class="phasor-panel">
          <strong>复平面 · 旋转矢量</strong>
          <svg viewBox="0 0 300 245" role="img" :aria-label="'矢量相差 ' + phase + ' 度，合成有效值 ' + format(total) + ' 伏'">
            <defs>
              <marker v-for="trace in lines" :id="chartId + '-' + trace.key" :key="trace.key" viewBox="0 0 8 8" refX="7" refY="4"
                markerWidth="7" markerHeight="7" orient="auto" :class="'stroke-' + trace.key">
                <path d="M0 0 8 4 0 8Z" fill="currentColor" />
              </marker>
            </defs>
            <circle :cx="origin.x" :cy="origin.y" :r="radius" class="phasor-grid" />
            <circle :cx="origin.x" :cy="origin.y" :r="radius / 2" class="phasor-grid" />
            <path d="M35 122H268 M150 22V221" class="phasor-axis" />
            <text x="269" y="126">Re</text>
            <text x="155" y="20">Im</text>
            <path :d="'M' + first.x + ',' + first.y + 'L' + sum.x + ',' + sum.y + 'L' + second.x + ',' + second.y"
              class="phasor-extension" />
            <line :x1="sum.x" :y1="sum.y" :x2="origin.x" :y2="sum.y" class="phasor-extension" />
            <path v-if="phase > 0" :d="sector" class="phasor-angle" />
            <text :x="phiLabel.x" :y="phiLabel.y" class="phasor-phi">φ</text>
            <line v-if="total > 1e-9" :x1="origin.x" :y1="origin.y" :x2="sum.x" :y2="sum.y" class="phasor-vector stroke-sum"
              :marker-end="'url(#' + chartId + '-sum)'">
              <title>合成矢量 U̇</title>
            </line>
            <line :x1="origin.x" :y1="origin.y" :x2="first.x" :y2="first.y" class="phasor-vector stroke-u1"
              :marker-end="'url(#' + chartId + '-u1)'">
              <title>矢量 U̇₁</title>
            </line>
            <line :x1="origin.x" :y1="origin.y" :x2="second.x" :y2="second.y" class="phasor-vector stroke-u2"
              :marker-end="'url(#' + chartId + '-u2)'">
              <title>矢量 U̇₂</title>
            </line>
            <circle :cx="origin.x" :cy="origin.y" r="3" class="phasor-zero" />
            <text v-if="total <= 1e-9" x="150" y="232" text-anchor="middle">合成矢量为零</text>
          </svg>
        </div>

        <div class="phasor-panel">
          <strong>时域 · 逐点相加</strong>
          <svg viewBox="0 0 444 220" role="img" aria-label="同频电压 u₁、u₂ 与合成波形，带同步时间游标">
            <path :d="'M' + plot.x0 + ' 43H413 M' + plot.x0 + ' 173H413'" class="phasor-grid" />
            <path :d="'M' + plot.x0 + ' 22V180 M' + plot.x0 + ' 108H419'" class="phasor-axis" />
            <text x="11" y="25">u / V</text>
            <text x="52" y="47" text-anchor="end">{{ peakScale.toFixed(1) }}</text>
            <text x="52" y="112" text-anchor="end">0</text>
            <text x="52" y="177" text-anchor="end">−{{ peakScale.toFixed(1) }}</text>
            <g v-for="tick in ticks" :key="tick.angle">
              <line :x1="px(tick.angle)" y1="43" :x2="px(tick.angle)" y2="176" class="phasor-grid" />
              <text :x="px(tick.angle)" y="199" text-anchor="middle">{{ tick.label }}</text>
            </g>
            <polyline v-for="trace in traces" :key="trace.key" :class="'phasor-trace stroke-' + trace.key" :points="trace.points" />
            <line :x1="px(angle)" y1="38" :x2="px(angle)" y2="179" class="phasor-cursor" />
            <circle v-for="trace in lines" :key="trace.key" :class="'stroke-' + trace.key" :cx="px(angle)" :cy="py(signal(trace.key, angle))"
              r="3.5" fill="currentColor" />
          </svg>
        </div>
      </div>

      <ul class="phasor-legend" aria-label="图例">
        <li class="stroke-u1"><i /> U̇₁ / u₁</li>
        <li class="stroke-u2"><i /> U̇₂ / u₂</li>
        <li class="stroke-sum"><i /> 合成 U̇ / u</li>
      </ul>

      <div class="phasor-result" aria-live="polite">
        <span>合成有效值</span>
        <strong data-sum-rms>{{ format(total) }} V</strong>
        <code>U = √[{{ a }}² + {{ b }}² + 2 × {{ a }} × {{ b }} × cos({{ phase }}°)]</code>
      </div>
    </div>
  </FigBox>
</template>

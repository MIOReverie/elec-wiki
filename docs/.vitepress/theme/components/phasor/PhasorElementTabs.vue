<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { seg, txt, wire } from '../../lib/schematic'

const options = [
  { id: 'r', title: '纯电阻 R', symbol: 'R', element: 'resistor', degrees: 0, relation: '电压与电流同相', mnemonic: 'R 同步，峰和零点一起到。', impedance: 'Z = R' },
  { id: 'l', title: '纯电感 L', symbol: 'L', element: 'inductor', degrees: 90, relation: '电压超前电流 90°', mnemonic: 'L 感抗，电压先行四分之一周期。', impedance: 'Z = jωL' },
  { id: 'c', title: '纯电容 C', symbol: 'C', element: 'capacitor', degrees: -90, relation: '电压滞后电流 90°', mnemonic: 'C 容抗，电流先行四分之一周期。', impedance: 'Z = 1/(jωC)' }
] as const
const instance = useId()
const selected = ref(0)
const tabs = ref<HTMLDivElement>()
const item = computed(() => options[selected.value])
const schematic = computed(() =>
  seg('sourceAC', 53, 54, 53, 146) +
  seg(item.value.element, 53, 54, 236, 54, { label: item.value.symbol }) +
  wire(236, 54, 236, 146) + wire(236, 146, 53, 146) +
  txt(53, 179, '正弦源', { size: 13 }) + txt(149, 112, item.value.impedance, { size: 15 })
)
const point = computed(() => ({
  x: 138 + 77 * Math.cos(item.value.degrees * Math.PI / 180),
  y: 99 - 77 * Math.sin(item.value.degrees * Math.PI / 180)
}))

function move(event: KeyboardEvent) {
  let next
  switch (event.key) {
    case 'ArrowRight': next = (selected.value + 1) % options.length; break
    case 'ArrowLeft': next = (selected.value + options.length - 1) % options.length; break
    case 'Home': next = 0; break
    case 'End': next = options.length - 1; break
    default: return
  }
  event.preventDefault()
  selected.value = next
  tabs.value?.querySelectorAll('button')[next]?.focus()
}
</script>

<template>
  <FigBox title="R / L / C · 相位关系" kind="交互图解" :inspect="false" note="蓝色实线是电流参考相量，琥珀色虚线是电压。两箭头的长度为示意，切换时只比较它们的夹角。逆时针为超前，顺时针为滞后。">
    <div class="phasor-lab">
      <div ref="tabs" class="phasor-presets element-tabs" role="tablist" aria-label="选择理想元件" @keydown="move">
        <button v-for="(option, index) in options" :id="instance + '-' + option.id" :key="option.id"
          type="button" role="tab" :aria-selected="selected === index" :tabindex="selected === index ? 0 : -1"
          :aria-controls="instance + '-panel'" @click="selected = index"
        >{{ option.title }}</button>
      </div>
      <div :id="instance + '-panel'" role="tabpanel" :aria-labelledby="instance + '-' + item.id" tabindex="0">
        <div class="phasor-panels element-panels">
          <div class="phasor-panel">
            <strong>单元件交流回路</strong>
            <svg viewBox="0 0 290 200" class="phasor-diagram" role="img" :aria-label="'正弦源与' + item.title + '相连'">
              <g v-html="schematic"></g>
            </svg>
          </div>
          <div class="phasor-panel">
            <strong>以电流为 0° 参考</strong>
            <svg viewBox="0 0 290 200" role="img" :aria-label="item.relation">
              <defs>
                <marker :id="instance + '-i'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" class="stroke-u1">
                  <path d="M0 0 8 4 0 8Z" fill="currentColor" />
                </marker>
                <marker :id="instance + '-u'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" class="stroke-u2">
                  <path d="M0 0 8 4 0 8Z" fill="currentColor" />
                </marker>
              </defs>
              <path class="phasor-axis" d="M37 99H259 M138 10V188" />
              <line x1="138" y1="99" x2="237" y2="99" class="phasor-vector stroke-u1" :marker-end="'url(#' + instance + '-i)'" />
              <line x1="138" y1="99" :x2="point.x" :y2="point.y" class="phasor-vector stroke-u2" :marker-end="'url(#' + instance + '-u)'" />
              <path v-if="item.id !== 'r'" :d="item.id === 'l' ? 'M167 99A29 29 0 0 0 138 70' : 'M167 99A29 29 0 0 1 138 128'" class="phasor-angle" />
              <text x="238" y="91">İ</text>
              <text :x="point.x + 9" :y="point.y - 12">U̇</text>
              <text x="173" :y="item.degrees < 0 ? 127 : 64">{{ item.degrees > 0 ? '+' : '' }}{{ item.degrees }}°</text>
            </svg>
          </div>
        </div>
        <p class="element-relation"><strong>{{ item.relation }}</strong>　{{ item.mnemonic }}</p>
      </div>
    </div>
  </FigBox>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import FigBox from '../fig/FigBox.vue'
import { seg, txt } from '../../lib/schematic'

const meters = [
  { name: 'V', value: '100 V', x: 294, y: 30, hint: 'V 读取 A–C。总电压超前串联电流约 53.1°，有效值为 100 V。' },
  { name: 'Vᵣ', value: '60 V', x: 180, y: 89, hint: 'Vᵣ 读取 A–B。纯电阻电压与串联电流同相，夹角为 0°。' },
  { name: 'Vₗ', value: '80 V', x: 408, y: 89, hint: 'Vₗ 读取 B–C。理想电感电压超前串联电流 90°。' }
]
const hovered = ref('')
const focused = ref('')
const reading = computed(() => hovered.value || focused.value || '将鼠标移到电压表，或用 Tab 选中，查看测量端与相位。')
const parts = seg('resistor', 70, 146, 294, 146, { label: 'R' }) +
  seg('inductor', 294, 146, 518, 146, { label: 'L' }) +
  seg('sourceAC', 70, 211, 518, 211) + txt(294, 243, '正弦交流源')
</script>

<template>
  <FigBox title="RL 串联 · 三只电压表" kind="电路" :inspect="false" note="从 A→B→C 找到串联的 R 和 L。Vᵣ 跨 A–B，Vₗ 跨 B–C，V 跨 A–C。表支路按理想高输入阻抗处理。">
    <svg viewBox="0 0 588 254" class="phasor-diagram meter-diagram" role="group" aria-label="交流源驱动串联电阻和电感，三只表分别测电阻、电感及整串电压">
      <path d="M70 211V30H278 M310 30H518V211 M70 89H164 M196 89H392 M424 89H518 M294 89V146" />
      <g v-html="parts" />
      <g class="diagram-nodes">
        <circle cx="70" cy="89" r="3.5" /><circle cx="70" cy="146" r="3.5" />
        <circle cx="294" cy="89" r="3.5" /><circle cx="294" cy="146" r="3.5" />
        <circle cx="518" cy="89" r="3.5" /><circle cx="518" cy="146" r="3.5" />
      </g>
      <text x="56" y="153" text-anchor="end">A</text>
      <text x="294" y="171" text-anchor="middle">B</text>
      <text x="532" y="153">C</text>

      <g v-for="item in meters" :key="item.name" class="meter-hit" tabindex="0" role="img"
        :aria-label="item.name + '，' + item.value + '。' + item.hint"
        @pointerenter="hovered = item.hint" @pointerleave="hovered = ''"
        @focus="focused = item.hint" @blur="focused = ''"
        @click="hovered = item.hint"
      >
        <title>{{ item.hint }}</title>
        <circle :cx="item.x" :cy="item.y" r="16" class="meter-ring" />
        <text :x="item.x" :y="item.y + 1" text-anchor="middle" dominant-baseline="middle">{{ item.name }}</text>
        <text :x="item.x + 22" :y="item.y - 8" class="meter-value">{{ item.value }}</text>
      </g>
    </svg>
    <p class="meter-reading" role="status">{{ reading }}</p>
  </FigBox>
</template>

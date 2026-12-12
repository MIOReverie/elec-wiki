<script setup lang="ts">
import { useId } from 'vue'
import FigBox from '../fig/FigBox.vue'

defineProps<{ kind: 'heat' | 'rotate' | 'quadrant' }>()
const id = useId()
const heatTrace = Array.from({ length: 161 }, (_, i) => {
  const x = 43 + 257 * i / 160
  const y = 101 - 45 * Math.sin(4 * Math.PI * i / 160)
  return x.toFixed(2) + ',' + y.toFixed(2)
}).join(' ')
</script>

<template>
  <FigBox v-if="kind === 'heat'" title="同一电阻 · 交流与直流同热" kind="物理图解"
    note="蓝线的正弦峰值比右图直流电平高 √2 倍，但在同一段整周期时间内，两边的平均功率都是 10 W。交流瞬时功率在变，等效的是累计热量。">
    <svg viewBox="0 0 650 216" class="phasor-diagram lesson-visual" role="img" aria-label="峰值 14.14 伏的正弦交流和 10 伏直流，分别加在 10 欧电阻上，平均功率同为 10 瓦">
      <rect x="14" y="11" width="308" height="192" rx="13" class="diagram-card" />
      <rect x="333" y="11" width="303" height="192" rx="13" class="diagram-card" />
      <path d="M43 54V153 M43 101H300 M354 54V153 M354 101H612" class="phasor-axis" />
      <path d="M43 69H300 M354 69H612" class="phasor-extension" />
      <polyline :points="heatTrace" class="phasor-trace stroke-u1" />
      <path d="M354 69H612" class="phasor-trace stroke-u2" />
      <text x="35" y="36">正弦交流</text><text x="355" y="36">等效直流</text>
      <text x="262" y="51">14.14 V</text><text x="556" y="59">10 V</text>
      <text x="35" y="182">R = 10 Ω　P̄ = 10 W</text>
      <text x="355" y="182">R = 10 Ω　P = 10 W</text>
    </svg>
  </FigBox>

  <FigBox v-else-if="kind === 'rotate'" title="乘以 j · 逆时针转 90°" kind="复平面"
    note="沿蓝色箭头从 1 走到 j，再从 j 走到 −1。两个四分之一圈合成半圈，所以 j² = −1。乘 −j 时改为顺时针转 90°。">
    <svg viewBox="0 0 560 226" class="phasor-diagram lesson-visual" role="img" aria-label="单位圆上从一转到 j，再转到负一">
      <defs>
        <marker :id="id + '-arc'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" class="stroke-u1">
          <path d="M0 0 8 4 0 8Z" fill="currentColor" />
        </marker>
      </defs>
      <circle cx="151" cy="112" r="73" class="phasor-grid" />
      <path d="M53 112H251 M151 18V207" class="phasor-axis" />
      <path d="M216 107 A65 65 0 0 0 157 47 M145 47 A65 65 0 0 0 86 106" class="phasor-trace stroke-u1"
        :marker-end="'url(#' + id + '-arc)'" />
      <g class="diagram-nodes"><circle cx="224" cy="112" r="4"/><circle cx="151" cy="39" r="4"/><circle cx="78" cy="112" r="4"/></g>
      <text x="231" y="134">1</text><text x="161" y="36">j</text><text x="64" y="134">−1</text>
      <text x="326" y="72">1 × j = j</text>
      <text x="326" y="114">j × j = −1</text>
      <text x="326" y="160">每乘一次，转 90°</text>
    </svg>
  </FigBox>

  <FigBox v-else title="同一个斜率 · 两个相反象限" kind="复平面"
    note="(3, 4) 与 (−3, −4) 落在同一条过原点的直线上，y/x 都是 4/3。读幅角要从正实轴量到实际箭头，第三象限按主值记作 −126.9°。">
    <svg viewBox="0 0 560 255" class="phasor-diagram lesson-visual" role="img" aria-label="第一象限的点三加 j 四幅角 53.1 度，第三象限负三减 j 四幅角负 126.9 度">
      <defs>
        <marker :id="id + '-vec'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto" class="stroke-u2">
          <path d="M0 0 8 4 0 8Z" fill="currentColor" />
        </marker>
      </defs>
      <path d="M26 125H331 M158 16V236" class="phasor-axis" />
      <path d="M92 213L224 37" class="phasor-extension" />
      <path d="M158 125L221 41 M158 125L95 209" class="phasor-vector stroke-u2" :marker-end="'url(#' + id + '-vec)'" />
      <path d="M190 125A32 32 0 0 0 177.2 99.4 M204 125A46 46 0 0 1 130.4 161.8" class="phasor-angle" />
      <text x="232" y="40">3 + j4</text><text x="20" y="226">−3 − j4</text>
      <text x="341" y="83">Ⅰ · +53.1°</text>
      <text x="341" y="130">Ⅲ · −126.9°</text>
      <text x="341" y="177">atan2(y, x)</text>
    </svg>
  </FigBox>
</template>

<script setup lang="ts">
import FigBox from '../fig/FigBox.vue'
import { nodalDiagrams } from './nodal-drawings'

defineProps<{ kind: keyof typeof nodalDiagrams }>()

const captions = {
  topology: [
    '双未知结点与统一参考点',
    '找两个着色结点。R₁ 由 N₁ 接往 N₀；R₂ 由 N₂ 接往电位已知的 P。只有 R₁₂ 横跨两个待求结点，因此它的电导同时进入两条 KCL。彩色箭头是电流参考方向。'
  ],
  reference: [
    '同一电路，移动零电位',
    '左图把 C 设为零，电源给出的约束为 A 减 B 等于 6 V。右图把参考点移到 B，A 立即变为 6 V，C 变为 2 V。顺着两只电阻旁的方向箭头核算，两幅图都是 2 mA。'
  ],
  ideal: [
    '理想源端口与电阻的两种接法',
    '比较同名的 A、B 端口。左图 R 与电压源共用两端，R 的电流由固定电压决定。右图 R 处在电流源送出电流的同一路径中，只增加支路压降，无法改变送出的 Iₛ。'
  ],
  mesh: [
    '双网孔共享 R₃，公共支路取代数差',
    '沿两条虚线按顺时针走，左网孔穿 R₃ 时向下，右网孔穿它时向上。紫色箭头选择向下为正，所以公共支路电流是左减右。'
  ]
}
const subtitles = { topology: [], reference: ['原参考点 C', '新参考点 B'], ideal: ['理想电压源并联 R', '理想电流源串联 R'], mesh: [] }
</script>

<template>
  <FigBox :title="captions[kind][0]" kind="电路原理图" :note="captions[kind][1]" :inspect="false">
    <div class="nodal-figure" :class="{ 'nodal-pair': nodalDiagrams[kind].length === 2 }">
      <div v-for="(art, index) in nodalDiagrams[kind]" :key="index">
        <p v-if="subtitles[kind][index]">{{ subtitles[kind][index] }}</p>
        <div v-html="art"></div>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.nodal-figure {
  --nodal-teal: var(--vp-c-brand-1);
  --nodal-amber: hsl(30 88% 36%);
  --nodal-violet: hsl(272 54% 44%);
}
.dark .nodal-figure { --nodal-amber: hsl(36 92% 70%); --nodal-violet: hsl(272 84% 78%); }
.nodal-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.nodal-pair > div { padding: 8px; border-radius: var(--wiki-radius); border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg); }
.nodal-pair p { margin: 0; font-size: 13px; font-weight: 650; text-align: center; }
@media (max-width: 565px) { .nodal-pair { grid-template-columns: minmax(0, 1fr); } }
</style>

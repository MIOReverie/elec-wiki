<script setup lang="ts">
import FigBox from '../fig/FigBox.vue'
import { cutTerms, meshPresets, solveMesh, type NodeName } from './kirchhoff-model'
import { closedAndOpen, drawKirchhoff, openTap } from './kirchhoff-svg'

defineProps<{ kind: 'cut' | 'path' | 'tap' }>()
const p = meshPresets[0]
const s = solveMesh(p)
const region: NodeName[] = ['A', 'C']
const figures = {
  cut: { title: 'KCL · 封闭面圈住 A 和 C', art: [drawKirchhoff(p, s, region, false, cutTerms(s, region), 'cut')],
    guide: '把虚线内的 A、C 当作一个整体。琥珀箭头统一指向圈内，负读数表示流出。R₁ 完全在内部，不计入。外界经 Eₐ 支路送来 1.2 A，经 R₂ 从 B 再送来 0.2 A，R₃ 向 GND 流出 1.4 A。只给跨界电流记账。' },
  path: { title: 'KVL · 闭合走一圈与跨过开口', art: closedAndOpen(),
    guide: '第一幅中上方箭头为实际电流，紫色箭头沿底边向右，表示逆时针验算。从下端沿电源负到正是上升 12 V，照实际电流走过两电阻则下降 4 V 和 8 V。把绕行反过来，每项都反号。第二幅中从 a 走到 b 记 −Uₐᵦ。开口虚线只代表电压 Uₐᵦ，不能当成导线。' },
  tap: { title: '断路抽头 · 电流为零，端电压不为零', art: [openTap()],
    guide: '先沿左边的闭合主回路求电流 2 A，分压点高出 GND 8 V。再看横向 3 Ω 电阻，末端开路使该支路零电流、零压降，因此 x 与分压点等电位，x 到 y 仍为 8 V。' }
}
</script>

<template>
  <FigBox kind="电路原理图" :title="figures[kind].title" :note="figures[kind].guide" :inspect="false">
    <div class="kk-static" :class="{ 'kk-pair': kind === 'path' }">
      <div v-for="(art,index) in figures[kind].art" :key="index" v-html="art"></div>
    </div>
  </FigBox>
</template>

<style scoped>
.kk-static { --kk-cut:hsl(32 86% 34%); --kk-loop:hsl(273 58% 43%); }
.dark .kk-static { --kk-cut:hsl(39 96% 68%); --kk-loop:hsl(272 86% 76%); }
.kk-static :deep(.kk-surface) { fill:var(--vp-c-warning-soft); stroke:var(--kk-cut); stroke-dasharray:5 4; }
.kk-static :deep(.kk-flow) { display:none; }
.kk-pair { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
.kk-pair > div { border:1px solid var(--vp-c-divider); border-radius:var(--wiki-radius); background:var(--vp-c-bg); }
@media (max-width:570px) { .kk-pair { grid-template-columns:minmax(0,1fr); } }
</style>

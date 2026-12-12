<script setup lang="ts">
import FigBox from '../fig/FigBox.vue'
import { refDirDrawings } from './ref-dir-drawings'

defineProps<{ kind: keyof typeof refDirDrawings }>()

const captions = {
  source: {
    title: '同接 6 Ω，有内阻与无内阻的读数',
    labels: ['实际电源的等效模型', '理想 9 V 电压源'],
    guide: '先找跨在负载两端的电压表。左图电源内部 3 Ω 分走 3 V，负载表读 6 V；右图去掉内阻，负载表读 9 V。两幅图都把电压表视为理想开路。'
  },
  directions: {
    title: '同一只电阻，两种参考方向',
    labels: ['关联：参考电流流入 + 端', '非关联：参考电流流出 + 端'],
    guide: '两图的电源、负载、实际电流完全相同。只对调蓝色参考箭头后，I 从 +2 A 变成 −2 A；电压参考极性仍然上正下负。用各自的吸收功率公式，两次都得 16 W。'
  },
  ground: {
    title: '参考点换了，端对端电压照旧',
    labels: ['C 作 0 V', 'B 作 0 V'],
    guide: '对照三只实心节点。把参考点从 C 上移到 B 后，所有电位都减 8 V。两图分别用 A、B 标注的电位相减，Uₐᵦ 仍为 4 V，回路实际电流始终为 2 A。'
  },
  load: {
    title: '电源外特性与负载线',
    labels: [''],
    guide: '沿下降的源外特性找两截距：开路 I = 0、U = 9 V，短路 U = 0、I = 3 A。上升的线是 6 Ω 负载。两线交点同时满足两条公式，得到 1 A、6 V。'
  }
}
</script>

<template>
  <FigBox :title="captions[kind].title" :kind="kind === 'load' ? '伏安图' : '电路原理图'"
    :note="captions[kind].guide" :inspect="false">
    <div class="ref-figures" :class="{ 'ref-pair': refDirDrawings[kind].length === 2 }">
      <div v-for="(art, index) in refDirDrawings[kind]" :key="index">
        <p v-if="captions[kind].labels[index]">{{ captions[kind].labels[index] }}</p>
        <div v-html="art"></div>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.ref-figures { --ref-current: var(--vp-c-brand-1); --ref-voltage: hsl(34 86% 32%); --ref-energy: hsl(157 65% 28%); }
.dark .ref-figures { --ref-voltage: hsl(40 95% 69%); --ref-energy: hsl(151 81% 66%); }
.ref-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.ref-pair > div { min-width: 0; padding: 8px; border: 1px solid var(--vp-c-divider); border-radius: var(--wiki-radius); background: var(--vp-c-bg); }
.ref-pair p { margin: 0 0 2px; text-align: center; font-size: 13px; font-weight: 650; }
@media (max-width: 565px) { .ref-pair { grid-template-columns: minmax(0, 1fr); } }
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { vCircuitInspection } from '../../lib/circuit-inspection'

const props = withDefaults(defineProps<{
  title?: string
  hint?: string
  /** 图解类型标签：电路 / 波形 / 结构 / 时序 */
  kind?: string
  /** 脚注：图注、来源说明 */
  note?: string
  inspect?: boolean
}>(), { inspect: true })
const circuit = computed(() => /电路|接线|等效|回路|电桥|H 桥|半桥|全桥|梯形图|触点/.test([props.kind, props.title].join(' ')))
</script>

<template>
  <figure v-circuit-inspection="{ title: title || '', infer: circuit }" class="fig-box lesson-figure">
    <div class="fig-head">
      <span class="fig-tag">{{ kind || '图解' }}</span>
      <span v-if="title" class="fig-title">{{ title }}</span>
    </div>
    <p v-if="hint" class="fig-hint">{{ hint }}</p>
    <div class="fig-body"><slot /></div>
    <p v-if="inspect !== false" class="circuit-reading" role="status" hidden>指向或用 Tab 选中符号，查看元件和节点说明。</p>
    <figcaption v-if="note" class="fig-note"><strong>看图指南</strong>　{{ note }}</figcaption>
  </figure>
</template>

<style scoped>
.fig-box {
  margin: 24px 0;
  padding: 14px 16px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.fig-head {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 8px;
}
.fig-tag {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 2px 7px;
  border-radius: 5px;
  color: #fff;
  background: var(--wiki-fig-tag-bg);
  flex: none;
}
.fig-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.fig-hint {
  margin: 0 0 10px;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}
.fig-body :deep(svg) {
  display: block;
  width: 100%;
  height: auto;
}
.fig-note {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
  border-top: 1px dashed var(--vp-c-divider);
  padding-top: 7px;
}
.circuit-reading { margin: 8px 0 0; padding: 7px 9px; border-radius: var(--wiki-radius); background: var(--vp-c-bg); font-size: 12px; }
.fig-body :deep([data-inspect]) { cursor: help; }
.fig-body :deep([data-inspect]:is(:hover, :focus-visible)) { stroke: var(--vp-c-brand-1); outline: 1px solid var(--vp-c-brand-1); outline-offset: 2px; }
</style>

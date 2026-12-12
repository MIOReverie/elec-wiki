<script setup lang="ts">
import FigBox from '../fig/FigBox.vue'
defineProps<{title:string;note:string;art?:string[]}>()
</script>
<template>
  <FigBox :title="title" :note="note" :kind="art ? '原理图' : '交互实验'" :inspect="false">
    <div class="study">
      <div v-if="art" class="study-grid">
        <div v-for="(picture,i) in art" :key="i" class="study-art" role="group" :aria-label="title+' · '+(i+1)" v-html="picture"></div>
      </div>
      <slot/>
    </div>
  </FigBox>
</template>
<style scoped>
.study { --study-accent:#ab4b12; container-type:inline-size; font-size:14px; line-height:1.7; }
.dark .study { --study-accent:#ffb875; }
.study :deep(.study-grid) {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:10px;margin:8px 0}
.study :deep(.study-art) {display:grid;align-items:center;background:var(--vp-c-bg);border:1px solid var(--vp-c-divider);border-radius:10px;min-width:0;padding:5px}
.study :deep(svg) {display:block;width:100%;max-width:520px;margin:auto;height:auto}
.study :deep(.study-flow) {stroke:var(--vp-c-brand-1);stroke-width:3.4;stroke-dasharray:1 10;fill:none;animation:study-drift 1s linear infinite}
@keyframes study-drift {to{stroke-dashoffset:-22}}
.study :deep(.actions) {display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.study :deep(button) {padding:6px 11px;border-radius:7px;border:1px solid var(--vp-c-divider);background:var(--vp-c-bg);font:inherit}
.study :deep(button[aria-pressed=true]) {color:var(--vp-c-brand-1);border-color:currentColor;background:var(--vp-c-brand-soft);font-weight:600}
.study :deep(.knobs){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:10px}
.study :deep(label) {display:grid;padding:4px 8px;background:var(--vp-c-bg);border-radius:7px;min-width:0}
.study :deep(input){width:100%;accent-color:var(--vp-c-brand-1);min-height:26px}
.study :deep(.results){padding:10px 12px;border-left:3px solid var(--vp-c-brand-1);background:var(--vp-c-bg);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.study :deep(b){color:var(--vp-c-brand-1)}
@media(prefers-reduced-motion:reduce){.study :deep(.study-flow){animation:none}}
</style>

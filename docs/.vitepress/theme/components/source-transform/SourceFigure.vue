<script setup lang="ts">
import FigBox from '../fig/FigBox.vue'
import { bridge, division, equivalence, idealRedundancy } from './source-svg'

defineProps<{ kind: 'division'|'bridge'|'transform'|'ideal' }>()
const figures = {
  division: { title:'串联分压、并联分流', names:['串联 · I 相同','并联 · U 相同'], art:[division('voltage'),division('current')],
    guide:'左图沿闭合回路走，两只电阻都流过 2 A；4 Ω 比 2 Ω 分到更多电压。右图沿上、下导轨找同一对结点，两电阻都是 8 V；2 Ω 比 4 Ω 流过更多电流。' },
  bridge: { title:'惠斯通电桥 · 比例相等时中点等电位', names:[], art:[bridge()],
    guide:'先把桥支路视作断开，对左右两臂各做一次分压。A、B 同为 8 V，再接回有限正电阻也无桥电流。若把 A、B 理想短接，只有在这个平衡条件下才不会改变外部读数。' },
  transform: { title:'独立源与同一控制量的受控源变换', names:['独立电压源','独立电流源','受控电压源','受控电流源'],
    art:[equivalence('voltage',false),equivalence('current',false),equivalence('voltage',true),equivalence('current',true)],
    guide:'每行只比较同一对端子。红色标明 A 是电压参考正端，绿色箭头将诺顿源内部的 B 到 A 定为正方向。菱形是受控源：变换只替换输出支路，保留原控制电压 vₓ 的测量位置和极性。' },
  ideal: { title:'理想源钳定端口时，何时能省去电阻', names:['理想电压源并联 R','理想电流源串联 R'], art:[idealRedundancy('voltage'),idealRedundancy('current')],
    guide:'每组上方为原图，下方为端口等效图。第一组 A、B 的电压由理想电压源决定，R 仍有内部支路电流。第二组源和 R 共享同一电流，R 仍有内部压降。只有在求外部网络时，才能用相应的理想源单独替代整个组合。' }
}
</script>

<template>
  <FigBox kind="电路原理图" :title="figures[kind].title" :note="figures[kind].guide" :inspect="false">
    <div class="st-static" :class="{ 'st-pairs': kind !== 'bridge' }">
      <div v-for="(art,index) in figures[kind].art" :key="index">
        <strong v-if="figures[kind].names[index]">{{ figures[kind].names[index] }}</strong>
        <div v-html="art"></div>
      </div>
    </div>
  </FigBox>
</template>

<style scoped>
.st-static { --st-voltage:hsl(9 65% 44%); --st-current:hsl(158 74% 28%); }
.dark .st-static { --st-voltage:hsl(9 92% 73%); --st-current:hsl(154 82% 65%); }
.st-pairs { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
.st-pairs > div { min-width:0; border:1px solid var(--vp-c-divider); border-radius:var(--wiki-radius); background:var(--vp-c-bg); padding:8px; text-align:center; }
.st-pairs strong { font-size:13px; }
@media (max-width:570px) { .st-pairs { grid-template-columns:minmax(0,1fr); } }
</style>

<script setup lang="ts">
import {ref,computed} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {series,circuit,phasors} from './impedance'
import {round as n} from './ac'
const R=ref(30),L=ref(60),C=ref(20)
const d=computed(()=>series(R.value,L.value,C.value))
const names=['感性状态','容性状态','串联谐振']
function choose(j:number){
 R.value=j===2?10:30
 L.value=j===1?20:60
 C.value=j===0?20:60
}
</script>
<template>
 <StudyPanel title="串联回路 · 四只电压表与同一根电流箭头" note="电表读有效值，导线上的点慢放交流往复。电压图中橙色向上，蓝色向下，蓝色合成箭头从原点出发。阻抗图按另一把标尺绘制，两图相角相同。">
  <div class="actions"><button v-for="(name,i) in names" :key="name" :aria-pressed="i===(d.X>0?0:d.X<0?1:2)" @click="choose(i)">{{name}}</button></div>
  <div class="knobs">
   <label>R = {{R}} Ω<input type="range" min="5" max="100" v-model.number="R"></label>
   <label>Xₗ = {{L}} Ω<input type="range" min="1" max="100" v-model.number="L"></label>
   <label>X꜀ = {{C}} Ω<input type="range" min="1" max="100" v-model.number="C"></label>
  </div>
  <div class="study-grid rlc-layout">
   <div class="study-art" v-html="circuit(d)"></div>
   <div class="study-art" v-html="phasors(d)"></div>
   <div class="results" aria-live="polite">
    <b>{{d.kind}}</b>
    <div>X = {{L}} − {{C}} = {{d.X}} Ω</div>
    <div>|Z| = {{n(d.Z)}} Ω</div>
    <div>φ = {{n(d.phi)}}°</div>
    <div>I = U / |Z| = {{n(d.I)}} A</div>
    <div>ΔU = Uₗ − U꜀ = {{n(d.I*d.X)}} V</div>
    <div>U = √(Uᵣ² + ΔU²) = 100 V</div>
    <strong>{{d.ul>100.000001?'Uₗ > U，':''}}{{d.uc>100.000001?'U꜀ > U，':''}}{{Math.max(d.ul,d.uc)>100.000001?'分压超过总压':'无电抗分压超过总压'}}</strong>
   </div>
  </div>
 </StudyPanel>
</template>
<style scoped>
@container (min-width: 620px){.study-grid.rlc-layout{grid-template-columns:1.12fr 1.16fr .82fr;font-size:13px}}
</style>

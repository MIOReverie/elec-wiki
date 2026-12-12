<script setup lang="ts">
import {ref,computed} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {names,coefficient,wave,spectrum,load} from './harmonics'
const s=ref(0),N=ref(9)
const result=computed(()=>{
 const c=Array.from({length:N.value+1},(_,k)=>coefficient(s.value,k))
 const ac=c.slice(1).reduce((sum,v)=>sum+v*v/2,0),dc=c[0]**2
 const u=Math.sqrt(dc+ac)
 return {ac,dc,u,p:(ac+dc)/10,art:[wave(s.value,N.value),spectrum(s.value,N.value),load(u)]}
})
</script>
<template>
<StudyPanel title="傅里叶合成 · 给 10 Ω 电阻送电" note="虚线为峰值 1 V 的目标，实线为截断级数。试把方波从 1 次加到 15 次，盯住 π 附近的尖峰。下方真有效值表包含直流，读的是合成结果。">
<div class="actions"><button v-for="(name,i) in names.slice(0,3)" :key="name" :aria-pressed="s===i" @click="s=i">{{name}}</button></div>
<label>叠加谐波最高次数 N = {{N}}<input type="range" min="1" max="15" v-model.number="N"></label>
<div v-for="(pic,i) in result.art" :key="i" class="study-art" v-html="pic"/>
<div class="results">U = √(U₀² + Σ Uₖ²) = √({{result.dc.toFixed(5)}} + {{result.ac.toFixed(5)}}) = <b>{{result.u.toFixed(5)}} V</b><br>
P = U² / 10 Ω = <b>{{(1000*result.p).toFixed(3)}} mW</b> · 完整波形 U = {{[1,1/Math.sqrt(3),0.5][s].toFixed(5)}} V</div>
</StudyPanel>
</template>

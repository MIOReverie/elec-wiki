<script setup lang="ts">
import {ref,computed} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {solve,wiring,star} from './threePhase'
import {round as n} from './ac'
const mode=ref(1),R=ref([20,800,1000])
function select(i:number){
 if(!i)R.value=[110,110,110]
 else if(!mode.value||R.value.every(x=>x===R.value[0]))R.value=[20,800,1000]
 mode.value=i
}
function change(i:number,e:Event){
 const v=Number((e.target as HTMLInputElement).value)
 if(!mode.value)R.value=[v,v,v]
 else R.value[i]=v
}
const d=computed(()=>solve(R.value,mode.value===2))
</script>
<template>
<StudyPanel title="星点位移 · 220 V 相电源" note="左图电流参考方向为 N′ 到 N，交流瞬时方向交替。右图虚线是固定的电源星形，实线从负载星点出发。灯泡按固定电阻估算，功率以各自在 220 V 时为基准。">
<div class="actions"><button v-for="(s,i) in ['三相对称负载','三相不对称负载·中线正常','三相不对称负载·中线断开故障']" :key="s" :aria-pressed="mode===i" @click="select(i)">{{s}}</button></div>
<div class="study-grid"><div class="study-art" v-html="wiring(d)"/><div class="study-art" v-html="star(d)"/></div>
<div class="knobs"><label v-for="(v,i) in R" :key="i">{{'ABC'[i]}} 相 {{v}} Ω {{!mode?'· 联调':''}}<input type="range" min="10" max="1000" step="10" :value="v" @input="change(i,$event)"></label></div>
<div class="results">
|Uɴ′ɴ| = {{d.broken?'|Σ(Uₖ/Rₖ) / Σ(1/Rₖ)| =':''}} {{n(Math.hypot(...d.offset))}} V<br>
Iɴ = {{n(d.current)}} A {{d.current>1e-8?'∠ '+n(d.angle*180/Math.PI)+'°（以 A 相为参考）':''}}
<div v-for="(u,i) in d.volts" :key="i">
<b>{{'ABC'[i]}} · {{n(u)}} V</b> / {{R[i]}} Ω = {{n(u/R[i])}} A · 功率 为额定的 {{n(100*(u/220)**2)}}%
<strong v-if="u>242" style="color:var(--vp-c-danger-1)">过压，有烧毁风险</strong><span v-if="u<198">明显变暗</span>
</div>
</div>
<div class="actions"><button @click="R=[20,800,1000];mode=1">恢复不对称示例</button></div>
</StudyPanel>
</template>

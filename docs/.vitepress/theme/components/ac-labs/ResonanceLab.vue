<script setup lang="ts">
import {ref,computed} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {round as n} from './ac'
import {gain,band,response,tank} from './resonance'
const par=ref(false),f=ref(1000),R=ref(10)
function select(p:boolean){par.value=p;R.value=p?1000:10;f.value=1000}
const d=computed(()=>{
 const p=par.value,x=f.value/1000,q=p?R.value/100:100/R.value
 const peak=p?.02*R.value:10000/R.value,value=peak*gain(x,q),unit=p?' V':' mA'
 return {q,value,unit,edges:band(q).map(v=>n(v*1000)),art:[tank(p,n(value)+unit,p?2:value/100),response(q,x,peak,p?'U / V':'I / mA')]}
})
</script>
<template>
<StudyPanel title="扫频实验 · 找到半功率点" note="先调频率，再回到峰顶改变电阻。曲线纵轴随峰值缩放，比较绝对大小请读表。导线上往复的点只示意交流。">
 <div class="actions"><button v-for="(s,i) in ['RLC 串联谐振（电压谐振）','G-L-C 并联谐振（电流谐振）']" :key="s" :aria-pressed="par===!!i" @click="select(!!i)">{{s}}</button></div>
 <div class="study-grid"><div v-for="(pic,i) in d.art" :key="i" class="study-art" v-html="pic"/></div>
 <div class="knobs">
 <label>f = {{f}} Hz<input type="range" min="100" max="2100" v-model.number="f"></label>
 <label>R = {{R}} Ω<input type="range" :min="par?200:5" :max="par?2000:50" :step="par?10:1" v-model.number="R"></label>
 </div>
 <div class="actions"><button @click="f=1000">回到 f₀ = 1 kHz</button></div>
 <div class="results">
 <b>{{par?'U = Iₛ / |Y|':'I = U / |Z|'}} = {{n(d.value)}}{{d.unit}}</b> · {{f===1000?'纯阻性':(f>1000)!==par?'感性':'容性'}}<br>
 Q = {{par?'R / 100':'100 / R'}} = {{n(d.q)}}，BW = 1000 / Q = {{n(1000/d.q)}} Hz<br>
 半功率点 {{d.edges.join(' ～ ')}} Hz
 </div>
 <div v-if="!par && f===1000" role="alert" class="danger">过电压击穿警告 · U<sub>L</sub> = U<sub>C</sub> = Q · U = {{n(d.q*10)}} V（有效值）。请核对元件耐压。</div>
</StudyPanel>
</template>
<style scoped>
.danger{margin-top:10px;padding:12px;border:2px solid #e5484d;border-radius:8px;background:#e5484d18;color:var(--vp-c-danger-1);font-weight:700}
</style>

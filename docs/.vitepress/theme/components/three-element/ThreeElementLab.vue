<script setup lang="ts">
import {computed,ref,onBeforeUnmount} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {f} from '../circuit-study/drawing'
import {cases,model,schematic,curve} from './response'
const mode=ref(2), R=ref(4),size=ref(500),E=ref(12),start=ref(4),k=ref(1)
const s=computed(()=>model(mode.value,R.value,size.value,E.value,start.value))
let timer:ReturnType<typeof setInterval>|undefined
function stop(){clearInterval(timer)}
function seek(v:number){stop();k.value=v}
function preset(i:number){
 mode.value=i; R.value=4;size.value=i===3?8:500;E.value=i===3?3:12;start.value=i===0?12:4;seek(1)
}
function run(){
 seek(-.5)
 timer=setInterval(()=>{k.value=Math.round((k.value+.05)*100)/100;if(k.value>=5)stop()},55)
}
onBeforeUnmount(stop)
</script>
<template>
 <StudyPanel title="换路实验 · 沿曲线追踪工作点" note="开关从上触点拨向下触点。RC 上触点预置初压，RL 上触点让恒流源旁路。蓝点读当前状态，橙点读切线交点。横轴按 τ 缩放，改变元件后请比较毫秒刻度。">
  <div class="actions"><button v-for="(name,i) in cases" :key="name" :aria-pressed="mode===i" @click="preset(i)">{{name}}</button></div>
  <div class="knobs">
   <label>R = {{R}} Ω<input type="range" min="1" max="20" v-model.number="R"></label>
   <label>{{s.rl?'L':'C'}} = {{size}} {{s.rl?'mH':'μF'}}<input :key="String(s.rl)" type="range" :min="s.rl?1:100" :max="s.rl?40:1000" :step="s.rl?1:50" v-model.number="size"></label>
   <label v-if="mode">激励 {{E}} {{s.unit}}<input :key="mode" type="range" min="1" :max="s.rl?6:20" v-model.number="E"></label>
   <label v-if="mode===0||mode===2">初压 {{start}} V<input type="range" min="1" max="18" v-model.number="start"></label>
  </div>
  <div class="study-grid"><div class="study-art" v-html="schematic(s,k)"></div><div class="study-art" v-html="curve(s,k)"></div></div>
  <div class="actions"><button @click="run">回放换路</button><button v-for="n in [0,1,3,5]" :key="n" :aria-pressed="k===n" @click="seek(n)">{{n?n+'τ':'0⁺'}}</button></div>
  <label>观察时刻 {{k<0?'换路前':f(k*s.tau)+' ms'}}<input type="range" min="-.5" max="5" step=".05" v-model.number="k" @input="stop"></label>
  <div class="results">
   <div>τ = {{s.rl?'L / R':'RC'}} = <b>{{f(s.tau)}} ms</b>，初始斜率 = {{f((s.end-s.initial)/s.tau)}} {{s.unit}}/ms</div>
   <div>{{s.rl?'iₗ':'u꜀'}}(t) = {{s.end}} + ({{s.initial-s.end}}) exp(−t / {{f(s.tau)}} ms)</div>
   <div>当前 <b>{{f(k<0?s.initial:s.value(k))}} {{s.unit}}</b><span v-if="k>=0 && s.initial!==s.end"> · 剩余差值占初始差值的 {{f(100*Math.exp(-k))}}%</span></div>
  </div>
 </StudyPanel>
</template>

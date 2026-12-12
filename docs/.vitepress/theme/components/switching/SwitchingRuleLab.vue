<script setup lang="ts">
import {computed,onBeforeUnmount,ref} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {f} from '../circuit-study/drawing'
import {state,circuit,waves} from './switch'
const rc=ref(true), E=ref(12), R=ref(4),initial=ref(4),size=ref(500),k=ref(0)
const s=computed(()=>state(rc.value,E.value,R.value,initial.value,size.value))
const d=computed(()=>s.value.sample(0))
const cases=['电容初始有压','电容零状态','电感初始有流','电感零状态']
let timer:ReturnType<typeof setTimeout>|undefined
function stop(){clearTimeout(timer)}
function seek(n:number){stop();k.value=n}
function preset(n:number){
  seek(0);rc.value=n<2; initial.value=n%2?0:rc.value?4:1
  E.value=12;R.value=4;size.value=rc.value?500:8
}
function replay(){
  seek(-.5)
  function tick(){
    k.value=Math.round((k.value+.05)*100)/100
    if(k.value<5) timer=setTimeout(tick,40)
  }
  timer=setTimeout(()=>{k.value=0;timer=setTimeout(tick,1200)},950)
}
onBeforeUnmount(stop)
</script>
<template>
  <StudyPanel title="拨动双掷开关 · 截住换路瞬间" note="开关先接上触点，后接下触点。预置源按给定初值反算，换路前已达到直流稳态。蓝线表示连续状态量，橙线表示另一变量。虚线竖段标出跃变，两图纵轴分别定标。回放放慢了时间，在 0⁺ 暂停约一秒。">
    <div class="actions">
      <button v-for="(name,n) in cases" :key="n" :aria-pressed="(n<2)===rc && (n%2===1)===(initial===0)" @click="preset(n)">{{name}}</button>
    </div>
    <div class="knobs" @input="stop">
      <label>新电源 {{E}} V<input type="range" min="0" max="18" v-model.number="E"></label>
      <label>电阻 {{R}} Ω<input type="range" min="1" max="10" v-model.number="R"></label>
      <label>初值 {{initial}} {{rc?'V':'A'}}<input type="range" min="0" :max="rc?16:4" :step="rc?1:.25" v-model.number="initial"></label>
      <label>{{rc?'电容':'电感'}} {{size}} {{rc?'μF':'mH'}}<input :key="String(rc)" type="range" :min="rc?100:1" :max="rc?1000:20" :step="rc?100:1" v-model.number="size"></label>
    </div>
    <div class="actions">
      <button @click="replay">回放换路</button>
      <button :aria-pressed="k<0" @click="seek(-.5)">0⁻ 换路前</button>
      <button :aria-pressed="k===0" @click="seek(0)">0⁺ 瞬间等效</button>
      <button :aria-pressed="k===1" @click="seek(1)">经过 1τ</button>
    </div>
    <div class="study-grid">
      <div class="study-art" v-html="circuit(s,k)"></div>
      <div class="study-art" v-html="waves(s,k)"></div>
    </div>
    <label>{{k<0?'换路前稳态':k===0?'换路瞬间 0⁺':'t = '+f(k*s.tau)+' ms · '+k+'τ'}}
      <input type="range" aria-label="观察时刻" min="-.5" max="5" step=".05" v-model.number="k" @input="stop">
    </label>
    <div class="results" aria-live="polite">
      <template v-if="rc">
        <div>u꜀(0⁺) = u꜀(0⁻) = <b>{{initial}} V</b>，i꜀(0⁻) = 0 A</div>
        <div>i꜀(0⁺) = ({{E}} − {{initial}}) / {{R}} = <b>{{f(d.i)}} A</b>，τ = RC = {{f(s.tau)}} ms</div>
      </template>
      <template v-else>
        <div>iₗ(0⁺) = iₗ(0⁻) = <b>{{initial}} A</b>，uₗ(0⁻) = 0 V</div>
        <div>uₗ(0⁺) = {{E}} − {{R}} × {{initial}} = <b>{{f(d.u)}} V</b>，τ = L/R = {{f(s.tau)}} ms</div>
      </template>
      <div>初始斜率 {{rc?'i꜀ / C':'uₗ / L'}} = {{f((s.end-initial)/s.tau)}} {{rc?'V/ms':'A/ms'}}。{{s.end===initial?'已经处于新稳态。':s.end>initial?'储能增加。':'储能减少，注意负读数。'}}</div>
    </div>
  </StudyPanel>
</template>

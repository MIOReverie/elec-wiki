<script setup lang="ts">
import { computed,ref } from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {f} from '../circuit-study/drawing'
import {modes,network,powerCurve,solve} from './power'
const mode=ref(0), e=ref(12), j=ref(1), rl=ref(6)
const d=computed(()=>solve(mode.value,e.value,j.value,rl.value))
const parts=computed(()=>[1,2].map(k=>solve(k,e.value,j.value,rl.value).i))
</script>
<template>
  <StudyPanel title="逐源拆解与负载匹配" note="左上箭头读数以向右为正，负号表示倒流。曲线按当前源组合的峰值缩放，橙点表示最大功率，蓝点表示实际负载。下方叠加验算始终列出完整双源结果。">
    <div class="actions">
      <button v-for="(name,k) in modes" :key="name" :aria-pressed="mode===k" @click="mode=k">{{name}}</button>
      <button @click="rl=2">匹配 2 Ω</button>
    </div>
    <div class="knobs">
      <label>电压源 {{e}} V<input type="range" min="3" max="18" v-model.number="e" :disabled="mode===2"></label>
      <label>电流源 {{j}} A<input type="range" min=".5" max="3" step=".25" v-model.number="j" :disabled="mode===1"></label>
      <label>负载 {{rl}} Ω<input type="range" min=".25" max="12" step=".25" v-model.number="rl"></label>
    </div>
    <div class="study-grid">
      <div class="study-art" v-html="network(mode,e,j,rl,false,true)"></div>
      <div class="study-art" v-html="powerCurve(d.oc,rl)"></div>
    </div>
    <div class="results" aria-live="polite">
      <div>Rₑq = 6 ∥ 3 = 2 Ω，Uₒ꜀ = 2 × ({{d.E}} / 6 + {{d.J}}) = <b>{{f(d.oc)}} V</b></div>
      <div>Iₗ = {{f(d.oc)}} / (2 + {{rl}}) = {{f(d.i)}} A，Pₗ = Iₗ² Rₗ = <b>{{f(d.p)}} W</b></div>
      <div>峰值 Uₒ꜀² / 8 = {{f(d.max)}} W · {{rl===2?'已匹配':rl<2?'增大负载电阻可提高功率':'减小负载电阻可提高功率'}}</div>
      <div>双源验算 · ({{f(parts[0])}} + {{f(parts[1])}})² × {{rl}} ≈ {{f((parts[0]+parts[1])**2*rl)}} W</div>
      <div>误加两次功率会漏掉 2I′I″Rₗ = {{f(2*parts[0]*parts[1]*rl)}} W</div>
    </div>
  </StudyPanel>
</template>

<script setup lang="ts">
import {computed,ref} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {target,full,compensate,wiring,power} from './factor'
import {round as n} from './ac'
const c=ref(0)
const d=computed(()=>compensate(c.value))
const presets=[0,target(.95),full,1.5*full]
const names=['未补偿','补到 0.95','完全补偿','过补偿']
</script>
<template>
 <StudyPanel title="电动机支路 · 观察两只电流表" note="仿真固定负载端电压。电容为零时移去补偿支路。运动点慢放交流往复，三条支路按各自相位运动。下方使用 0.2 Ω 往返线路电阻单独估算馈线损耗，功率三角形只计负载端。">
  <div class="actions"><button v-for="(name,i) in names" :key="name" :aria-pressed="c===presets[i]" @click="c=presets[i]">{{name}}</button></div>
  <label>并联补偿电容 C = {{n(c)}} μF · 完全补偿 {{n(full)}} μF
   <input type="range" min="0" :max="2*full" step="any" v-model.number="c">
  </label>
  <div class="study-grid"><div class="study-art" v-html="wiring(d)"></div><div class="study-art" v-html="power(d)"></div></div>
  <div class="results" aria-live="polite">
   <div>负载 Iᵣₗ = 10 A · 电容 I꜀ = {{n(d.ic)}} A · 电源 I = S/U = <b>{{n(d.I)}} A</b></div>
   <div>Q꜀ = ωCU² = {{n(d.qc)}} var，Q = 1760 − {{n(d.qc)}} = {{n(d.q)}} var</div>
   <div>S = √(P² + Q²) = {{n(d.S)}} VA，cos φ = P/S = <b>{{d.pf.toFixed(4)}}</b></div>
   <div>线路压降幅值 IR · 2 → {{n(d.drop)}} V　铜损 I²R · 20 → {{n(d.loss)}} W</div>
   <strong :style="{color:d.q<0?'var(--study-accent)':'var(--vp-c-brand-1)'}">{{d.q<0?'过补偿 · 总电流已超前，继续加电容会使电流回升。':d.q===0?'无功抵消 · 电源电流达到最小值 6 A。':'感性滞后 · 仍有 '+n(d.q)+' var 由电源提供。'}}</strong>
  </div>
 </StudyPanel>
</template>

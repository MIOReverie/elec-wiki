<script setup lang="ts">
import {ref,computed} from 'vue'
import StudyPanel from '../circuit-study/StudyPanel.vue'
import {measure,fmt,wiring,phasors,bars} from './wattmeters'
const phi=ref(75),positive=ref(false)
const d=computed(()=>measure(phi.value,positive.value))
const presets=[
 {v:0,label:'纯阻性 φ=0° · 两表等读'},
 {v:60,label:'临界点 φ=60° (cosφ=0.5) · 一表归零'},
 {v:75,label:'深感性 φ=75° · 出现负读数反转'}
]
</script>
<template>
<StudyPanel title="两瓦特表法 · 公共端 C" note="固定线电压 380 V、线电流 10 A，只改变对称负载阻抗角。星号是同名端。按表号读右图，两组相量各以本相电压为零度。负功率柱向左，Σ 是两表的代数和。">
<div class="actions">
<button v-for="p of presets" :key="p.v" :aria-pressed="phi===p.v" @click="phi=p.v">{{p.label}}</button>
</div>
<div class="actions">
<button v-for="(name,i) in ['A → C → B · 逆序','A → B → C · 正序']" :key="name" :aria-pressed="positive===!!i" @click="positive=!!i">{{name}}</button>
</div>
<label>φ = {{phi}}° · {{phi<0?'容性超前':phi===0?'纯阻性':phi===90?'纯感性':'感性滞后'}} · cosφ = {{Math.cos(phi*Math.PI/180).toFixed(3)}}
<input type="range" min="-60" max="90" step="1" v-model.number="phi">
</label>
<div class="study-grid">
<div class="study-art" v-html="wiring('C',d)"/>
<div class="study-art"><div v-html="phasors(d)"/><div v-html="bars(d)"/></div>
</div>
<div v-if="phi>60" role="alert" class="reverse">注意：需反接电压线圈或读负值。{{positive?'W₂':'W₁'}} 的夹角超过 90°。数字表保留负号，指针表若需换接，应先断电并按仪表说明操作，换接后的正读数要取负。</div>
<div class="results" aria-live="polite">
<div v-for="(p,i) in d.watts" :key="i">
P{{i?'₂':'₁'}} = 380 × 10 × cos({{d.angles[i]}}°) = <strong :class="{neg:p<0}">{{fmt(p)}} W</strong>
</div>
<b>P = P₁ + P₂ = √3 × 380 × 10 × cos({{phi}}°) = {{fmt(d.total)}} W</b><br>
Q = √3 × {{positive?'(P₁ − P₂)':'(P₂ − P₁)'}} = {{fmt(d.q)}} var<br>
S = √3 × 380 × 10 = {{fmt(Math.sqrt(3)*3800)}} VA
</div>
</StudyPanel>
</template>
<style scoped>
.reverse{padding:10px 14px;margin:10px 0;border:2px solid #e5484d;background:#e5484d15;border-radius:8px}
.reverse,.neg{color:var(--vp-c-danger-1);font-weight:700}
</style>

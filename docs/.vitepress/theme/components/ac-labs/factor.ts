import {a,amber,blue,dot,ink,line,mark,r,seg,svg,t,trace,wire} from '../circuit-study/drawing'
import {acDots,guide,m,round as n,triangle,vector} from './ac'
const U=220,omega=100*Math.PI, QL=1760,P=1320
export const target=(pf:number)=>(QL-P*Math.tan(Math.acos(pf)))*1e6/(omega*U*U)
export const full=target(1)
export function compensate(c:number){
 const qc=omega*c*1e-6*U*U,q=Math.abs(QL-qc)<1e-7?0:QL-qc
 const S=Math.hypot(P,q),I=S/U,phi=Math.atan2(q,P)
 return {c,q,qc,S,I,ic:qc/U,pf:P/S,phi,loss:I*I*.2,drop:I*.2}
}
type Data=ReturnType<typeof compensate>
export function wiring(d:Data,live=true,wrong=false){
 const cap=d.c>0
 let g=t(195,17,wrong?'误接 · 串联改变工作点':live?'负载端 220 V · 50 Hz':cap?'并联补偿后':'补偿前',blue,15)+
  seg('sourceAC',31,75,31,231)+wire(31,75,63,75)+m(85,75,'A')+wire(107,75,171,75)+wire(31,231,171,231)+
  (wrong?seg('capacitor',171,75,290,75,{label:'C'}):wire(171,75,290,75))+
  m(312,75,'A')+wire(334,75,350,75)+r(350,75,350,153,'R')+seg('inductor',350,153,350,231,{label:'L'})+
  wire(171,231,350,231)+t(86,48,wrong?'I':n(d.I)+' A',blue)+t(312,48,wrong?'I':'10 A',blue)+
  t(79,151,'220 V')+t(291,154,'R = 13.2 Ω')+t(291,181,'Xₗ = 17.6 Ω')
 if(cap&&!wrong)g+=dot(171,75)+dot(171,231)+wire(171,75,171,93)+wire(171,93,190,93)+m(212,93,'A')+
  wire(234,93,241,93)+wire(241,93,241,122)+wire(241,122,171,122)+seg('capacitor',171,122,171,231)+
  t(203,147,n(d.ic)+' A',amber,12)+t(119,201,n(d.c)+' μF',amber,12)
 if(live)g+=acDots('M31 126V75H61 M109 75H171 M171 231H31V181',d.I,-d.phi)+
  acDots('M171 75H287 M335 75H350V87 M350 140V165 M350 219V231H171',10,-Math.atan2(8,6))+
  acDots('M171 75V93H189 M235 93H241V122H171V151 M171 201V231',d.ic,Math.PI/2)
 return svg(392,264,g+t(196,250,wrong?'两只表串在同一条支路':'电源电流与负载电流分别测量',amber))
}
export function power(d:Data){
 const h=d.q*.061
 return svg(360,302,t(180,17,'功率三角形 · 固定标尺',blue,15)+
  guide('M47 33V267 M28 151H320 M127.52 43.64V258.36')+
  triangle(47,151,80.52,h,['P','Q','S'])+
  t(254,72,'P = 1320 W')+t(254,101,'Q = '+n(d.q)+' var',amber)+t(254,130,'S = '+n(d.S)+' VA',blue)+
  t(254,181,'φ = '+n(d.phi*180/Math.PI)+'°')+t(254,210,'cos φ = '+d.pf.toFixed(4),blue)+
  t(180,284,d.q===0?'完全补偿 · S 与 P 重合':d.q>0?'感性 · 电流滞后':'过补偿 · 电流超前',amber,14))
}
function currents(d:Data){
 const y=64+d.q/U*15
 return svg(342,243,t(171,18,'电流相量 · 电压向右',blue,14)+a(41,64,303,64,ink)+t(315,64,'U')+
  guide('M131 64V184')+vector(41,64,131,184,ink)+vector(131,184,131,y,amber)+
  vector(41,64,131,y,blue)+t(75,155,'Iᵣₗ')+t(184,144,'I꜀ '+n(d.ic)+' A',amber)+
  t(237,94,'I '+n(d.I)+' A',blue)+t(171,222,'同相分量 6 A · 始终不变'))
}
function exchange(){
 return svg(356,262,t(178,18,'瞬时功率 p(t) / W',blue,15)+
  a(39,138,334,138,ink)+a(39,204,39,35,ink)+
  line('M39 98.4H323',amber,1.5,'5 4')+
  line(trace(k=>39+70*k,k=>138-.03*(1320+2200*Math.cos(Math.PI*k-Math.atan2(4,3))),4),blue,2.4)+
  t(202,83,'平均 1320 W',amber)+t(26,138,'0')+t(324,157,'t')+
  t(174,202,'低于零线 · 能量返还电源',blue)+t(175,234,'一个电压周期内起伏两次'))
}
function economy(){
 const x=(v:number)=>42+v*2.32
 const saving=(v:number)=>20-compensate(v).loss
 const y=(v:number)=>183-9*v
 const p=target(.9),q=target(.95)
 return svg(365,251,t(182,17,'固定负载 · 馈线节省的铜损 / W',blue,14)+
  '<rect x="'+x(p)+'" y="40" width="'+(x(q)-x(p))+'" height="143" fill="'+blue+'" stroke="none" opacity=".12"/>'+
  a(42,183,343,183,ink)+a(42,183,42,33,ink)+
  line(trace(x,v=>y(saving(v)),full),blue,2.5)+line(trace(x,v=>y(v*.065),full),amber,2,'5 3')+
  [0,p,q,full].map((v,j)=>mark(x(v),y(saving(v)),blue)+t(x(v),200,['0','74','87','116'][j])).join('')+
  t(229,43,'0.90 至 0.95',blue)+t(315,220,'C / μF')+t(133,158,'示例成本折算',amber)+
  t(182,236,'接近完全补偿时，曲线斜率趋零'))
}
export const figures={
 meaning:{title:'功率三角形与每周波的能量往返',art:[power(compensate(0)),exchange()],note:'先读水平有功和竖直无功，再看瞬时功率曲线。曲线高于零时负载吸收能量，低于零时向电源返还能量。一个周期的有符号面积除以周期才是 P。Q 描述交换规模，不能当作消耗掉的瓦数。'},
 parallel:{title:'补偿前后 · 支路电流按相量相加',art:[wiring(compensate(0),false),currents(compensate(0)),wiring(compensate(target(.95)),false),currents(compensate(target(.95)))],note:'按顺序先读未补偿的一对图，再读补偿到 0.95 的一对图。向下的原负载无功电流是 8 A，电容向上抵消约 6.03 A。水平边仍为 6 A，蓝色总电流缩短。'},
 cost:{title:'继续加电容 · 每增加一微法还能省多少？',art:[economy()],note:'蓝线是相对未补偿工况节省的线路铜损。阴影覆盖 0.90 到 0.95，橙虚线假设每微法的年化成本折算为 0.065 W 等价支出。看两线的竖直差衡量示例净收益，实际价格和运行小时数会改变最优点。'},
 connection:{title:'接线辨析 · 并联补偿与误串联',art:[wiring(compensate(target(.95)),false),wiring(compensate(target(.95)),false,true)],note:'正确图中电容跨接在负载供电的同一对节点上，电流可在分叉处分流。误接图中只有一条电流路径，电容会改变负载端电压和电流，甚至产生串联谐振。'}
}

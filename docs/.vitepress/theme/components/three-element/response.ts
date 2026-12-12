import {a,amber,blue,dot,f,flow,ground,ink,line,mark,node,r,seg,src,svg,t,trace,wire} from '../circuit-study/drawing'
export const cases=['RC 零输入放电','RC 零状态充电','RC 全响应','RL 电流激励响应']
export function model(mode:number,R:number,size:number,E:number,start:number){
  const rl=mode===3, end=mode===0?0:E, initial=mode===0||mode===2?start:0
  const tau=rl?size/R:R*size/1000
  const value=(k:number)=>end+(initial-end)*Math.exp(-k)
  return {rl,R,size,end,initial,tau,value,unit:rl?'A':'V'}
}
type Model=ReturnType<typeof model>
export function schematic(s:Model,k:number){
  const {rl,R,size,end,initial,value}=s, pre=k<0
  const v=pre?initial:value(k), i=pre?0:rl?end-v:(end-v)/R
  const y=pre?57:109
  let g=t(185,17,pre?'0⁻ · 旧稳态':'0⁺ 起 · '+f(k*s.tau)+' ms',blue,15)+
    wire(36,207,285,207)+ground(191,207)+(rl?"":dot(106,207))+
    node(130,57)+node(130,109)+t(160,45,'S',amber)
  if(rl){
    g+=src(36,83,207,end+' A',true)+wire(36,83,106,83)+dot(106,83)+wire(106,83,130,y)+
      wire(130,57,350,57)+wire(350,57,350,207)+wire(285,207,350,207)+dot(285,207)+
      wire(130,109,285,109)+r(213,109,213,207,R+' Ω',-33)+dot(213,109)+dot(213,207)+
      seg('inductor',285,109,285,207,{label:size+' mH'})+a(261,131,261,183)+
      flow('M36 118V83H106 M213 207H36V171',end)+flow(pre?'M106 83L130 57H350V207H213':'M106 83L130 109H213',end)+flow('M213 112V131 M213 185V207',i)+flow('M213 109H285V130 M285 185V207H213',v)
  }else{
    g+=(initial?src(36,57,207,initial+' V'):wire(36,57,36,207))+wire(36,57,130,57)+
      (end?src(106,109,207,end+' V'):wire(106,109,106,207))+wire(106,109,130,109)+
      wire(130,y,162,83)+dot(162,83)+r(162,83,285,83,R+' Ω')+
      seg('capacitor',285,83,285,207,{label:size+' μF'})+a(260,117,260,174)+
      flow('M106 130V109H130L162 83H196 M251 83H285V119 M285 173V207H106V184',i)
  }
  return svg(370,271,g+t(185,252,rl?'iₗ = '+f(v)+' A     uₗ = '+f(i*R)+' V':'u꜀ = '+f(v)+' V     i꜀ = '+f(i)+' A',blue,15))
}
export function curve(s:Model,k:number){
  const {initial:p,end:q,tau,value,unit}=s
  // Round the time window upward so the full 5τ interval always remains visible.
  const quantum=10**Math.floor(Math.log10(5*tau))/2
  const span=Math.ceil(5*tau/quantum-1e-10)*quantum
  const x=(n:number)=>46+285*n*tau/span, y=(v:number)=>190-128*v/(s.rl?6:20)
  const j=Math.max(k,0)
  return svg(370,271,t(185,16,'初值 '+p+' '+unit+'    终值 '+q+' '+unit+'    τ = '+f(tau)+' ms',blue,14)+
    '<rect x="'+x(3)+'" y="38" width="'+(x(5)-x(3))+'" height="152" stroke="none" fill="'+blue+'" opacity=".09"/>'+
    a(46,190,46,32,ink)+a(46,190,355,190,ink)+t(21,36,unit)+t(24,62,s.rl?'6':'20')+t(24,190,'0')+
    line('M46 '+y(p)+'H331',ink,1,'2 5')+line('M46 '+y(q)+'H331',amber,1.6,'5 4')+
    line('M46 '+y(p)+'L'+x(1)+' '+y(q)+'V190',amber,1.7,'4 3')+mark(x(1),y(q))+
    line(trace(x,n=>y(value(n)),span/tau),blue,2.8)+line('M'+x(j)+' 190V'+y(value(j)),blue,1,'3 3')+
    mark(46,y(p),blue)+mark(x(j),y(value(j)),blue)+
    t(x(4),45,'3τ 至 5τ',blue)+[0,1,2,3,4,5].map(n=>t(x(n),208,n?f(n*tau):'0',ink,11)).join('')+
    t(185,232,p===q?'初终值相等 · 全程水平':'橙色切线与终值线交于 τ',amber)+t(185,253,'时间 / ms · 每格 τ · 5τ = '+f(5*tau)+' ms'))
}
function port(rl:boolean){
  return svg(317,220,t(158,19,rl?'RL · 电流源开路':'RC · 电压源短接',blue,15)+
    (rl?wire(40,62,40,91)+node(40,91)+node(40,136)+wire(40,136,40,169)+wire(40,62,147,62):wire(40,62,40,169)+r(40,62,147,62,'6 Ω'))+
    wire(147,62,257,62)+wire(40,169,257,169)+r(147,62,147,169,'3 Ω')+dot(147,62)+dot(147,169)+
    node(257,62)+node(257,169)+t(277,62,'a')+t(277,169,'b')+a(250,87,200,87)+t(243,117,rl?'移去 L':'移去 C',amber)+
    t(158,201,rl?'Rₑq = 3 Ω · τ = L / Rₑq':'Rₑq = 6 ∥ 3 = 2 Ω · τ = Rₑq C',blue))
}
function kick(protectedPath:boolean){
  return svg(330,227,t(165,18,protectedPath?'断开后 · 二极管续流':'断开后 · 无续流支路',blue,14)+
    src(36,69,185,'E')+seg('sw',36,69,164,69)+wire(36,185,164,185)+
    r(164,69,164,127,'R',-28)+seg('inductor',164,127,164,185,{label:'L',dx:-28})+
    a(190,100,190,158)+t(209,129,'iₗ',blue)+t(178,81,'−',amber)+t(178,175,'+',amber)+
    (protectedPath?wire(164,69,269,69)+wire(164,185,269,185)+seg('diode',269,69,269,185,{dir:-1,label:'D'})+a(244,154,244,99):
    line('M96 56l-6 -12 12 2 -3 -12',amber,2.5))+
    t(165,211,protectedPath?'线圈向下，二极管向上':'断口承受高电压',amber))
}
const axis=a(43,112,345,112,ink)+a(43,187,43,27,ink)
export const figures={
 sum:{title:'把全响应拆成两项 · 从 4 V 升到 12 V',art:[svg(375,242,axis+
  line('M43 40H332',amber,2,'6 3')+line(trace(n=>43+57*n,n=>112+48*Math.exp(-n),5),ink,2,'3 3')+
  line(trace(n=>43+57*n,n=>40+48*Math.exp(-n),5),blue,3)+t(21,40,'12')+t(21,88,'4')+t(21,160,'−8')+t(23,112,'0')+
  t(205,22,'稳态 12 V',amber)+t(207,77,'全响应 12 − 8 exp(−t/τ)',blue)+t(198,152,'暂态 −8 exp(−t/τ)')+t(335,131,'t')+
  t(187,213,'同一时刻相加 · 12 + (−8) = 4 V',blue,14))],note:'沿纵轴读起点，橙线固定在 12 V，黑白虚线从 −8 V 向零靠近。两条曲线纵坐标逐时刻相加得到蓝线。暂态为负只表示初值低于终值。'},
 port:{title:'换路后的网络 · 从空出的 a、b 向内看',art:[port(false),port(true)],note:'先移走储能元件，再把独立源置零。左图沿短路线追踪，6 Ω 的左端与 b 同点。右图左支路断开，只剩 3 Ω。箭头指向被测网络。'},
 jump:{title:'同一时间轴 · 电压连起来，电流跳上去',art:[svg(370,245,
  [0,1].map(j=>{const b=101+110*j;return a(25,b,345,b,ink)+line('M25 '+b+'H75',blue,3)+
  line(trace(n=>75+51*n,n=>b-60*(j?Math.exp(-n):1-Math.exp(-n)),5),j?amber:blue,2.7)+t(185,b-83,j?'i꜀ / A · 0 → 3，再衰减':'u꜀ / V · 0 连续上升到 12',j?amber:blue,14)}).join('')+
  line('M75 38V212',ink,1,'3 4')+line('M75 211V151',amber,2,'3 3')+mark(75,151)+t(75,230,'0')+t(325,231,'5τ'))],note:'12 V 经 4 Ω 给空电容充电。开关动作前后，蓝线都从零出发。橙线在右极限取 3 A，随后衰减。这里是有限阶跃，虚线并不代表无限高的冲激。'},
 fly:{title:'断电后的 RL · 电流需要返回路径',art:[kick(false),kick(true)],note:'沿线圈向下的原电流方向追踪。没有回路时，寄生参数决定尖峰。右图二极管阴极接线圈上端，正常供电时反偏，断开后由下向上导通，与线圈构成闭合路径。'}
}

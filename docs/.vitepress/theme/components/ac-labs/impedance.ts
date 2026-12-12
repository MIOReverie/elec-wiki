import {a,amber,blue,dot,ink,line,r,seg,svg,t,wire} from '../circuit-study/drawing'
import {acDots,guide,m,round as n,triangle,vector,verticalMeter} from './ac'
export function series(R:number,L:number,C:number,U=100){
 const X=L-C,Z=Math.hypot(R,X),I=U/Z,phi=Math.atan2(X,R)*180/Math.PI
 return {R,L,C,U,X,Z,I,phi,ur:I*R,ul:I*L,uc:I*C,kind:X>0?'感性 · 电流滞后':X<0?'容性 · 电流超前':'阻性 · 串联谐振'}
}
type Data=ReturnType<typeof series>
export function circuit(d:Data,live=true){
 let g=t(186,17,'交流有效值 · 串联电流 '+n(d.I)+' A',blue,15)+
  seg('sourceAC',33,110,33,237)+wire(33,110,82,110)+wire(33,237,337,237)+wire(337,110,337,237)+
  verticalMeter(82,110,237)+dot(82,110)+dot(82,237)+t(126,175,d.U+' V',blue)+
  a(169,205,114,205)+t(185,205,'I',blue)
 const parts=['resistor','inductor','capacitor']
 parts.forEach((part,j)=>{
  const x=82+85*j
  g+=seg(part,x,110,x+85,110)+wire(x,110,x,62)+m(x+42.5,62,'V')+wire(x,62,x+20.5,62)+wire(x+64.5,62,x+85,62)+
   dot(x+85,110)+t(x+42.5,39,n([d.ur,d.ul,d.uc][j])+' V',amber)+t(x+42.5,135,['R','Xₗ','X꜀'][j]+' '+[d.R,d.L,d.C][j]+' Ω')
  if(j>0)g+=dot(x,62)
 })
 g+=wire(337,62,337,110)+t(253,174,'|Z| = '+n(d.Z)+' Ω',blue,15)+t(187,264,d.kind,amber,14)
 if(live)g+=acDots('M33 145V110H98 M151 110H182 M236 110H267 M321 110H337V237H33V202',d.I)
 return svg(374,281,g)
}
export function phasors(d:Data,compact=false){
 const sc=Math.min(202/d.R,77/Math.max(d.L,d.C,1))
 const x=45+d.R*sc, top=119-d.L*sc, tip=119-d.X*sc
 const w=Math.min(184/d.R,49/Math.max(Math.abs(d.X),1))
 const g=t(179,15,d.kind+'  '+n(d.phi)+'°',blue,14)+
  guide('M24 119H335 M45 32V202 M'+x+' '+top+'V'+Math.max(tip,119))+
  vector(45,119,x,119,ink)+vector(x,119,x,top,amber)+vector(x+12,top,x+12,tip,blue)+
  guide('M'+x+' '+tip+'h12')+vector(45,119,x,tip,blue)+
  (Math.abs(d.phi)>5?line('M65 119 A20 20 0 0 '+(d.X>0?0:1)+' '+(45+20*d.R/d.Z)+' '+(119-20*d.X/d.Z),blue,1.3):'')+
  t(18,119,'O')+t(179,216,'→ Uᵣ '+n(d.ur)+'    ↑ Uₗ '+n(d.ul)+'    ↓ U꜀ '+n(d.uc)+' V',ink,13)+
  t(179,237,'合成 U = '+d.U+' V · 电流 I 为水平参考',blue,14)+
  a(45,34,94,34,ink)+t(32,34,'I')+t(x+40,Math.max(47,top-6),'Uₗ',amber)+t(x+44,Math.min(197,Math.max(68,tip+18)),'U꜀',blue)
 return svg(360,compact?250:405,g+(compact?'':line('M15 253H345','var(--vp-c-divider)')+
   t(180,272,'阻抗 · '+n(d.Z)+' Ω    φ = '+n(d.phi)+'°',blue,14)+
   triangle(50,337,d.R*w,d.X*w,['R','X','|Z|'])))
}
function reciprocal(admit:boolean){
 return svg(318,210,t(159,20,admit?'Y = 0.12 − j0.16 S':'Z = 3 + j4 Ω',blue,15)+
 triangle(105,admit?60:153,66,admit?-88:88,admit?['G','B','|Y|']:['R','X','|Z|'])+
 t(159,189,admit?'−φ = −53.13° · 电纳为负':'φ = 53.13° · 电抗为正',amber))
}
function coil(){
 return svg(392,252,seg('sourceAC',33,77,33,206)+wire(33,77,61,77)+m(83,77,'A')+wire(105,77,132,77)+
  m(154,77,'W')+wire(176,77,211,77)+r(211,77,282,77,'R')+seg('inductor',282,77,351,77,{label:'L'})+
  wire(351,77,351,206)+wire(33,206,351,206)+dot(211,77)+dot(351,151)+wire(211,77,211,151)+
  wire(211,151,259,151)+m(281,151,'V')+wire(303,151,351,151)+
  wire(154,65,154,37)+wire(154,37,211,37)+wire(211,37,211,77)+wire(154,89,154,206)+dot(154,206)+
  t(82,49,'2 A',blue)+t(121,110,'120 W',blue)+t(281,178,'100 V',blue)+t(197,234,'50 Hz · 忽略仪表自身功耗',amber))
}
export const figures={
 comparison:{title:'同一条串联回路 · 三种相量关系',art:[circuit(series(30,60,20),false),phasors(series(30,60,20),true),phasors(series(30,20,60),true),phasors(series(30,60,60),true)],note:'先按电路图找出四只电压表。三张相量图固定 R 为 30 Ω，依次比较净电抗为 +40、−40、0 Ω 时合成箭头的位置。向下的容压箭头稍向右平移，虚线连接同高端点，便于辨认相反方向。'},
 reciprocal:{title:'取倒数后 · 模长取倒数，相角反号',art:[reciprocal(false),reciprocal(true)],note:'分别用电阻轴和电导轴作水平正轴。左图从原点向上合成，右图向下合成。纵边变号且两条直角边都要除以阻抗模的平方。两图的单位和标尺不同。'},
 coil:{title:'实际线圈 · 伏安法加功率表',art:[coil()],note:'沿上导线依次找到电流表和功率表电流线圈。功率表的上下引线是电压线圈，和 V 表一样跨在线圈两端。用瓦数找等效电阻，再用阻抗模求感抗。'}
}

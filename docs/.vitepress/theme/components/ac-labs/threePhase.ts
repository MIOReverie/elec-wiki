import {a,amber,blue,dot,ink,line,mark,r,seg,svg,t,trace,wire} from '../circuit-study/drawing'
import {acDots,guide,m,round as n,vector} from './ac'
const red='var(--vp-c-danger-1)', colors=[blue,amber,ink],names='ABC'
const angles=[0,-2*Math.PI/3,2*Math.PI/3]
const source=angles.map(h=>[220*Math.cos(h),220*Math.sin(h)])
export function solve(R:number[],broken:boolean){
 const g=R.reduce((s,v)=>s+1/v,0)
 const sum=[0,1].map(j=>source.reduce((s,u,i)=>s+u[j]/R[i],0))
 const offset=sum.map(v=>broken?v/g:0)
 const volts=source.map(([x,y])=>Math.hypot(x-offset[0],y-offset[1]))
 const current=broken?0:Math.hypot(...sum)
 return {R,broken,offset,volts,current,angle:current<1e-8?0:Math.atan2(sum[1],sum[0])}
}
type State=ReturnType<typeof solve>
export function wiring(d:State){
 let g=line('M22 44V225H151 M195 225H334V44')
 for(let i=0;i<3;i++){
  const y=44+65*i,u=d.volts[i]
  g+=seg('sourceAC',22,y,106,y)+wire(106,y,173,y)+r(173,y,267,y,'')+wire(267,y,334,y)+
  t(64,y-21,names[i],colors[i])+t(219,y-18,d.R[i]+' Ω')+t(299,y-18,n(u)+' V',u>242?red:colors[i],12)+
  dot(22,y)+dot(334,y)+acDots('M106 '+y+'H173',u/d.R[i],angles[i])
 }
 g+=t(22,246,'N')+t(334,246,'N′')
 if(d.broken)g+=line('M151 225l29 -17 M146 217l10 16 M190 217l10 16',red,3)+t(173,254,'断线 · Iɴ = 0 A',red)
 else g+=m(173,225,'A')+line('M334 225H195 M151 225H22',blue,2.5)+
 (d.current>1e-8?a(289,212,231,212)+acDots('M334 225H195 M151 225H22',d.current,d.angle):'')+t(174,254,'Iɴ = '+n(d.current)+' A',blue)
 return svg(356,270,g)
}
export function star(d:State){
 const [dx,dy]=d.offset,x=165+.49*dx,y=137-.49*dy
 let g=guide('M28 137H318 M165 22V248 M273 137L111 230V44Z')+t(317,124,'Re')+t(183,19,'Im')
 source.forEach(([u,v],i)=>{
 const X=165+.49*u,Y=137-.49*v
 g+=guide('M165 137L'+X+' '+Y)+vector(x,y,X,Y,colors[i])+t(X+(i?-16:16),Y,names[i],colors[i])
 })
 const moved=Math.hypot(dx,dy)>0.01
 g+=mark(165,137,ink)+t(165,155,moved?'N':'N = N′')
 if(moved)g+=vector(165,137,x,y,red)+mark(x,y,red)+t(x+10,y-15,'N′',red)
 return svg(356,270,g+t(175,258,'中性点位移 '+n(Math.hypot(dx,dy))+' V',moved?red:blue))
}
function waves(){
 let g=line('M20 94H335 M25 25V163')
 angles.forEach((h,i)=>{
 const x=25+210*i/3
 g+=line(trace(v=>25+210*v,v=>94-52*Math.cos(v*2*Math.PI+h),1.45),colors[i],2)+mark(x,42,colors[i])+t(x,20,names[i],colors[i])
 })
 return svg(350,182,g+t(130,170,'一周期 T')+t(307,112,'t')+guide('M25 147V154H235V147'))
}
function difference(delta:boolean){
 // 参考向量 100∠0°，被减向量 100∠±120°。
 const y=delta?122:151,Y=delta?209.47:63.53,z=2*y-Y
 return svg(355,282,t(177,17,delta?'Δ · Iᴀ = Iᴀʙ − Iᴄᴀ':'Y · Uᴀʙ = Uᴀ − Uʙ')+
 vector(115,y,216,y)+vector(115,y,64.5,z,amber)+vector(64.5,z,216,y,ink)+
 guide('M216 '+y+'L266.5 '+Y)+vector(115,y,266.5,Y,ink)+
 t(174,y+(delta?-14:17),delta?'Iᴀʙ':'Uᴀ',blue)+t(43,z+(delta?12:-10),delta?'Iᴄᴀ':'Uʙ',amber)+
 t(287,Y,delta?'Iᴀ':'Uᴀʙ')+t(235,y+(delta?12:-12),delta?'−30°':'+30°')+
 t(177,267,'两条平行箭头等长、同向'))
}
function deltaCircuit(){
 let g=wire(45,35,174,35)+wire(22,217,70,217)+wire(278,217,333,217)+a(69,35,113,35)
 for(const [x,y,X,Y] of [[174,35,70,217],[70,217,278,217],[278,217,174,35]])g+=r(x,y,X,Y,'')+dot(x,y)
 return svg(355,282,g+t(95,18,'Iᴀ')+t(185,25,'A')+t(61,237,'B')+t(287,237,'C')+a(128,75,99,126)+a(255,131,225,78,amber)+t(88,80,'Iᴀʙ',blue)+t(271,81,'Iᴄᴀ',amber))
}
export const figures={
 sequence:{title:'从峰值次序读出正序',art:[waves(),star(solve([100,100,100],false))],note:'时间向右，A、B、C 的正峰依次间隔 T/3。以 A 为实轴正向，相量逆时针旋转，B 在 −120°，C 在 +120°。看哪个先经过正实轴。'},
 y:{title:'Y 接 · 相电压相减得到线电压',art:[wiring(solve([110,110,110],false)),difference(false)],note:'左图 A、B 两线之间的电压以 B 为参考。右图从橙色 B 箭头尖端指向蓝色 A 尖端，再把所得箭头平移到共同起点，读出 +30°。'},
 delta:{title:'Δ 接 · 在 A 节点列电流方程',art:[deltaCircuit(),difference(true)],note:'沿箭头看，线电流和 CA 支路电流流入 A，AB 支路电流流出。右图以 AB 电流为零度，从 CA 尖端指向 AB 尖端，平移后落到水平线下方。'},
 neutral:{title:'中线保持连通 · 禁止单独熔断或开断',art:[false,true].map(b=>wiring(solve([20,800,1000],b))),note:'先找两个星点，再看中线电流表和红色故障断口。三根相线仍带电，断口使负载星点失去电位约束。比较右侧各相读数，断口代表事故，不能照图操作。'}
}

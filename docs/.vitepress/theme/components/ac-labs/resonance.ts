import {a,amber,blue,dot,ground,ink,line,mark,r,seg,svg,t,trace,wire} from '../circuit-study/drawing'
import {acDots,guide,m,round as n,verticalMeter} from './ac'

export function tank(par:boolean,reading='',current=0){
 const live=!!reading
 let g=t(177,16,par?'并联 · '+(live?'恒流 20 mA':'恒压测总电流'):'串联 · 恒压 10 V',blue)
 g+=seg(par&&live?'sourceI':'sourceAC',32,62,32,178,{dir:-1})+ground(32,178)
 if(par){
  g+=wire(32,178,310,178)+(live?wire(32,62,310,62)+verticalMeter(310,62,178):
   wire(32,62,50,62)+m(72,62,'A')+wire(94,62,310,62)+wire(310,62,310,77)+wire(310,163,310,178)+seg('capacitor',310,77,310,163))
  g+=r(115,62,115,178,'G')+seg('inductor',197,62,197,178,{label:'L'})
  if(live)g+=seg('capacitor',255,62,255,178,{label:'C'})
  else g+=t(286,120,'C')
  for(const x of live?[115,197,255]:[115,197])g+=dot(x,62)+dot(x,178)
  g+=t(live?294:75,live?36:92,reading||'I 最小',amber)+acDots('M32 62H115',current)
 }else g+=wire(32,62,51,62)+m(73,62,'A')+wire(95,62,110,62)+r(110,62,208,62,'R')+
 seg('inductor',208,62,306,62,{label:'L'})+seg('capacitor',306,62,306,178,{label:'C'})+wire(306,178,32,178)+t(73,90,reading||'I 最大',amber)+acDots('M306 178H32',current)
 return svg(355,222,g+t(190,206,par?'谐振时 Y = G，Iʟ 与 Iᴄ 抵消':'谐振时 Z = R，Uʟ 与 Uᴄ 抵消'))
}
export const gain=(x:number,q:number)=>1/Math.hypot(1,q*(x-1/x))
export function band(q:number){
 const b=.5/q,c=Math.hypot(1,b)
 return [c-b,c+b]
}
export function response(q:number,x=0,peak=1,unit=''){
 const [lo,hi]=band(q),X=(v:number)=>42+140*v,Y=(v:number)=>184-134*gain(v,q)
 const h=Y(lo)
 let g=t(180,15,unit?unit+' · 峰值 '+n(peak):'相对幅值 · Q = '+q,blue)+
 '<rect x="'+X(lo)+'" y="38" width="'+140/q+'" height="146" fill="'+blue+'" opacity=".14"/>'+
 line('M42 34V184H343')+guide('M42 '+h+'H340 M182 34V184')+t(20,h,unit?n(peak/Math.SQRT2):'0.707',ink,10)+t(21,50,unit?n(peak):'1',ink,11)+
 line(Array.from({length:841},(_,i)=>(i?'L':'M')+n(X(i/400))+' '+n(Y(i/400))).join(' '),blue,2.4)+mark(X(lo),h)+mark(X(hi),h)+t(182,32,'BW',amber)+t(182,201,unit?'1 kHz':'f₀')+t(321,201,unit?'2 kHz':'2f₀')+t(42,201,'0')
 if(x)g+=line('M'+X(x)+' 184V'+Y(x),amber)+mark(X(x),Y(x),'var(--vp-c-danger-1)')
 return svg(355,215,g)
}
function phase(par:boolean){
 const sign=par?-1:1
 return svg(350,180,t(176,16,(par?'并联':'串联')+' · 阻抗角 φ')+line('M25 86H330 M175 33V144')+
 line(trace(x=>25+150*x,x=>86-sign*35*Math.atan(3*(x-1/x)),2),blue,2.3)+t(83,61,par?'感性':'',amber)+t(266,61,par?'':'感性',amber)+
 t(par?266:83,110,'容性',amber)+t(175,160,'f₀')+t(60,160,'低频')+t(295,160,'高频')+mark(175,86))
}
function filter(high:boolean){
 return svg(350,274,t(175,15,high?'高通 · 取 R 两端':'低通 · 取 C 两端',blue)+seg('sourceAC',33,48,33,133)+
 seg(high?'capacitor':'resistor',33,48,200,48,{label:high?'C':'R'})+seg(high?'resistor':'capacitor',200,48,200,133,{label:high?'R':'C'})+
 wire(200,48,300,48)+verticalMeter(300,48,133)+wire(300,133,33,133)+dot(200,48)+dot(200,133)+ground(33,133)+
 line('M42 165V240H320')+guide('M42 178H320 M180 166V240')+line(high?'M55 230L180 178H305':'M55 178H180L305 230',blue,2.4)+
 mark(180,186)+t(23,178,'0')+t(22,230,'−20')+t(60,257,'0.1 f꜀')+t(180,257,'f꜀')+t(300,257,'10 f꜀')+t(high?254:106,208,'−3 dB',amber))
}
export const figures={
 dual:{title:'同一对 L、C，换个接法',art:[tank(false),tank(true)],note:'两图都固定电源电压。沿左图唯一通路走，LC 串联段等效短路，电阻仍限流。右图沿上下母线看，LC 并联部分等效开路，电源只承担电导支路的电流。'},
 width:{title:'峰值归一后比较选择性',art:[response(10),response(2)],note:'从纵轴 0.707 水平向右找两个橙点，再向频率轴投影。阴影宽度分别为中心频率的 10% 和 50%。归一化隐藏了实际峰高差异。'},
 phase:{title:'同一频率下，阻抗角符号相反',art:[phase(false),phase(true)],note:'横线表示电压与电流同相。曲线在上方，电压超前，呈感性。在下方则呈容性。并联图画的是阻抗角，读导纳角要反号。'},
 rc:{title:'交换取样元件，通带也换边',art:[filter(false),filter(true)],note:'从电压表反查输出端。下图横轴每格十倍频，纵轴为增益 dB。蓝色折线是渐近线，斜段每十倍频变化 20 dB。橙点才是实际截止响应。'}
}

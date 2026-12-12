import {amber,blue,dot,ink,line,r,seg,svg,t,trace,wire} from '../circuit-study/drawing'
import {guide,m,round as n,verticalMeter,acDots} from './ac'
const pi=Math.PI
export const names=['对称方波','三角波','半波整流','全波整流']
// 单位峰值。前两种用正弦项，整流波的偶次项用余弦。
export function coefficient(s:number,k:number){
 if(!k)return s<2?0:(s-1)/pi
 if(s===0)return k%2?4/(pi*k):0
 if(s===1)return k%2?8*(-1)**((k-1)/2)/(pi*k)**2:0
 return k%2?(k===1&&s===2?.5:0):-2*(s-1)/(pi*(k*k-1))
}
function target(s:number,x:number){
 const v=Math.sin(x)
 return [Math.sign(v),2*Math.asin(v)/pi,Math.max(0,v),Math.abs(v)][s]
}
export function wave(s:number,N:number){
 const X=(x:number)=>48+132*x/pi,Y=(y:number)=>100-52*y
 const sum=(x:number)=>Array.from({length:N+1},(_,k)=>coefficient(s,k)*(s>=2&&k!==1?Math.cos(k*x):k?Math.sin(k*x):1)).reduce((a,b)=>a+b)
 const curve=(fn:(x:number)=>number)=>Array.from({length:601},(_,i)=>{
 const x=(i/250-.2)*pi
 return (i?'L':'M')+n(X(x))+' '+n(Y(fn(x)))
 }).join(' ')
 return svg(360,197,t(180,14,names[s]+' · 直流至 '+N+' 次 / V',blue)+line('M22 100H340 M48 26V171')+
 guide(s?curve(x=>target(s,x)):'M22 152H48V48H180V152H312V48H339')+
 line(curve(sum),blue,2)+t(16,48,'1')+t(15,152,'−1')+t(48,184,'0')+t(180,184,'π')+t(312,184,'2π'))
}
export function spectrum(s:number,N=15){
 let g=t(180,14,names[s]+' · 直流绝对值与谐波峰值 / V')+line('M27 26V150H350')+guide('M27 60H350')+t(14,60,'1')
 for(let k=0;k<=15;k++){
 const h=Math.abs(coefficient(s,k))*90,x=39+k*20
 g+=t(x,165,String(k),ink,11)
 if(k<=N&&h)g+='<rect stroke="none" x="'+(x-5)+'" y="'+(150-h)+'" width="10" height="'+h+'" fill="'+(k?blue:amber)+'"><title>'+k+' 次 · '+coefficient(s,k).toFixed(4)+' V（带符号系数）</title></rect>'
 }
 return svg(360,175,g)
}
export function load(u:number){
 return svg(358,136,seg('sourceAC',30,32,30,108)+wire(30,32,62,32)+m(84,32,'A')+wire(106,32,300,32)+
 r(184,32,184,108,'10 Ω',32)+verticalMeter(300,32,108)+wire(300,108,30,108)+dot(184,32)+dot(184,108)+
 t(84,12,n(u*100)+' mA',blue)+t(300,15,u.toFixed(4)+' V',amber)+t(76,74,'u(t)')+acDots('M106 32H184',u*3))
}
function branch(k:number){
 let g=t(177,15,k?k+' 次 · 频率 '+k+'f₁':'直流 · 稳态',blue)+seg(k?'sourceAC':'sourceDC',31,56,31,130)+
 r(31,56,123,56,'R')+wire(310,56,310,130)+wire(310,130,31,130)
 g+=k?seg('inductor',123,56,215,56,{label:k+'ωL'})+seg('capacitor',215,56,310,56,{label:'1/('+k+'ωC)'}):
 wire(123,56,252,56)+wire(274,56,310,56)+dot(252,56)+dot(274,56)+t(169,39,'L 短接')+t(262,39,'C 开路')
 return svg(350,150,g+t(180,98,k?'I'+k+' = U'+k+' / |Z'+k+'|':'I₀ = 0',amber))
}
export const figures={
 sum:{title:'从平线到平顶 · 逐次保留奇次项',art:[0,1,3,5].map(k=>wave(0,k)),note:'灰虚线是目标。先看直流为零的水平线，再看基波。三次项压低正中央，五次项又抬起中央。每幅蓝线都保留上一步的全部分量。'},
 split:{title:'同一串联支路，分别求稳态电流',art:[0,1,3].map(branch).concat(svg(350,150,t(175,16,'正交合成 · 只含基波和三次时')+line('M48 124H272V44Z',blue,2)+t(153,138,'I₁')+t(293,86,'I₃')+t(132,68,'I = √(I₁² + I₃²)',amber)+line('M260 124V112H272'))),note:'先看直流等效，再沿两条交流回路逐项换算电抗。最后的直角三角形表示均方值相加，斜边是总有效值。它的倾角没有电流相位的含义。'},
 compare:{title:'同峰值、同原始频率下的频谱',art:[0,1,3].map(s=>spectrum(s)),note:'横轴是原始频率的倍数，0 栏为直流。比较第 3、5 栏，三角波比方波衰减快。全波整流后每半个原周期重复一次，第一根交流谱线落在 2。'}
}

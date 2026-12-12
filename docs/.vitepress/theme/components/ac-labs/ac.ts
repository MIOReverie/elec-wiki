import {meter} from '../../lib/schematic'
import {a,amber,blue,ink,line,mark,t,wire} from '../circuit-study/drawing'
export const m=(x:number,y:number,type:'A'|'V'|'W')=>meter(x,y,{type})
export function verticalMeter(x:number,top:number,bottom:number){
 const y=(top+bottom)/2
 return wire(x,top,x,y-12)+'<circle cx="'+x+'" cy="'+y+'" r="12"/>'+t(x,y,'V',ink,12)+wire(x,y+12,x,bottom)
}
export const round=(n:number)=>String(Number(n.toFixed(2)))
export const guide=(d:string)=>line(d,'var(--vp-c-text-2)',1,'4 4')
export function vector(x:number,y:number,X:number,Y:number,color=blue){
 const l=Math.hypot(X-x,Y-y)
 return l<.001?'':l<9?line('M'+x+' '+y+'L'+X+' '+Y,color,2):a(x,y,X,Y,color)
}
export function triangle(x:number,y:number,w:number,h:number,labels:string[]){
 const end=x+w, tip=y-h
 const theta=Math.atan2(-h,w),k=Math.min(29,w*.65)
 return vector(x,y,end,y,ink)+vector(end,y,end,tip,amber)+
  (Math.abs(h)<.001?line('M'+x+' '+y+'H'+end,blue,3):vector(x,y,end,tip))+
  (Math.abs(h)>1?line('M'+(x+k)+' '+y+' A'+k+' '+k+' 0 0 '+(h>0?0:1)+' '+(x+k*Math.cos(theta))+' '+(y+k*Math.sin(theta)),blue,1.4):'')+
  t(x+w/2,y+(h<0?-15:16),labels[0])+t(end+24,y-h/2,labels[1],amber)+
  t(x+w/2,y-h/2+(h<0?17:-16),labels[2],blue)+mark(end,tip,blue)
}
export function acDots(d:string,current:number,phase=0){
 if(Math.abs(current)<1e-7)return ''
 const length=2+8*Math.abs(current)/(2+Math.abs(current))
 return '<path d="'+d+'" fill="none" stroke="'+blue+'" stroke-width="3.3" stroke-dasharray="1 23"><animate attributeName="stroke-dashoffset" dur="2s" repeatCount="indefinite" values="'+Array.from({length:41},(_,i)=>round(-length*Math.sin(i*Math.PI/20+phase))).join(';')+'"/></path>'
}

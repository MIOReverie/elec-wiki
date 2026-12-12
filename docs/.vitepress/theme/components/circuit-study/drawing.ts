import { arrow, dot, ground, node, seg, svg, txt, wire } from '../../lib/schematic'
export { dot, ground, node, seg, svg, wire }
export const blue='var(--vp-c-brand-1)', amber='var(--study-accent)', ink='var(--vp-c-text-1)'
export const f=(n:number)=>String(Number(n.toFixed(3)))
export const t=(x:number,y:number,s:string,color=ink,size=13)=>txt(x,y,s,{color,size})
export const a=(x:number,y:number,X:number,Y:number,color=blue)=>'<g stroke="'+color+'" color="'+color+'">'+arrow(x,y,X,Y).replace('class="sf-solid"','fill="'+color+'" stroke="none"')+'</g>'
export function line(d:string,color=ink,width=1.6,dash=''){
  return '<path fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'" d="'+d+'"/>'
}
export function flow(d:string,i:number){
  if(Math.abs(i)<1e-9)return ''
  return '<path d="'+d+'" class="study-flow" style="animation-duration:'+f(1.6/(1+Math.abs(i)))+'s;animation-direction:'+(i<0?'reverse':'normal')+'"/>'
}
export const mark=(x:number,y:number,color=amber)=>'<circle cx="'+x+'" cy="'+y+'" r="4.5" stroke="var(--vp-c-bg)" fill="'+color+'"/>'
export const r=(x:number,y:number,X:number,Y:number,label:string,dx=17)=>seg('resistor',x,y,X,Y,{label,dx})
export const src=(x:number,y:number,Y:number,label:string,current=false,dx=19)=>seg(current?'sourceI':'sourceDC',x,y,x,Y,{label,dir:-1,dx})
export function dependent(x:number,y:number,Y:number,label:string,down=true){
  const m=(y+Y)/2
  return wire(x,y,x,m-21)+wire(x,m+21,x,Y)+line('M'+x+' '+(m-21)+'l17 21 -17 21 -17 -21Z')+
    a(x,m+(down?-11:11),x,m+(down?11:-11),ink)+t(x+43,m,label)
}
export function trace(x:(n:number)=>number,y:(n:number)=>number,max:number){
  return Array.from({length:161},(_,j)=>{const n=max*j/160;return (j?'L':'M')+f(x(n))+' '+f(y(n))}).join(' ')
}

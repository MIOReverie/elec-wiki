import {a,amber,blue,dot,ink,line,mark,r,seg,svg,t,wire} from '../circuit-study/drawing'
import {acDots,guide,vector} from './ac'

const red='var(--vp-c-danger-1)'
const rad=Math.PI/180
const cos=(x:number)=>Math.cos(x*rad)
const sin=(x:number)=>Math.sin(x*rad)
const clean=(x:number)=>Math.abs(x)<1e-10?0:x
export const fmt=(x:number)=>clean(x).toFixed(2)
export function measure(phi:number,positive=false){
 const shift=positive?-30:30
 const angles=[phi+shift,phi-shift]
 const watts=angles.map(x=>clean(3800*cos(x)))
 return {phi,shift,angles,watts,total:clean(watts[0]+watts[1]),q:clean(Math.sqrt(3)*3800*sin(phi))}
}
type State=ReturnType<typeof measure>

// 圆内上方是串入相线的电流线圈，下方细绕组由独立端子引出。
function meter(x:number,y:number,id:string){
 return '<g transform="translate('+x+' '+y+')"><circle cy="6" r="28"/>'+
 line('M-32 0H-15'+'a5 5 0 0 1 10 0'.concat(' ').repeat(3)+'H32',ink,3)+
 line('M-14 38V20H-12'+'a2 2 0 0 1 4 0 '.repeat(6)+'H14V38',ink,1.3)+
 t(0,8,id,ink,12)+t(-34,-9,'*',red,20)+t(-23,33,'*',red,20)+'</g>'
}
function anatomy(){
 return svg(366,260,seg('sourceAC',34,56,34,208)+wire(34,56,128,56)+meter(160,56,'W')+
 wire(192,56,310,56)+r(310,56,310,208,'Z')+wire(310,208,34,208)+
 line('M146 94V114H83V56 M174 94V208')+dot(83,56)+dot(174,208)+
 a(45,39,94,39)+t(68,24,'I')+t(176,15,'粗线少匝 · 串联',blue)+
 t(237,125,'细线多匝',amber)+t(237,145,'跨接电源',amber)+a(212,114,170,78,amber)+
 t(183,236,'*  电流流入端与电压参考正端',red))
}
export function wiring(common='C',d?:State){
 const phases='ABC'.replace(common,'')
 let g=t(190,15,'公共端 '+common+' · '+(d?'对称负载':'三相三线'),blue)
 const ys=[62,176,290]
 // 电压回线与中间相线交叉处画跨线桥。
 for(let i=0;i<2;i++){
  const x=i?209:91,y=ys[i],name=phases[i],c=i?amber:blue
  const p=d?.watts[i]
  g+=t(12,y,name)+wire(25,y,x-32,y)+meter(x,y,i?'W₂':'W₁')+wire(x+32,y,i?254:282,y)+
    line('M'+(x-14)+' '+(y+38)+'v9h-36V'+y)+dot(x-50,y)+
    line('M'+(x+14)+' '+(y+38)+(i?'V290':'V170a6 6 0 0 1 0 12V290'),c,2)+dot(x+14,290)+
    t(x+59,y+32,'U'+name+common,c)+t(x+46,y-18,'I'+name,c)+
    t(i?164:226,y+(i?79:58),p===undefined?'W'+(i+1)+' · I'+name+' / U'+name+common:fmt(p)+' W',p!==undefined&&p<0?red:c,15)
  if(d)g+=acDots('M'+(x+32)+' '+y+(i?'H254':'H282'),10,(i?4*d.shift-d.phi:-d.phi)*rad)
 }
 g+=t(12,290,common)+wire(25,290,350,290)+wire(282,62,350,62)+dot(350,176)+
 r(350,62,350,176,'')+r(350,176,350,290,'')+r(254,176,350,176,'')+
 t(324,119,'Z₁')+t(302,157,'Z₂')+t(324,233,'Z₃')
 return svg(378,330,g+t(188,315,d?'P = '+fmt(d.total)+' W':'有实点才连接 · 星点悬浮',ink,14))
}
function pair(i:number,d:State){
 const x=i?273:93,y=112,c=i?amber:blue,h=i?-d.shift:d.shift
 const pt=(l:number,v:number)=>[x+l*cos(v),y-l*sin(v)] as const
 const angle=d.angles[i]
 const arc=Math.abs(angle)<1?'':line('M'+pt(26,-d.phi).join(' ')+'A26 26 0 0 '+(angle>0?0:1)+' '+pt(26,h).join(' '),c,2)
 return t(x,15,i?'W₂ · B 相参考':'W₁ · A 相参考',c)+guide('M'+(x-62)+' '+y+'H'+(x+79))+
 vector(x,y,...pt(68,h),c)+vector(x,y,...pt(54,-d.phi),ink)+arc+
 t(...pt(88,h),i?'Uʙᴄ':'Uᴀᴄ',c,12)+t(x-47,86,i?'Iʙ':'Iᴀ',ink,12)+
 guide('M'+(x-38)+' 86L'+pt(39,-d.phi).join(' '))+
 t(x,189,'Δθ = '+angle+'°',Math.abs(angle)>90?red:c,14)
}
export function phasors(d:State){
 return svg(370,209,pair(0,d)+pair(1,d)+t(185,38,'虚线水平向右为各自相电压 · 细实箭头为电流',ink,12))
}
export function bars(d:State){
 let g=t(185,14,'有功功率 / W',ink)+guide('M135 25V146')+t(135,157,'0')
 ;[...d.watts,d.total].forEach((p,i)=>{
  const y=46+41*i,c=p<0?red:[blue,amber,ink][i]
  g+=t(16,y,['P₁','P₂','Σ'][i])+(p===0?'':line('M'+(135+Math.min(p,0)*.023)+' '+y+'h'+p*.023,c,13).replace('<path ','<path stroke-linecap="butt" '))+t(329,y,fmt(p),c,12)
 })
 return svg(370,170,g)
}
function curves(){
 const X=(v:number)=>40+3.1*v,Y=(v:number)=>180-121*v
 let g=line('M40 35V260 M40 180H347')+guide('M226 37V253 M319 37V253')+
 t(180,16,'读数 / (Uʟ Iʟ) · 感性负载')+t(21,59,'1')+t(17,240,'−0.5')+t(21,180,'0')
 for(const i of [0,1]){
  const c=i?amber:blue
  const y=(v:number)=>Y(cos(v+(i?-30:30)))
  g+=line(Array.from({length:91},(_,v)=>(v?'L':'M')+X(v)+' '+y(v)).join(' '),c,2.6)
  for(const v of [0,60,90])g+=mark(X(v),y(v),c)
 }
 return svg(370,291,g+t(40,275,'0°')+t(226,275,'60°')+t(319,275,'90°')+
 t(80,45,'两表相等')+t(255,156,'P₁ = 0',blue)+t(255,64,'P₂',amber)+t(280,244,'P₁',blue)+t(340,116,'+0.5')+t(156,213,'反偏区 →',red))
}
export const figures={
 coils:{title:'一只功率表的两条通路',art:[anatomy()],note:'沿上方粗线圈从左向右追踪负载电流，再沿带星号的电压端回到电源上端。下方细线圈跨接两条母线。两颗星标记同名端，只颠倒其中一组端子，读数就变号。图按理想仪表忽略线圈损耗。'},
 common:{title:'三种公共端 · 只换测量参考',art:['C','B','A'].map(c=>wiring(c)),note:'每张图把公共线排在底部，先读左侧相名。C 公共时测 AC、BC，B 公共时测 AB、CB，A 公共时测 BA、CA。电流线圈串在另外两线上。弧形跨线桥与横线不连接，星点没有接中线。'},
 geometry:{title:'拆开两个夹角 · φ = 45°',art:[phasors(measure(45))],note:'把 A、B 两组相量分别转到各自相电压水平向右。电流均向下转 45°。左侧线电压向上转 30°，夹角为 75°。右侧向下转 30°，只差 15°。两个局部坐标系不能直接叠加。'},
 curves:{title:'从同向偏转到一正一负',art:[curves()],note:'从左往右扫，功率因数由 1 降到 0。蓝线在 60° 穿过零轴，橙线在 30° 达到最高。到 90°，两表分别为 −0.5 和 +0.5 倍线电压与线电流的乘积，代数和为零。'}
}

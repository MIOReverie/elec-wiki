import {a,amber,blue,dependent,dot,f,flow,ground,line,mark,node,r,src,svg,t,trace,wire} from '../circuit-study/drawing'
export const modes=['原双源电路','仅电压源','仅电流源']
export function solve(mode:number,e:number,j:number,rl:number){
  const E=mode===2?0:e, J=mode===1?0:j
  const req=6*3/(6+3), oc=req*(E/6+J)
  const i=oc/(req+rl), u=i*rl
  return {E,J,req,oc,i,u,p:i*u,max:oc**2/(4*req),left:(E-u)/6,down:u/3}
}
export function network(mode:number,e=12,j=1,rl=6,open=false,live=false){
  const d=solve(mode,e,j,rl)
  let g=t(184,18,open?'移去负载 · 求开路电压':modes[mode],blue,15)+
    (mode===2?wire(38,72,38,202)+t(68,134,'短路',amber):src(38,72,202,e+' V'))+
    r(38,72,154,72,'6 Ω')+wire(154,72,309,72)+wire(38,202,309,202)+
    r(154,72,154,202,'3 Ω',-39)+ground(154,202)+dot(154,72)+dot(154,202)+
    (mode===1?wire(222,72,222,115)+node(222,115)+node(222,159)+wire(222,159,222,202)+t(222,137,'开路',amber):
    src(222,72,202,j+' A',true))+dot(222,72)+dot(222,202)+
    t(309,52,'a +')+t(309,222,'b −')
  if(open)g+=node(309,72)+node(309,202)+t(313,136,'6 V',amber)
  else g+=r(309,72,309,202,rl+' Ω')+a(283,94,283,127)+t(274,154,'Iₗ',blue)+
    t(187,251,live?'Uₐᵦ = '+f(d.u)+' V     Iₗ = '+f(d.i)+' A':'Iₗ = '+f(d.i)+' A · 功率不可叠加',amber,14)
  if(live)g+=flow('M38 110V72H69 M123 72H154 M154 202H38V164',d.left)+
    flow('M154 74V110 M154 164V200',d.down)+flow('M222 110V72 M222 202V164',d.J)+
    flow('M154 72H222 M222 202H154',d.left-d.down)+flow('M222 72H309V110 M309 164V202H222',d.i)+
    t(97,96,'→ '+f(d.left)+' A',blue,12)
  return svg(374,open?235:270,g)
}
export function powerCurve(oc:number,rl:number){
  const peak=oc**2/8, x=(v:number)=>44+24*v
  const y=(v:number)=>195-133*(8*v/(2+v)**2)
  return svg(374,270,t(187,18,'负载功率 · Pₗ / W',blue,15)+a(44,195,44,36)+a(44,195,353,195)+
    line('M44 62H92V195',amber,1.3,'4 4')+line(trace(x,y,12),blue,2.8)+
    t(181,45,'峰值 '+f(peak)+' W · 2 Ω',amber)+mark(92,62)+'<circle cx="92" cy="62" r="7" fill="none" stroke="'+amber+'"/>'+
    line('M'+x(rl)+' 195V'+y(rl),blue,1.4,'3 4')+mark(x(rl),y(rl),blue)+
    [0,2,4,6,8,10,12].map(v=>t(x(v),212,String(v))).join('')+
    t(309,234,'Rₗ / Ω')+t(155,251,'当前 '+rl+' Ω · '+f(oc**2*rl/(rl+2)**2)+' W',blue,14))
}
function resistance(test:boolean){
  const rails=wire(40,60,274,60)+wire(40,175,274,175)+ground(140,175)+dot(140,60)+dot(140,175)
  return svg(320,235,rails+(test?
    src(40,60,175,'U₀')+a(63,48,107,48)+t(85,32,'I₀',blue)+r(140,60,140,175,'4 Ω',-40)+dependent(274,60,175,'',true)+t(211,118,'g U₀',amber)+
    t(160,218,'I₀ = U₀ / 4 Ω + g U₀',blue):
    r(40,60,40,175,'6 Ω')+r(140,60,140,175,'3 Ω')+node(274,60)+node(274,175)+t(288,60,'a')+t(288,175,'b')+
    t(160,27,'独立源置零后的端口',blue)+t(160,218,'6 Ω ∥ 3 Ω = 2 Ω',blue)))
}
export const figures={
  split:{title:'同一只 6 Ω 负载 · 两次只留一个独立源',art:[network(1),network(2)],note:'先找右端向下的负载箭头。电流源置零时两端留开口，3 Ω 保留。电压源置零时左侧改成导线，6 Ω 仍接在电路里。两次电流相加后才能平方。'},
  equivalent:{title:'从 a、b 向左看 · 双源单口与戴维南等效',art:[network(0,12,1,6,true),svg(374,235,t(187,18,'保留同一端口 · 输出特性不变',blue,15)+src(55,72,202,'6 V')+r(55,72,309,72,'2 Ω')+wire(55,202,309,202)+ground(158,202)+node(309,72)+node(309,202)+t(309,52,'a +')+t(309,222,'b −')+a(229,57,279,57)+t(248,39,'I',blue)+t(202,137,'Uₐᵦ = 6 V − 2 Ω × I',amber))],note:'先把最右的负载拿掉。开路时 3 Ω 中仍有电流，a 点仍为 6 V。右图用 6 V 电压源串 2 Ω 重现同一条端口特性，接回负载前核对 a 的正极性。'},
  req:{title:'求输入电阻 · 化简法与测试源法',art:[resistance(false),resistance(true)],note:'第一幅对应上面的双源电路，置零后两只电阻共用上下结点。第二幅换成含受控源的例子，测试电流从电源流进被测网络。菱形支路向下吸收 gU₀，必须计入总电流。'},
  peak:{title:'匹配点两边 · 电流与电压的取舍',art:[powerCurve(6,6)],note:'从横轴 0 向右读。短接时负载电压为零，2 Ω 时功率达到 4.5 W，蓝点 6 Ω 时降到 3.375 W。横轴继续增大，电流趋零，曲线也趋零。'}
}

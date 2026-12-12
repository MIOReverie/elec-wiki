import {a,amber,blue,dependent,dot,f,flow,ground,ink,line,mark,node,r,seg,src,svg,t,trace,wire} from '../circuit-study/drawing'

export function state(rc:boolean,E:number,R:number,initial:number,size:number){
  // μF and mH, with time in ms
  const tau=rc?R*size/1000:size/R
  const end=rc?E:E/R, pre=rc?initial:R*initial
  function sample(k:number){
    const memory=k<0?initial:end+(initial-end)*Math.exp(-k)
    const u=rc?memory:k<0?0:E-R*memory
    const i=rc?k<0?0:(E-memory)/R:memory
    return {u,i,ur:R*i}
  }
  return {rc,E,R,initial,size,tau,pre,end,sample}
}
type State=ReturnType<typeof state>
export function circuit(s:State,k:number){
  const {rc,E,R,initial,pre,size}=s
  const before=k<0, instant=k===0, d=s.sample(k)
  const Y=before?64:115
  const part=instant?(initial===0?(rc?wire(304,88,304,219):wire(304,88,304,129)+node(304,129)+node(304,176)+wire(304,176,304,219)):
    rc?src(304,88,219,''):seg('sourceI',304,88,304,219)):
    seg(rc?'capacitor':'inductor',304,88,304,219)
  const label=instant?(initial===0?(rc?'短接':'开路'):initial+(rc?' V':' A')):size+(rc?' μF':' mH')
  return svg(390,282,
    t(195,19,before?'0⁻ · 旧电源已接通很久':instant?'0⁺ · 用初值源替换储能元件':'换路后 · 恢复储能元件',blue,15)+
    src(33,64,219,'',false)+src(115,115,219,'')+wire(33,64,144,64)+wire(115,115,144,115)+
    wire(33,219,304,219)+dot(115,219)+ground(205,219)+
    t(78,46,'旧 '+f(pre)+' V')+t(154,166,'新 '+E+' V')+
    node(144,64)+node(144,115)+wire(144,Y,189,88)+dot(189,88)+t(184,51,'S',amber)+
    r(189,88,304,88,R+' Ω')+part+t(346,155,label,amber,12)+
    a(278,120,278,177)+t(260,150,rc?'i꜀':'iₗ',blue)+t(324,113,'+')+t(324,193,'−')+
    flow((before?'M33 116V64H144':'M115 141V115H144')+'L189 88H219 M273 88H304V124 M304 183V219H'+(before?'33V168':'115V194'),d.i)+
    t(195,263,'u = '+f(d.u)+' V     i = '+f(d.i)+' A     uᵣ = '+f(d.ur)+' V',blue,14))
}
export function waves(s:State,k:number){
  const x=(n:number)=>80+55*n
  const row=(voltage:boolean,base:number)=>{
    const field=voltage?'u':'i'
    const old=s.sample(-1)[field], start=s.sample(0)[field], end=voltage?(s.rc?s.E:0):(s.rc?0:s.end)
    const lo=Math.min(old,start,end,0),hi=Math.max(old,start,end,0)
    const y=(v:number)=>base-62*(v-lo)/(hi-lo||1)
    const color=voltage===s.rc?blue:amber
    return t(194,base-83,(voltage?'u / V':'i / A')+'    '+f(old)+' → '+f(start)+(voltage===s.rc?'  连续':start===old?'  无突变':'  突变'),color,14)+
      line('M45 '+y(0)+'H355',ink,1)+t(24,y(hi),f(hi),ink,11)+(hi!==lo?t(24,y(lo),f(lo),ink,11):'')+
      line('M45 '+y(old)+'H80',color,2.5)+line('M80 '+y(old)+'V'+y(start),color,2,'3 3')+
      line(trace(x,n=>y(s.sample(n)[field]),5),color,2.5)+mark(x(k),y(s.sample(k)[field]),color)
  }
  return svg(390,282,line('M80 35V239',ink,1,'3 5')+line('M'+x(k)+' 34V239',blue,1.2,'3 3')+
    row(true,107)+row(false,231)+t(80,251,'0')+t(135,251,'τ')+t(355,251,'5τ')+
    t(196,271,'时间 / ms · τ = '+f(s.tau)+' ms',blue))
}
function single(rc:boolean,equiv:boolean){
  const label=rc?'C':'L'
  return svg(310,222,t(155,19,equiv?(rc?'电容初压 4 V':'电感初流 1 A'):rc?'电容 · 电压的斜率':'电感 · 电流的斜率',blue,14)+
    src(43,69,177,'12 V')+r(43,69,213,69,'4 Ω')+wire(43,177,213,177)+ground(120,177)+
    (equiv?seg(rc?'sourceDC':'sourceI',213,69,213,177,{label:rc?'4 V':'1 A'}):seg(rc?'capacitor':'inductor',213,69,213,177,{label}))+
    a(178,88,178,153)+t(160,120,'i',blue)+t(235,86,'+')+t(235,159,'−')+
    t(155,209,equiv?(rc?'i꜀(0⁺) = (12 − 4) / 4 = 2 A':'uₗ(0⁺) = 12 − 4 × 1 = 8 V'):(rc?'i = C du/dt':'u = L di/dt'),amber,14))
}
function nonlinear(after:boolean){
  return svg(355,237,t(177,11,after?'0⁺ · 控制量随新电路重算':'0⁻ · 电容已充到 4 V',blue,14)+
    src(34,69,189,after?'12 V':'4 V')+r(34,69,160,69,'2 Ω')+wire(160,69,288,69)+wire(34,189,288,189)+
    dot(160,69)+dot(160,189)+ground(160,189)+
    seg(after?'sourceDC':'capacitor',160,69,160,189,{label:after?'4 V':'C'})+
    a(138,94,138,157)+t(121,126,'i꜀',blue)+dependent(288,69,189,'')+t(232,129,'g uᵣ',amber)+
    t(60,51,'+')+t(134,51,'−')+t(97,33,'uᵣ')+t(184,83,'+')+t(184,175,'−')+
    t(175,222,after?'uᵣ = 8 V · i꜀ = 2 A':'uᵣ = 0 V · i꜀ = 0 A',amber))
}
export const figures={
  vi:{title:'关联参考方向 · 电流流入电压正端',art:[single(true,false),single(false,false)],note:'沿上方电阻走到右端，再顺箭头向下。两图都把上端标为正，故可直接用正号的伏安关系。电容的电流反映电压变化率，电感的电压反映电流变化率。'},
  source:{title:'只在 0⁺ 成立的两张替代图',art:[single(true,true),single(false,true)],note:'第一幅的 4 V 电压源上正下负，固定电压后求电流。第二幅圆圈里的箭头向下，固定初始电流后用 KVL 求端电压。电源极性和箭头都沿用原参考方向。'},
  control:{title:'受控源保留 · 从旧稳态到新初值',art:[nonlinear(false),nonlinear(true)],note:'左端电源从 4 V 切到 12 V，跨导 g 为 0.25 S。先读电容的 4 V，再按电阻左正右负计算控制电压。菱形源电流由 0 A 变成 2 A，不能冻结旧读数。'}
}

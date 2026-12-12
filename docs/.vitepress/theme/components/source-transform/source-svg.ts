import { arrow, dot, ground, node, seg, svg, txt, wire } from '../../lib/schematic'
import { sourceNumber as f, type LoadCondition, type SourceParameters, type solvePort } from './source-model'

const voltageInk = 'var(--st-voltage)'
const currentInk = 'var(--st-current)'
const flowInk = 'var(--vp-c-brand-1)'

function coloredArrow(x1: number, y1: number, x2: number, y2: number, color: string) {
  return '<g color="' + color + '" stroke="' + color + '">' + arrow(x1,y1,x2,y2).replace('class="sf-solid"','fill="'+color+'" stroke="none"') + '</g>'
}

function animated(path: string, current: number) {
  if (!current) return ''
  return '<path class="st-flow" d="' + path + '" stroke="' + flowInk + '" style="--st-time:' +
    Math.max(.32, 1.9 / (1 + current / 2)).toFixed(2) + 's"/>'
}

export function liveSource(mode: 'voltage' | 'current', p: SourceParameters, condition: LoadCondition, d: ReturnType<typeof solvePort>) {
  let drawing = mode === 'voltage'
    ? seg('sourceDC', 72, 83, 72, 193, { label: f(p.e) + ' V' }) +
      seg('resistor', 72, 83, 275, 83, { label: 'R₀ = ' + f(p.r0) + ' Ω' }) +
      wire(72, 193, 275, 193) + animated('M72 110V83H144 M197 83H273 M275 193H72V166', d.i)
    : seg('sourceI', 72, 83, 72, 193, { label: f(d.is) + ' A', dir: -1 }) +
      seg('resistor', 185, 83, 185, 193, { label: 'R₀ = ' + f(p.r0) + ' Ω' }) +
      wire(72,83,275,83) + wire(72,193,275,193) + dot(185,83) + dot(185,193) +
      animated('M72 112V83H179 M180 193H72V165', d.is) +
      animated('M185 87V113 M185 164V190', d.shuntCurrent) +
      animated('M187 83H273 M275 193H191', d.i)
  drawing += wire(275,83,354,83) + wire(275,193,354,193) + dot(275,83,4) + dot(275,193,4) + ground(275,193) +
    txt(275,65,'A', { size: 14 }) + txt(301,208,'B', { size: 14 }) +
    txt(305,154,'U = ' + f(d.u) + ' V', { size: 14, color: voltageInk }) +
    coloredArrow(295,97,332,97,currentInk) + txt(305,114,'I = ' + f(d.i) + ' A', { size: 13, color: currentInk }) +
    '<path d="M263 67V207" stroke="var(--vp-c-text-3)" stroke-dasharray="3 4"/>'
  if (condition === 'loaded') drawing += seg('resistor', 354,83,354,193, { label: 'Rₗ = '+ f(p.rl)+' Ω' })
  else if (condition === 'short') drawing += wire(354,83,354,193) + txt(370,138,'短接',{ anchor:'start', size:14 })
  else drawing += wire(354,83,354,114) + wire(354,162,354,193) + node(354,114) + node(354,162) + txt(370,138,'断开',{ anchor:'start', size:14 })
  drawing += animated('M277 83H354V112 M354 166V193H277',d.i)
  return svg(455,229,drawing).replace('role="img"', 'role="img" aria-label="' +
    (mode === 'voltage' ? '戴维南电压源串内阻' : '诺顿电流源并内阻') + '与同一外部端口及负载"')
}

export function division(mode: 'voltage' | 'current') {
  if (mode === 'voltage') {
    const art = seg('sourceDC', 60, 75, 60, 161, { label: '12 V',dx:-42 }) +
      seg('resistor', 60, 75, 165, 75, { label: '2 Ω' }) + seg('resistor',165,75,274,75,{ label:'4 Ω' }) +
      wire(274,75,274,161) + wire(60,161,274,161) +
      coloredArrow(110,114,190,114,currentInk) + txt(150,138,'共同电流 I = 2 A',{ size:13,color:currentInk }) +
      txt(110,38,'4 V',{ size:14,color:voltageInk }) + txt(216,38,'8 V',{ size:14,color:voltageInk })
    return svg(333,222,art + txt(166,201,'U₂ = 12 × 4 / (2 + 4) = 8 V',{size:14}))
  }
  const art = seg('sourceI',60,75,60,161,{ label:'Iₛ = 6 A', dir:-1 }) +
    seg('resistor',167,75,167,161,{ label:'2 Ω' }) + seg('resistor',264,75,264,161,{ label:'4 Ω' }) +
    wire(60,75,264,75) + wire(60,161,264,161) + dot(167,75) + dot(167,161) +
    coloredArrow(150,96,150,142,currentInk) + coloredArrow(248,96,248,142,currentInk) +
    txt(168,49,'4 A',{ size:14,color:currentInk }) + txt(265,49,'2 A',{ size:14,color:currentInk }) +
    txt(167,186,'共同端电压 U = 8 V',{ size:13,color:voltageInk })
  return svg(333,222,art + txt(166,207,'I₁ = 6 × 4 / (2 + 4) = 4 A',{size:14}))
}

export function bridge() {
  return svg(545,261,
    seg('sourceDC',57,56,57,196,{ label:'12 V' }) + wire(57,56,397,56) + wire(57,196,397,196) +
    seg('resistor',176,56,176,125,{ label:'R₁ = 2 Ω',dx:-68 }) +
    seg('resistor',176,125,176,196,{ label:'R₂ = 4 Ω',dx:-68 }) +
    seg('resistor',397,56,397,125,{ label:'R₃ = 3 Ω' }) +
    seg('resistor',397,125,397,196,{ label:'R₄ = 6 Ω' }) +
    seg('resistor',176,125,397,125,{ label:'R桥' }) +
    dot(176,56) + dot(176,196) + dot(176,125,4) + dot(397,125,4) +
    txt(185,144,'A · 8 V',{size:14,color:voltageInk,anchor:'start'}) +
    txt(389,144,'B · 8 V',{size:14,color:voltageInk,anchor:'end'}) +
    txt(287,170,'Uₐᵦ = 0，I桥 = 0',{size:14,color:currentInk,weight:700}) +
    ground(176,196) + txt(176,242,'R₁R₄ = R₂R₃：2 × 6 = 4 × 3',{ size:15, anchor:'start' }))
}

function diamond(x: number, top: number, bottom: number, current: boolean) {
  const y = (top + bottom) / 2
  const shape = '<path d="M'+x+' '+(y-21)+'L'+(x+17)+' '+y+'L'+x+' '+(y+21)+'L'+(x-17)+' '+y+'Z"/>'
  const mark = current ? coloredArrow(x,y+12,x,y-12,currentInk) :
    txt(x,y-9,'+',{size:14,color:voltageInk}) + txt(x,y+9,'−',{size:14,color:voltageInk})
  return wire(x,top,x,y-21)+shape+wire(x,y+21,x,bottom)+mark
}

export function equivalence(mode: 'voltage' | 'current', controlled: boolean) {
  const top = 51
  const bottom = 163
  let art = ''
  if (mode === 'voltage') {
    art = controlled ? diamond(58,top,bottom,false) : seg('sourceDC',58,top,58,bottom) +
      txt(82,98,'+',{size:14,color:voltageInk}) + txt(82,116,'−',{size:14,color:voltageInk})
    art += seg('resistor',58,top,226,top,{label:'R₀'}) + wire(58,bottom,226,bottom) +
      txt(107,141,controlled ? 'μvₓ' : 'E',{size:15,color:voltageInk}) +
      coloredArrow(207,79,207,60,voltageInk) + txt(177,94,'A 为正端',{size:12,color:voltageInk})
  } else {
    art = controlled ? diamond(58,top,bottom,true) : seg('sourceI',58,top,58,bottom,{dir:-1})
    art += wire(58,top,226,top) + wire(58,bottom,226,bottom) +
      seg('resistor',153,top,153,bottom,{label:'R₀'}) + dot(153,top) + dot(153,bottom) +
      txt(101,139,controlled ? 'μvₓ / R₀' : 'Iₛ = E / R₀',{size:14,color:currentInk}) +
      coloredArrow(87,91,87,61,currentInk) + txt(105,83,'B → A',{size:12,color:currentInk,anchor:'start'})
  }
  return svg(280,186,art + node(226,top) + node(226,bottom) + txt(245,top,'A',{size:14}) + txt(245,bottom,'B',{size:14}))
}

export function idealRedundancy(mode: 'voltage' | 'current') {
  const art = mode === 'voltage'
    ? seg('sourceDC',55,56,55,159,{label:'E'}) + seg('resistor',149,56,149,159,{label:'R'}) +
      wire(55,56,249,56) + wire(55,159,249,159) + dot(149,56) + dot(149,159) +
      txt(145,187,'端口 U = E，内部 R 有电流',{size:13,color:voltageInk})
    : seg('sourceI',55,56,55,159,{label:'Iₛ',dir:-1}) + seg('resistor',55,56,173,56,{label:'R'}) +
      wire(173,56,249,56) + wire(55,159,249,159) +
      txt(145,187,'端口 I = Iₛ，内部 R 有压降',{size:13,color:currentInk})
  const simple = seg(mode==='voltage'?'sourceDC':'sourceI',55,243,55,323,{label:mode==='voltage'?'E':'Iₛ',dir:-1}) +
    wire(55,243,249,243)+wire(55,323,249,323)+node(249,243)+node(249,323)+
    txt(264,243,'A',{size:13})+txt(264,323,'B',{size:13})+
    txt(165,281,mode==='voltage'?'等效 · 只留 E':'等效 · 只留 Iₛ',{size:13,weight:600})+
    '<path d="M25 214H259" stroke="var(--vp-c-divider)" stroke-dasharray="4 4"/>'
  return svg(284,344,simple + art + node(249,56) + node(249,159) + txt(264,56,'A',{size:13}) + txt(264,159,'B',{size:13}))
}

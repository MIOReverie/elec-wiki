import { arrow, dot, ground, node, seg, svg, txt, wire } from '../../lib/schematic'
import { formatNodal, type NodalParameters, type solveNodal } from './nodal-model'

export const nodalTeal = 'var(--nodal-teal)'
export const nodalAmber = 'var(--nodal-amber)'
export const nodalViolet = 'var(--nodal-violet)'

function guideArrow(x1: number, y1: number, x2: number, y2: number, color: string) {
  return '<g stroke="' + color + '" color="' + color + '">' + arrow(x1, y1, x2, y2) + '</g>'
}

function flow(d: string, current: number, color: string) {
  if (Math.abs(current) < 0.00001) return ''
  const period = Math.max(.42, 1.9 / (1 + Math.abs(current) / 3))
  return '<path class="nodal-flow" d="' + d + '" stroke="' + color +
    '" style="--nodal-period:' + period.toFixed(3) + 's;--nodal-direction:' + (current < 0 ? 'reverse' : 'normal') + '"/>'
}

export function drawNodalCircuit(p?: NodalParameters, result?: ReturnType<typeof solveNodal>) {
  const voltage = (x: number, y: number, name: string, value: number | undefined, color: string) =>
    txt(x, y, value === undefined ? name : name + ' = ' + formatNodal(value) + ' V', {
      size: result ? 17 : 14, color, weight: 700, anchor: result?.floating ? 'end' : 'middle'
    })
  let art =
    wire(58, 115, 168, 115) +
    seg('resistor', 168, 115, 390, 115, { label: 'R₁₂' }) +
    seg('resistor', 168, 115, 168, 255, { label: 'R₁', dx: 19 }) +
    seg('resistor', 390, 115, 390, 189, { label: 'R₂' }) +
    seg('sourceDC', 390, 189, 390, 255, { label: 'E₀', dx: 19 }) +
    seg('sourceI', 58, 115, 58, 255, { label: 'Iₛ', dir: -1 }) +
    wire(58, 255, 390, 255) +
    dot(168, 115, 4) + dot(390, 115, 4) + dot(390, 189) + dot(168, 255) +
    ground(168, 255) + txt(168, 294, 'N₀ · 0 V', { size: 15 }) +
    voltage(result?.floating ? 157 : 168, 93, 'N₁', result?.v1, nodalTeal) +
    voltage(result?.floating ? 380 : 390, 93, 'N₂', result?.v2, nodalAmber) +
    txt(420, 191, p ? 'P = ' + formatNodal(p.groundSource) + ' V' : 'P = E₀', { anchor: 'start', size: 15 })
  if (!p || !result) {
    art += guideArrow(213, 132, 263, 132, nodalViolet) + txt(236, 147, 'I₁₂', { size: 12, color: nodalViolet }) +
      guideArrow(148, 154, 148, 205, nodalTeal) +
      guideArrow(366, 133, 366, 174, nodalAmber)
  } else {
    art += txt(278, 145, 'R₁₂ = ' + formatNodal(p.r12) + ' kΩ', { size: 16, color: nodalViolet }) +
      txt(201, 207, formatNodal(p.r1) + ' kΩ', { size: 15, anchor: 'start', color: nodalTeal }) +
      txt(420, 132, formatNodal(p.r2) + ' kΩ', { size: 15, anchor: 'start', color: nodalAmber }) +
      txt(48, 214, formatNodal(p.injection) + ' mA', { size: 15, anchor: 'start' }) +
      flow('M58 154V115H166 M58 255V215', p.injection, nodalTeal) +
      flow('M168 117V167 M168 201V252', result.i1, nodalTeal) +
      flow('M390 118V141 M390 165V188 M390 188V211 M390 233V252', result.i2, nodalAmber) +
      flow('M172 115H266 M292 115H386', result.i12, nodalViolet)
    if (result.floating) {
      art += wire(168, 115, 168, 49) + wire(390, 49, 390, 115) +
        seg('sourceDC', 168, 49, 390, 49, { label: 'E₁₂' }) +
        txt(253, 62, '+', { size: 13 }) + txt(305, 60, '−', { size: 13 }) +
        txt(303, 29, formatNodal(p.bridgeSource) + ' V', { anchor: 'start', size: 16, color: nodalViolet }) +
        txt(279, 70, 'Iᵥ', { size: 13, color: nodalViolet }) +
        guideArrow(303, 69, 337, 69, nodalViolet) +
        flow('M168 109V49H268 M290 49H390V109', result.iv, nodalViolet)
    } else {
      // 取消增广后，标题与关键结点保留在同一个固定坐标系。
      art += txt(279, 41, 'R₁₂ 耦合两个结点', { size: 13, color: 'var(--vp-c-text-2)' })
    }
  }
  return svg(520, 306, art)
    .replace('viewBox="0 0 520 306"', result ? 'viewBox="28 17 478 285"' : 'viewBox="0 0 520 306"')
    .replace('role="img"', 'role="img" aria-label="双未知结点电路，含电阻、电流源和理想电压源"')
}

function referenceCase(moved: boolean) {
  const art =
    seg('sourceDC', 63, 75, 267, 75, { label: 'E = 6 V' }) +
    txt(138, 88, '+', { size: 13 }) + txt(192, 88, '−', { size: 13 }) +
    seg('resistor', 63, 75, 63, 189, { label: 'R₁ = 2 kΩ' }) +
    seg('resistor', 267, 75, 267, 189, { label: 'R₂ = 1 kΩ', dx: -77 }) +
    wire(63, 189, 267, 189) + dot(165, 189) +
    txt(63, 52, moved ? 'A = 6 V' : 'A = 4 V', { size: 14, color: nodalTeal, weight: 700 }) +
    txt(267, 52, moved ? 'B = 0 V' : 'B = −2 V', { size: 14, color: nodalAmber, weight: 700 }) +
    txt(165, 222, moved ? 'C = 2 V' : 'C = 0 V', { size: 14, color: 'var(--vp-c-text-1)' }) +
    guideArrow(91, 151, 91, 176, nodalViolet) + guideArrow(241, 165, 241, 141, nodalViolet) +
    txt(164, 170, '两支路均为 2 mA', { size: 12, color: nodalViolet }) +
    (moved ? dot(267, 75) + wire(267, 75, 298, 75) + ground(298, 75) : ground(165, 189))
  return svg(335, 231, art).replace('role="img"', 'role="img" aria-label="' +
    (moved ? 'B 为参考点，A 为 6 伏，C 为 2 伏' : 'C 为参考点，A 为 4 伏，B 为负 2 伏') + '"')
}

function idealSource(pair: 'voltage' | 'current') {
  const voltage = pair === 'voltage'
  const art = voltage
    ? seg('sourceDC', 59, 65, 59, 183, { label: 'E' }) +
      seg('resistor', 151, 65, 151, 183, { label: 'R' }) +
      wire(59, 65, 248, 65) + wire(59, 183, 248, 183) + dot(151, 65) + dot(151, 183) +
      guideArrow(132, 104, 132, 150, nodalTeal) + txt(98, 130, 'E/R', { size: 12, color: nodalTeal })
    : seg('resistor', 64, 65, 164, 65, { label: 'R' }) +
      seg('sourceI', 64, 65, 64, 183, { label: 'Iₛ', dir: -1 }) +
      wire(164, 65, 248, 65) + wire(64, 183, 248, 183) +
      guideArrow(199, 45, 238, 45, nodalAmber) + txt(214, 27, 'Iₛ', { size: 12, color: nodalAmber })
  return svg(285, 218, art + node(248, 65) + node(248, 183) +
    txt(263, 65, 'A', { anchor: 'start', size: 14 }) +
    txt(263, 183, 'B', { anchor: 'start', size: 14 }) +
    txt(150, 208, voltage ? '端口 U_AB = E' : '从 A 送出的端口电流 = Iₛ', { size: 13 }))
    .replace('role="img"', 'role="img" aria-label="' + (voltage ? '电压源与电阻并联，端口电压固定' : '电流源与电阻串联，端口电流固定') + '"')
}

function mesh() {
  const art =
    seg('sourceDC', 65, 64, 65, 180, { label: 'E₁', dx: -33 }) +
    seg('resistor', 65, 64, 260, 64, { label: 'R₁' }) +
    seg('resistor', 260, 64, 455, 64, { label: 'R₂' }) +
    seg('sourceDC', 455, 180, 455, 64, { label: 'E₂' }) +
    seg('resistor', 260, 64, 260, 180, { label: 'R₃', dx: 12 }) +
    wire(65, 180, 455, 180) +
    dot(260, 64, 4) + dot(260, 180, 4) +
    '<path d="M121 106H213V150H121Z" stroke="' + nodalTeal + '" stroke-dasharray="5 4"/>' +
    '<path d="M303 106H395V150H303Z" stroke="' + nodalAmber + '" stroke-dasharray="5 4"/>' +
    guideArrow(213, 112, 213, 139, nodalTeal) + guideArrow(303, 143, 303, 112, nodalAmber) +
    txt(166, 128, 'I左', { size: 14, color: nodalTeal }) +
    txt(348, 128, 'I右', { size: 14, color: nodalAmber }) +
    guideArrow(247, 142, 247, 169, nodalViolet) +
    txt(260, 212, '公共支路向下为正：I₃ = I左 − I右', { size: 14, color: nodalViolet, weight: 700 })
  return svg(520, 229, art).replace('role="img"', 'role="img" aria-label="双网孔都按顺时针，穿过中间公共电阻的方向相反"')
}

export const nodalDiagrams = {
  topology: [drawNodalCircuit()],
  reference: [referenceCase(false), referenceCase(true)],
  ideal: [idealSource('voltage'), idealSource('current')],
  mesh: [mesh()]
}

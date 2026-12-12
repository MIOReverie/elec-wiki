import { arrow, dot, ground, seg, svg, txt, wire } from '../../lib/schematic'
import { driveResistance, refNumber as fmt, type RefDirParameters, type solveRefDir } from './ref-dir-model'

const currentColor = 'var(--ref-current)'
const voltageColor = 'var(--ref-voltage)'
const energyColor = 'var(--ref-energy)'

function directionalArrow(left: number, top: number, right: number, bottom: number, color: string) {
  return '<g color="' + color + '" stroke="' + color + '">' + arrow(left, top, right, bottom) + '</g>'
}

function pulse(path: string, value: number, color: string, kind: 'current' | 'power') {
  if (!value) return ''
  const intensity = kind === 'current' ? Math.abs(value) : Math.sqrt(Math.abs(value))
  const period = Math.max(.32, 1.85 / (1 + intensity / 2)).toFixed(3)
  return '<path class="ref-pulse ref-' + kind + '-pulse" d="' + path + '" stroke="' + color +
    '" style="--ref-period:' + period + 's;--ref-direction:' + (value < 0 ? 'reverse' : 'normal') + '"/>'
}

export function refDirCircuit(p: RefDirParameters, d: ReturnType<typeof solveRefDir>) {
  const external = seg('sourceDC', 66, 116, 66, 234, { label: 'E驱动' }) +
    seg('resistor', 66, 116, 230, 116, { label: 'r = ' + driveResistance + ' Ω' }) +
    wire(230, 116, 379, 116) + wire(66, 234, 379, 234) + dot(379, 116, 4) + dot(379, 234, 4) + dot(285, 234) + ground(285, 234)
  const device = seg('resistor', 379, 116, 379, 176, { label: 'R = ' + p.portResistance + ' Ω', dx: 18 }) +
    (p.storage === 0
      ? wire(379, 176, 379, 234) + txt(396, 205, '导线', { anchor: 'start', size: 13 })
      : seg('sourceDC', 379, 176, 379, 234, { label: 'E储能', dx: 16 }))
  const topSign = d.voltageSign > 0 ? '+' : '−'
  const bottomSign = d.voltageSign > 0 ? '−' : '+'
  const follows = d.currentSign > 0
  const labels = txt(379, 63, '被测一端口', { size: 15, weight: 700 }) +
    txt(391, 96, 'A ' + topSign, { anchor: 'start', size: 16, color: voltageColor }) +
    txt(391, 253, 'B ' + bottomSign, { anchor: 'start', size: 16, color: voltageColor }) +
    txt(171, 167, 'E驱动 = ' + p.drive + ' V', { size: 15 }) +
    txt(172, 196, 'U_AB = ' + fmt(d.voltageAB) + ' V', { size: 15, color: voltageColor }) +
    txt(291, 95, 'I 参考', { size: 13, color: currentColor }) +
    directionalArrow(follows ? 254 : 326, 103, follows ? 326 : 254, 103, currentColor) +
    (p.storage > 0 ? txt(470, 206, p.storage + ' V', { size: 14 }) : '')
  const end = d.absorbed > 0 ? 258 : 87
  const start = d.absorbed > 0 ? 87 : 258
  const energy = '<line x1="86" y1="298" x2="272" y2="298" stroke="var(--vp-c-divider)"/>' +
    txt(37, 299, '外电路', { size: 13 }) + txt(331, 299, '被测端口', { size: 13 }) +
    (d.absorbed === 0 ? txt(179, 277, '能量净交换为零', { size: 13 }) :
      directionalArrow(start, 298, end, 298, energyColor) +
      pulse('M87 298H258', d.absorbed, energyColor, 'power') +
      txt(179, 277, (d.absorbed > 0 ? '吸收 ' : '发出 ') + fmt(Math.abs(d.absorbed)) + ' W', { color: energyColor, size: 15, weight: 700 }))
  const currentFlow = pulse('M66 143V116H123 M170 116H379V134 M379 161V183 M379 219V234H66V192', d.actualCurrent, currentColor, 'current')
  return svg(508, 319, '<rect x="350" y="75" width="145" height="169" rx="9" fill="none" stroke="var(--vp-c-text-3)" stroke-dasharray="5 4"/>' +
    external + device + labels + currentFlow + energy)
    .replace('role="img"', 'role="img" aria-label="两直流源串联模型，标出被测端口、参考电流和实际功率方向"')
}

function sourceModel(internal: boolean) {
  const top = 74
  const bottom = 181
  const art = seg('sourceDC', 49, top, 49, bottom, { label: 'E = 9 V' }) +
    (internal ? seg('resistor', 49, top, 155, top, { label: 'r = 3 Ω' }) : wire(49, top, 155, top)) +
    wire(155, top, 251, top) + wire(49, bottom, 251, bottom) +
    seg('resistor', 251, top, 251, bottom, { label: 'Rₗ = 6 Ω', dx: 15 }) +
    dot(155, top, 3) + dot(155, bottom, 3) +
    '<path d="M155 74V96 M155 158V181" stroke="var(--vp-c-text-2)"/><circle cx="155" cy="127" r="14"/><path d="M155 96V113 M155 141V158"/>' +
    txt(155, 127, 'V', { size: 13 }) + txt(171, 100, '+', { size: 13 }) +
    txt(171, 158, '−', { size: 13 }) +
    txt(197, 131, internal ? '6 V' : '9 V', { size: 15, color: voltageColor, weight: 700 }) +
    txt(155, 205, internal ? 'I = 1 A' : 'I = 1.5 A', { size: 14, color: currentColor })
  return svg(338, 217, art)
}

function referenceCase(associated: boolean) {
  const art = seg('sourceDC', 53, 74, 53, 170, { label: '8 V' }) +
    wire(53, 74, 223, 74) + wire(53, 170, 223, 170) +
    seg('resistor', 223, 74, 223, 170, { label: '4 Ω' }) +
    txt(264, 88, '+', { size: 16, color: voltageColor }) + txt(264, 162, '−', { size: 16, color: voltageColor }) +
    txt(274, 124, '8 V', { size: 15, color: voltageColor }) +
    directionalArrow(associated ? 118 : 177, 54, associated ? 177 : 118, 54, currentColor) +
    txt(148, 33, associated ? 'I = +2 A' : 'I = −2 A', { size: 15, color: currentColor }) +
    txt(159, 205, associated ? 'P吸 = UI = 16 W' : 'P吸 = −UI = 16 W', { size: 15, color: energyColor, weight: 700 })
  return svg(318, 218, art)
}

function groundCase(moved: boolean) {
  const art = seg('sourceDC', 49, 63, 49, 192, { label: '12 V' }) +
    wire(49, 63, 184, 63) + wire(49, 192, 184, 192) +
    seg('resistor', 184, 63, 184, 119, { label: '2 Ω', dx: -47 }) +
    seg('resistor', 184, 119, 184, 192, { label: '4 Ω', dx: -47 }) +
    wire(184, moved ? 119 : 192, 245, moved ? 119 : 192) + ground(245, moved ? 119 : 192) +
    dot(184, 63, 4) + dot(184, 119, 4) + dot(184, 192, 4) +
    txt(197, 46, moved ? 'A = 4 V' : 'A = 12 V', { size: 15, anchor: 'start', color: voltageColor }) +
    txt(197, 102, moved ? 'B = 0 V' : 'B = 8 V', { size: 15, anchor: 'start', color: voltageColor }) +
    txt(197, 174, moved ? 'C = −8 V' : 'C = 0 V', { size: 15, anchor: 'start', color: voltageColor }) +
    txt(152, 232, 'U_AB = 4 V，I = 2 A', { size: 15, color: currentColor, weight: 650 })
  return svg(328, 249, art)
}

function loadLine() {
  return svg(520, 237,
    '<path d="M63 175H478 M63 175V28" stroke="var(--vp-c-text-2)"/><path d="M63 49L453 175" stroke="' + voltageColor +
    '" stroke-width="3"/><path d="M63 175L258 49" stroke="' + currentColor + '" stroke-width="3"/>' +
    '<path d="M193 175V91 M63 91H193" stroke="var(--vp-c-text-3)" stroke-dasharray="4 4"/>' +
    '<circle cx="193" cy="91" r="5" fill="' + energyColor + '" stroke="none"/>' +
    txt(52, 49, '9', { anchor: 'end', size: 15 }) + txt(52, 91, '6', { anchor: 'end', size: 15 }) +
    txt(193, 196, '1', { size: 15 }) + txt(453, 196, '3', { size: 15 }) +
    txt(64, 17, 'U / V', { size: 15 }) + txt(483, 176, 'I / A', { size: 15, anchor: 'start' }) +
    txt(338, 102, '源外特性 U = 9 − 3I', { size: 15, color: voltageColor }) +
    txt(291, 53, '负载线 U = 6I', { size: 15, color: currentColor }) +
    txt(193, 218, '交点 (1 A, 6 V)', { size: 15, color: energyColor, weight: 700 }))
}

export const refDirDrawings = {
  source: [sourceModel(true), sourceModel(false)],
  directions: [referenceCase(true), referenceCase(false)],
  ground: [groundCase(false), groundCase(true)],
  load: [loadLine()]
}

import { arrow, dot, ground, node, seg, svg, txt, wire } from '../../lib/schematic'
import { showNumber as f, type MeshInputs, type MeshSolution, type NodeName } from './kirchhoff-model'

export const cutInk = 'var(--kk-cut)'
export const loopInk = 'var(--kk-loop)'
export const flowInk = 'var(--vp-c-brand-1)'

const paths: Record<string, string> = {
  r1: 'M68 100H236', r2: 'M236 100H404', r3: 'M236 100V217',
  ea: 'M236 217H68V100', eb: 'M236 217H404V100'
}
const arrowAnchors: Record<string, [number, number, number, number]> = {
  r1: [123, 83, 172, 83], r2: [290, 83, 339, 83], r3: [221, 129, 221, 180],
  ea: [52, 182, 52, 131], eb: [382, 182, 382, 131]
}
const nodeX = { A: 68, C: 236, B: 404 }

function colorArrow(coords: [number, number, number, number], color: string) {
  return '<g color="' + color + '" stroke="' + color + '">' + arrow(...coords).replaceAll('var(--vp-c-text-1)', color) + '</g>'
}

export function drawKirchhoff(p: MeshInputs, s: MeshSolution, selected: NodeName[], inverse: boolean,
  highlights: { id: string; direction: number }[], view: 'cut' | 'loop') {
  let content = ''
  if (view === 'cut' && selected.length) {
    if (selected.includes('A') && selected.includes('B') && !selected.includes('C')) {
      content += '<path class="kk-surface" d="M40 36H432V130H376V48H96V130H40Z"/>'
    } else {
      const xs = selected.flatMap(n => n === 'GND' ? [] : [nodeX[n]])
      const left = Math.min(...xs) - 28
      const right = Math.max(...xs) + 28
      content += '<rect class="kk-surface" x="' + left + '" y="50" width="' + (right - left) + '" height="80" rx="10"/>'
    }
    content += txt(236, 26, inverse ? '取虚线外侧（含 GND），跨界流入为正' : '取虚线内侧，跨界流入为正', { size: 14, color: cutInk, weight: 700 })
  }
  const ink = view === 'cut' ? cutInk : loopInk
  for (const h of highlights) content += '<path d="' + paths[h.id] + '" stroke="' + ink + '" stroke-opacity=".25" stroke-width="11"/>'
  content += seg('resistor', 68, 100, 236, 100, { label: 'R₁ = ' + p.r1 + ' Ω', dy: -21 }) +
    seg('resistor', 236, 100, 404, 100, { label: 'R₂ = ' + p.r2 + ' Ω', dy: -21 }) +
    seg('resistor', 236, 100, 236, 217, { label: 'R₃ = ' + p.r3 + ' Ω' }) +
    seg('sourceDC', 68, 100, 68, 217, { label: 'Eₐ' }) +
    seg('sourceDC', 404, 100, 404, 217, { label: 'Eᵦ' }) +
    wire(68, 217, 404, 217) + ground(236, 217) +
    dot(68, 100, 4) + dot(236, 100, 4) + dot(404, 100, 4) + dot(236, 217, 4) +
    txt(82, 142, '+', { anchor: 'middle', size: 13 }) + txt(418, 142, '+', { size: 13 }) +
    txt(100, 115, 'A ' + f(s.v.A) + ' V', { size: 14, anchor: 'middle' }) +
    txt(223, 115, 'C ' + f(s.v.C) + ' V', { size: 14, anchor: 'end' }) +
    txt(371, 115, 'B ' + f(s.v.B) + ' V', { size: 14, anchor: 'middle' }) +
    txt(236, 253, 'GND · 0 V', { size: 14, weight: 700 })
  if (view === 'loop') content += txt(236, 25, '紫色箭头表示绕行方向 · 逐段读终点减起点', { size: 14, color: loopInk })
  for (const h of highlights) {
    const [x1,y1,x2,y2] = arrowAnchors[h.id]
    content += colorArrow(h.direction > 0 ? [x1,y1,x2,y2] : [x2,y2,x1,y1], ink)
  }
  const tags: Record<string, [number, number]> = {
    r1: [151, 143], r2: [319, 143], r3: [182, 193], ea: [107, 193], eb: [360, 193]
  }
  for (const branch of s.branches) {
    const pick = highlights.find(h => h.id === branch.id)
    if (pick) {
      const value = view === 'cut' ? branch.i * pick.direction : (s.v[branch.b] - s.v[branch.a]) * pick.direction
      const [x, y] = tags[branch.id]
      content += txt(x, y, (view === 'cut' ? branch.label + ' ' : '') + f(value, 2) + (view === 'cut' ? ' A' : ' V'),
        { size: 13, color: ink, weight: 700 })
    }
    if (Math.abs(branch.i) < 1e-8) continue
    content += '<path class="kk-flow" d="' + paths[branch.id] + '" stroke="' + flowInk +
      '" style="--kk-dir:' + (branch.i < 0 ? 'reverse' : 'normal') + ';--kk-time:' +
      Math.max(.35, 1.7 / (1 + Math.abs(branch.i) / 4)).toFixed(2) + 's"/>'
  }
  return svg(478, 266, content).replace('role="img"', 'role="img" aria-label="两个网孔、三个电阻、两个电压源和公共参考结点 GND"')
}

export function closedAndOpen() {
  const closed = svg(325, 202, seg('sourceDC', 58, 58, 58, 149, { label: '12 V', dx: -47 }) +
    seg('resistor', 58, 58, 245, 58, { label: 'R₁ = 2 Ω' }) +
    seg('resistor', 245, 58, 245, 149, { label: 'R₂ = 4 Ω' }) +
    wire(58, 149, 245, 149) + colorArrow([116, 134, 180, 134], loopInk) +
    colorArrow([121, 77, 181, 77], flowInk) +
    txt(151, 18, '实际电流 2 A · 顺时针', { size: 13, color: flowInk }) +
    txt(108, 58 - 16, '+') + txt(196, 42, '−') +
    txt(230, 72, '+') + txt(230, 136, '−') +
    txt(74, 90, '+') + txt(74, 118, '−') +
    txt(153, 111, '逆绕：+8 +4 −12 = 0 V', { color: loopInk, size: 13 }) +
    txt(151, 183, '顺绕：+12 −4 −8 = 0 V', { size: 13 }))
  const open = svg(325, 202, seg('sourceDC', 55, 58, 55, 149, { label: '12 V' }) +
    seg('resistor', 55, 58, 220, 58, { label: 'R 上压降为 0' }) + wire(55, 149, 220, 149) +
    node(220, 58) + node(220, 149) +
    '<line x1="220" y1="65" x2="220" y2="142" stroke="' + loopInk + '" stroke-dasharray="5 4"/>' +
    colorArrow([187, 78, 187, 131], loopInk) +
    txt(137, 104, 'I = 0 A', { size: 14, color: cutInk }) +
    txt(233, 60, 'a +', { anchor: 'start', size: 12 }) + txt(233, 150, 'b −', { anchor: 'start', size: 12 }) +
    txt(233, 105, 'Uₐᵦ', { anchor: 'start', size: 15, color: loopInk }) +
    txt(151, 183, '计入端电压：+12 −0 −Uₐᵦ = 0', { size: 13 }))
  return [closed, open]
}

export function openTap() {
  return svg(545, 281,
    seg('sourceDC', 54, 75, 54, 216, { label: '12 V' }) +
    wire(54, 75, 258, 75) + seg('resistor', 258, 75, 258, 145, { label: '2 Ω' }) +
    seg('resistor', 258, 145, 258, 216, { label: '4 Ω' }) + wire(54, 216, 258, 216) +
    seg('resistor', 258, 145, 435, 145, { label: '3 Ω' }) +
    dot(258, 145, 4) + node(435, 145) + wire(258, 216, 435, 216) + node(435, 216) +
    dot(258, 216) + ground(258, 216) +
    '<path d="M435 154V207" stroke="' + loopInk + '" stroke-dasharray="5 4"/>' +
    colorArrow([226, 87, 226, 130], flowInk) +
    txt(191, 108, '2 A', { color: flowInk }) +
    txt(163, 53, '电源上端 · 12 V', { size: 15 }) +
    txt(240, 147, 'C · 8 V', { anchor: 'end', size: 15 }) +
    txt(206, 236, 'GND', { size: 14 }) +
    colorArrow([318, 112, 377, 112], cutInk) +
    txt(456, 145, 'x · 8 V', { anchor: 'start', size: 14 }) + txt(456, 216, 'y · 0 V', { anchor: 'start', size: 14 }) +
    txt(310, 177, 'Iₓ = 0', { anchor: 'start', size: 15, color: cutInk }) +
    txt(340, 255, '跨开口 Uₓᵧ = 8 V', { size: 15, color: loopInk, weight: 700 }))
}

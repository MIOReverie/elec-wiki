import type { Directive } from 'vue'

const advice: Record<string, string> = {
  resistor: '电阻。先找它两端的节点，按参考方向用 U = IR 换算。',
  capacitor: '电容。两块极板之间是介质，关注端电压和充放电方向。',
  inductor: '电感。线圈电流建立或减小时，两端会出现感应电压。',
  winding: '变压器绕组。沿各绕组分别追踪回路，能量经磁耦合传递。',
  sourceDC: '直流电压源。正端电位比负端高出标注的电压。',
  sourceAC: '交流电压源。读清图中标的是瞬时值、峰值还是有效值。',
  sourceI: '电流源。箭头给出正电流方向，端电压由外部网络决定。',
  diode: '二极管。竖线一侧为阴极，正向电流从阳极流向阴极。',
  bjt: '双极型三极管。带箭头的是发射极，另两端是基极和集电极。',
  transistor: '晶体管位号。根据旁边的符号区分双极型管和场效应管，再找控制端。',
  nmos: '场效应管。栅极控制沟道，负载电流走漏极和源极。',
  opamp: '运算放大器。差分输入在宽边，输出在尖端，先找反馈路径。',
  switch: '开关或触点。看触点是否闭合，再沿闭合线路追踪通路。',
  motor: '电机。电气端子按相别接入，圆内 M 表示电机本体。',
  ground: '参考点。图中各节点电压通常相对于该点。',
  junction: '连接节点。相交线路在这里相连，可用 KCL 核对流入与流出的代数和。',
  terminal: '端子。先确认它连接的支路，再按图示参考点读端电压。',
  fuse: '熔断器。过电流持续达到动作条件时断开支路。',
  coil: '线圈。得电后驱动同编号的触点。',
  lamp: '指示灯。用它两端的电压和所在支路状态判断是否点亮。',
  meter: '测量仪表。先核对仪表类型和连接方式，再读图示量值。',
  gate: '逻辑门。沿输入到输出追踪，端子上的小圆点表示取反。',
  voltage: '电压标注。先核对两端和正负参考方向。',
  current: '电流标注。箭头为参考方向，正负读数决定实际流向。'
}

function identify(group: SVGGElement) {
  const has = (selector: string) => group.querySelector(':scope > ' + selector)
  if (has('rect[x="-9"][width="18"]')) return 'resistor'
  if (has('line[x1="-4"][x2="-4"]') && has('line[x1="4"][x2="4"]')) return 'capacitor'
  if (has('path[d^="M-5 -8 L5 0 L-5 8"]') || has('path[d^="M5 -8 L-5 0 L5 8"]')) return 'diode'
  if (has('line[x1="-10"][y1="-9"][y2="9"]')) return 'bjt'
  if (has('line[x1="-8"][y1="-8"][y2="18"]')) return 'nmos'
  if (has('path[d^="M-16 -22 L16 0 L-16 22"]')) return 'opamp'
  if (has('path[d*="a5 5 0 0 1 10 0"]')) return 'inductor'
  if (has('circle[r="12"]') && has('path[d*="L0 5"]')) return 'sourceAC'
  if (has('circle[r="14"]') && has('path.sf-solid')) return 'sourceI'
  if (has('line[x1="-5"][x2="-5"]') && has('line[x1="5"][x2="5"]')) return 'sourceDC'
  if (has('circle[r="10"]') && has('line[x1="-5"][y1="-5"][x2="5"][y2="5"]')) return 'lamp'
  if (has('circle[r="17"]') && has('text')) return group.querySelector('text')?.textContent === 'M' ? 'motor' : ''
  if (has('rect[x="-8"][width="16"][height="8"]')) return 'fuse'
  if (has('rect[x="-20"][width="40"][height="24"]')) return 'coil'
  if (has('circle[cx="-7"]') && has('circle[cx="7"]')) return 'switch'
  if (has('circle[cx="-8"]') && has('circle[cx="8"]')) return 'switch'
  return ''
}

function symbolLabel(value: string) {
  const compact = value.replace(/\s+/g, '')
  if (!compact || compact.length > 28) return ''
  const prefix = compact.match(/^([RCLDEUIQ][₀-₉\d_ₘₐᴸLPZ]*)(?=[:：=()（）]|$)/)?.[1]?.[0]
  return ({
    R: 'resistor', C: 'capacitor', L: 'inductor', D: 'diode', E: 'sourceDC',
    U: 'voltage', I: 'current', Q: 'transistor'
  } as Record<string, string>)[prefix || ''] || ''
}

export function prepareCircuit(svg: SVGSVGElement, title: string, infer: boolean) {
  if (title) svg.setAttribute('aria-label', title)
  const items = svg.querySelectorAll<SVGElement>(
    infer ? '[data-part], g[transform], .sf-dot, .sf-node, [data-reading], text' : '[data-part], [data-reading]'
  )
  let count = 0
  for (const part of items) {
    if (part.parentElement?.closest('[data-reading], [data-part], [data-inspect], [data-live-target]')) continue
    const label = part.dataset.label || (part.localName === 'text' ? part.textContent : part.querySelector('text')?.textContent)?.trim()
    const kind = part.dataset.part || (
      part.matches('.sf-dot') ? 'junction' :
      part.matches('.sf-node') ? 'terminal' :
      part.localName === 'g' ? identify(part as SVGGElement) :
      part.localName === 'text' ? symbolLabel(label || '') : ''
    )
    const message = part.dataset.reading || (advice[kind] && [label, advice[kind]].filter(Boolean).join(' · '))
    if (!message) continue
    part.dataset.inspect = message
    part.setAttribute('aria-label', message)
    part.setAttribute('role', 'img')
    part.setAttribute('tabindex', '0')
    count++
  }
  if (count) svg.setAttribute('role', 'group')
  return count
}

export const vCircuitInspection: Directive<HTMLElement, { title: string; infer: boolean }> = {
  mounted(el, { value }) {
    const readout = el.querySelector<HTMLElement>('.circuit-reading')
    if (!readout) return
    const initial = readout.textContent || ''
    const count = [...el.querySelectorAll('svg')].reduce(
      (total, svg) => total + prepareCircuit(svg, value.title, value.infer), 0
    )
    if (!count) return
    readout.hidden = false

    const inspect = (event: Event) => {
      const part = (event.target as Element).closest<SVGElement>('[data-inspect]')
      if (part) readout.textContent = part.dataset.inspect || initial
    }
    const clear = (event: FocusEvent | MouseEvent) => {
      const next = event.relatedTarget
      if (next instanceof Element && el.contains(next.closest('[data-inspect]'))) return
      const focused = document.activeElement?.closest<SVGElement>('[data-inspect]')
      readout.textContent = focused && el.contains(focused) ? focused.dataset.inspect || initial : initial
    }
    el.addEventListener('pointerover', inspect)
    el.addEventListener('pointerout', clear)
    el.addEventListener('focus', inspect, true)
    el.addEventListener('blur', clear, true)
    el.addEventListener('click', event => {
      const part = (event.target as Element).closest<SVGElement>('[data-inspect]')
      part?.focus({ preventScroll: true })
      inspect(event)
    })
  }
}

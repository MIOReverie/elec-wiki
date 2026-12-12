export type NodeName = 'GND' | 'A' | 'C' | 'B'
export interface MeshInputs { ea: number; eb: number; r1: number; r2: number; r3: number }
export const selectableNodes = ['A', 'C', 'B'] as const
export const meshPresets = [
  { label: '两源共同供电', ea: 12, eb: 9, r1: 3, r2: 3, r3: 6 },
  { label: '右源吸收功率', ea: 15, eb: 4, r1: 2, r2: 5, r3: 10 },
  { label: '中支路零电流', ea: 12, eb: -12, r1: 4, r2: 4, r3: 6 }
] as const

export const meshLoops = [
  { label: '左网孔', nodes: ['GND', 'A', 'C', 'GND'] },
  { label: '右网孔', nodes: ['GND', 'C', 'B', 'GND'] },
  { label: '外回路', nodes: ['GND', 'A', 'C', 'B', 'GND'] }
] satisfies { label: string; nodes: NodeName[] }[]

export function showNumber(n: number, places = 3) {
  // Remove binary noise at decimal rounding boundaries before formatting.
  const clean = Number(n.toPrecision(13))
  const scale = 10 ** places
  return (Math.sign(clean) * Math.round(Number((Math.abs(clean) * scale).toPrecision(13))) / scale).toString().replace('-', '−')
}

export function signed(n: number, places = 3) {
  const value = showNumber(n, places)
  return n > 0 && value !== '0' ? '+' + value : value
}

export function solveMesh(p: MeshInputs) {
  const v = { GND: 0, A: p.ea, B: p.eb, C: (p.ea / p.r1 + p.eb / p.r2) / (1 / p.r1 + 1 / p.r2 + 1 / p.r3) }
  const i1 = (v.A - v.C) / p.r1
  const i2 = (v.C - v.B) / p.r2
  const i3 = v.C / p.r3
  return {
    v, branches: [
      { id: 'r1', label: 'I₁', a: 'A', b: 'C', i: i1 },
      { id: 'r2', label: 'I₂', a: 'C', b: 'B', i: i2 },
      { id: 'r3', label: 'I₃', a: 'C', b: 'GND', i: i3 },
      { id: 'ea', label: 'Iₐ', a: 'GND', b: 'A', i: i1 },
      { id: 'eb', label: 'Iᵦ', a: 'GND', b: 'B', i: -i2 }
    ] satisfies { id: string; label: string; a: NodeName; b: NodeName; i: number }[]
  }
}

export type MeshSolution = ReturnType<typeof solveMesh>

export function cutTerms(solution: MeshSolution, inside: NodeName[]) {
  return solution.branches.flatMap(branch => {
    const direction = Number(inside.includes(branch.b)) - Number(inside.includes(branch.a))
    return direction === 0 ? [] : [{ ...branch, direction, contribution: direction * branch.i }]
  })
}

export function loopTerms(solution: MeshSolution, route: NodeName[]) {
  return route.slice(1).map((to, i) => {
    const from = route[i]
    const branch = solution.branches.find(b => b.a === from && b.b === to || b.b === from && b.a === to)
    if (!branch) throw Error('Loop must follow an existing branch')
    return { id: branch.id, from, to, direction: branch.a === from ? 1 : -1, delta: solution.v[to] - solution.v[from] }
  })
}

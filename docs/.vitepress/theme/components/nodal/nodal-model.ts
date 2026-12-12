export interface NodalParameters {
  r1: number
  r2: number
  r12: number
  injection: number
  groundSource: number
  bridgeSource: number
}

export type NodalMode = 'ordinary' | 'floating'

export const nodalPresets = [
  { label: '普通双结点', mode: 'ordinary', r1: 2, r2: 3, r12: 4, injection: 4, groundSource: 3, bridgeSource: 3 },
  { label: '悬浮电压源', mode: 'floating', r1: 2, r2: 3, r12: 4, injection: 4, groundSource: 3, bridgeSource: 3 },
  { label: '桥路电流反向', mode: 'ordinary', r1: 2, r2: 3, r12: 4, injection: 1, groundSource: 9, bridgeSource: 3 }
] as const

export function formatNodal(value: number, digits = 3) {
  return Number(value.toFixed(digits)).toString().replace('-', '−')
}

export function solveNodal(p: NodalParameters, mode: NodalMode) {
  // kΩ、mS、mA 与 V 相互配套：1 mS × 1 V = 1 mA。
  const g1 = 1 / p.r1
  const g2 = 1 / p.r2
  const g12 = 1 / p.r12
  const g11 = g1 + g12
  const g22 = g2 + g12
  const i1Source = p.injection
  const i2Source = g2 * p.groundSource
  const floating = mode === 'floating'

  let v1: number
  let v2: number
  if (floating) {
    // 两个 KCL 相加先消掉内部支路，再代入 V₁ = V₂ + E₁₂。
    v2 = (i1Source + i2Source - g1 * p.bridgeSource) / (g1 + g2)
    v1 = v2 + p.bridgeSource
  } else {
    const det = g1 * g2 + g12 * (g1 + g2)
    v1 = (g22 * i1Source + g12 * i2Source) / det
    v2 = (g12 * i1Source + g11 * i2Source) / det
  }
  const i1 = g1 * v1
  const i2 = g2 * (v2 - p.groundSource)
  const i12 = g12 * (v1 - v2)
  const iv = floating ? i1Source - i1 - i12 : 0
  return {
    g1, g2, g12, floating,
    system: floating
      ? [[g11, -g12, 1], [-g12, g22, -1], [1, -1, 0]]
      : [[g11, -g12], [-g12, g22]],
    rhs: floating ? [i1Source, i2Source, p.bridgeSource] : [i1Source, i2Source],
    unknowns: floating ? [v1, v2, iv] : [v1, v2],
    i1, i2, i12, iv, v1, v2,
    residual: [i1 + i12 + iv - i1Source, i2 - i12 - iv]
  }
}

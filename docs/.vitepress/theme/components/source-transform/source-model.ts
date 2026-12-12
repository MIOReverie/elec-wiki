export type LoadCondition = 'loaded' | 'open' | 'short'
export interface SourceParameters { e: number; r0: number; rl: number }

export function sourceNumber(value: number, digits = 3) {
  return Number(value.toFixed(digits)).toString()
}

export function solvePort({ e, r0, rl }: SourceParameters, condition: LoadCondition) {
  const is = e / r0
  const i = condition === 'open' ? 0 : condition === 'short' ? is : e / (r0 + rl)
  const u = condition === 'short' ? 0 : condition === 'open' ? e : rl * i
  return {
    is, i, u, loadPower: u * i,
    seriesCurrent: i, shuntCurrent: u / r0,
    seriesLoss: r0 * i ** 2, shuntLoss: u ** 2 / r0,
    voltageSourcePower: e * i, currentSourcePower: u * is
  }
}

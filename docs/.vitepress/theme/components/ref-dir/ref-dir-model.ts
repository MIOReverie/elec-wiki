export interface RefDirParameters {
  drive: number
  storage: number
  portResistance: number
}

export const driveResistance = 2

export const refDirPresets = [
  { label: '纯电阻负载', drive: 12, storage: 0, portResistance: 4 },
  { label: '储能端吸收', drive: 14, storage: 8, portResistance: 4 },
  { label: '储能端回馈', drive: 6, storage: 12, portResistance: 4 }
] as const

export function refNumber(value: number, digits = 3) {
  return Number(value.toFixed(digits)).toString().replace('-', '−')
}

export function solveRefDir(p: RefDirParameters, associated: boolean, reverseVoltage: boolean) {
  const actualCurrent = (p.drive - p.storage) / (driveResistance + p.portResistance)
  const voltageAB = p.storage + actualCurrent * p.portResistance
  const voltageSign = reverseVoltage ? -1 : 1
  const currentSign = associated ? voltageSign : -voltageSign
  const voltage = voltageAB * voltageSign
  const current = actualCurrent * currentSign
  const product = voltage * current
  const absorbed = associated ? product : -product

  return {
    actualCurrent, voltageAB, voltageSign, currentSign, voltage, current, product, absorbed,
    driveLoss: actualCurrent ** 2 * driveResistance,
    portLoss: actualCurrent ** 2 * p.portResistance,
    driveSourcePower: -p.drive * actualCurrent,
    storageSourcePower: p.storage * actualCurrent
  }
}

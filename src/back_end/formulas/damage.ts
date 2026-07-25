export function calcDefenseMitigation(defense: number): number {
  if (defense <= 0) return 0
  return 90 * (1 - Math.exp(-defense / 24.7))
}

export function applyDefense(rawDamage: number, defense: number): number {
  const mitigation = calcDefenseMitigation(defense) / 100
  return Math.max(1, Math.floor(rawDamage * (1 - mitigation)))
}

export function rollCrit(
  damage: number,
  critChance: number,
  critDamage: number
): { finalDamage: number; isCrit: boolean } {
  const isCrit = Math.random() < critChance
  return {
    finalDamage: isCrit ? Math.floor(damage * critDamage) : damage,
    isCrit,
  }
}

export function calcScaledDamage(
  scales: Array<{ statValue: number; percentage: number }>
): number {
  return scales.reduce((sum, s) => sum + (s.statValue * s.percentage) / 100, 0)
}

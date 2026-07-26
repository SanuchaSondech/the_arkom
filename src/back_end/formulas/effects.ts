export function calcDotDamage(
  baseValue: number,
  scales: Array<{ statValue: number; percentage: number }>
): number {
  const bonus = scales.reduce((sum, s) => sum + (s.statValue * s.percentage) / 100, 0)
  return Math.max(1, Math.floor(baseValue + bonus))
}

export function calcSlowMultiplier(baseValue: number): number {
  return Math.max(0.1, 1 - baseValue / 100)
}

export function calcLifesteal(damageDone: number, baseValue: number): number {
  return Math.floor(damageDone * (baseValue / 100))
}

export function rollEffectChance(chance: number): boolean {
  return Math.random() < chance
}

export function totalXpForLevel(level: number): number {
  if (level <= 1) return 0
  return 5 * (level - 1) * level
}

export function xpNeededForNextLevel(currentLevel: number): number {
  return currentLevel * 10
}

export function calcLevelFromXP(totalXP: number): number {
  if (totalXP <= 0) return 1
  return Math.floor((1 + Math.sqrt(1 + totalXP / 1.25)) / 2)
}

export function calcXPProgress(totalXP: number): { level: number; currentXP: number; neededXP: number } {
  const level = calcLevelFromXP(totalXP)
  const xpAtCurrentLevel = totalXpForLevel(level)
  const neededXP = xpNeededForNextLevel(level)
  return {
    level,
    currentXP: totalXP - xpAtCurrentLevel,
    neededXP,
  }
}

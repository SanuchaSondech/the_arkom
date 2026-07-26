export function calcEnemyHP(baseHp: number, hpMultiplier: number): number {
  return Math.floor(baseHp * hpMultiplier)
}

export function calcEnemyAtk(baseAtk: number, atkMultiplier: number): number {
  return Math.floor(baseAtk * atkMultiplier)
}

export function calcSpawnInterval(spawnRate: number): number {
  if (spawnRate <= 0) return Infinity
  return 1 / spawnRate
}

export interface RarityEntry {
  id: number
  name: string
  drop_weight: number
}

export interface WeightedEntry {
  rarityId: number
  adjustedWeight: number
}

export function calcAdjustedWeight(baseWeight: number, luck: number): number {
  if (luck <= 0) return baseWeight
  return Math.pow(baseWeight, 50 / (50 + luck))
}

export function buildDropPool(rarities: RarityEntry[], luck: number): WeightedEntry[] {
  return rarities.map(r => ({
    rarityId: r.id,
    adjustedWeight: calcAdjustedWeight(r.drop_weight, luck),
  }))
}

export function rollFromPool(pool: WeightedEntry[]): number {
  const totalWeight = pool.reduce((sum, e) => sum + e.adjustedWeight, 0)
  let roll = Math.random() * totalWeight
  for (const entry of pool) {
    roll -= entry.adjustedWeight
    if (roll <= 0) return entry.rarityId
  }
  return pool[pool.length - 1].rarityId
}

import { buildDropPool, rollFromPool, type RarityEntry } from '../formulas'

export interface ItemData {
  id: number
  name: string
  rarity_id: number
}

export interface LootResult {
  item: ItemData
  rarityId: number
}

export function generateLoot(params: {
  rarities: RarityEntry[]
  items: ItemData[]
  luck: number
  isBossKill: boolean
  sItems?: ItemData[]
}): LootResult | null {
  const { rarities, items, luck, isBossKill, sItems = [] } = params

  if (isBossKill) {
    if (sItems.length === 0) return null
    const item = sItems[Math.floor(Math.random() * sItems.length)]
    return { item, rarityId: item.rarity_id }
  }

  const pool = buildDropPool(rarities, luck)
  const rolledRarityId = rollFromPool(pool)
  const candidates = items.filter(i => i.rarity_id === rolledRarityId)
  if (candidates.length === 0) return null

  const item = candidates[Math.floor(Math.random() * candidates.length)]
  return { item, rarityId: rolledRarityId }
}

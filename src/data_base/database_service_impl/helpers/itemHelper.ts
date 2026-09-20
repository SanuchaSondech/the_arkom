import type {
  IMasterDataManager,
  DetailedItemDTO,
  DetailedChestTypeDTO,
  ItemEffectDetail,
  ItemCategoryMasterData,
} from '../../database_services/IMasterDataManager'
import { getChestSpriteConfig } from './animationHelper'

export function buildItemDetail(
  itemId: number,
  manager: IMasterDataManager
): DetailedItemDTO | undefined {
  const item = manager.items.getRaw(itemId)
  if (!item) return undefined

  const rarity = manager.lookups.rarity(item.rarity_id)
  let categories: ItemCategoryMasterData[] = []
  if (item.item_categories && item.item_categories.length > 0) {
    categories = item.item_categories
      .map((name) => manager.lookups.itemCategoryByName(name))
      .filter((c): c is ItemCategoryMasterData => c !== undefined)
  } else {
    const categoryMappings = manager.items.getCategoryMappings(itemId)
    categories = categoryMappings
      .map((m) => manager.lookups.itemCategory(m.category_id))
      .filter((c): c is NonNullable<typeof c> => c !== undefined)
  }

  const rawEffects = manager.items.getEffects(itemId)
  const effects: ItemEffectDetail[] = rawEffects.map((e) => {
    const statType = manager.lookups.statType(e.stat_type_id)
    return {
      ...e,
      is_percent: e.is_percent ?? false,
      statName: statType ? statType.name : 'unknown',
    }
  })

  return {
    ...item,
    special_tags: item.special_tags ?? [],
    rarity,
    categories,
    effects,
  }
}

export function buildAllItemDetails(manager: IMasterDataManager): DetailedItemDTO[] {
  const items = manager.items.getAllRaw()
  return items
    .map((item) => buildItemDetail(item.id, manager))
    .filter((d): d is DetailedItemDTO => d !== undefined)
}

export function buildChestTypeDetail(
  chestTypeId: number,
  manager: IMasterDataManager
): DetailedChestTypeDTO | undefined {
  const chest = manager.chests.getRaw(chestTypeId)
  if (!chest) return undefined

  const minRarity = manager.lookups.rarity(chest.min_rarity_id)
  const maxRarity = manager.lookups.rarity(chest.max_rarity_id)
  const spriteConfig = getChestSpriteConfig(chest)

  return {
    ...chest,
    minRarity,
    maxRarity,
    spriteConfig,
  }
}

export function buildAllChestTypeDetails(
  manager: IMasterDataManager
): DetailedChestTypeDTO[] {
  const chests = manager.chests.getAllRaw()
  return chests
    .map((c) => buildChestTypeDetail(c.id, manager))
    .filter((d): d is DetailedChestTypeDTO => d !== undefined)
}

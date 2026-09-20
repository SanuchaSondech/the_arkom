import type {
  IMasterDataManager,
  DetailedItemDTO,
  ItemEffectDetail,
  ItemCategoryMasterData,
} from '../../database_services/IMasterDataManager'

export function buildItemDetail(
  itemId: number,
  manager: IMasterDataManager
): DetailedItemDTO | undefined {
  const item = manager.getItem(itemId)
  if (!item) return undefined

  const rarity = manager.getRarity(item.rarity_id)
  let categories: ItemCategoryMasterData[] = []
  if (item.item_categories && item.item_categories.length > 0) {
    categories = item.item_categories
      .map((name) => manager.getItemCategoryByName(name))
      .filter((c): c is ItemCategoryMasterData => c !== undefined)
  } else {
    const categoryMappings = manager.getItemCategoryMappingsByItemId(itemId)
    categories = categoryMappings
      .map((m) => manager.getItemCategory(m.category_id))
      .filter((c): c is NonNullable<typeof c> => c !== undefined)
  }

  const rawEffects = manager.getItemEffectsByItemId(itemId)
  const effects: ItemEffectDetail[] = rawEffects.map((e) => {
    const statType = manager.getStatType(e.stat_type_id)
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
  const items = manager.getAllItems()
  return items
    .map((item) => buildItemDetail(item.id, manager))
    .filter((d): d is DetailedItemDTO => d !== undefined)
}

export function buildChestTypeDetail(
  chestTypeId: number,
  manager: IMasterDataManager
): import('../../database_services/IMasterDataManager').DetailedChestTypeDTO | undefined {
  const chest = manager.getChestType(chestTypeId)
  if (!chest) return undefined

  const minRarity = manager.getRarity(chest.min_rarity_id)
  const maxRarity = manager.getRarity(chest.max_rarity_id)

  return {
    ...chest,
    minRarity,
    maxRarity,
  }
}

export function buildAllChestTypeDetails(
  manager: IMasterDataManager
): import('../../database_services/IMasterDataManager').DetailedChestTypeDTO[] {
  const chests = manager.getAllChestTypes()
  return chests
    .map((c) => buildChestTypeDetail(c.id, manager))
    .filter((d): d is import('../../database_services/IMasterDataManager').DetailedChestTypeDTO => d !== undefined)
}

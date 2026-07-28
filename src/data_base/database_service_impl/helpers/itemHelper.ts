import type {
  IMasterDataManager,
  DetailedItemDTO,
  ItemEffectDetail,
} from '../../database_services/IMasterDataManager'

export function buildItemDetail(
  itemId: number,
  manager: IMasterDataManager
): DetailedItemDTO | undefined {
  const item = manager.getItem(itemId)
  if (!item) return undefined

  const rarity = manager.getRarity(item.rarity_id)
  const categoryMappings = manager.getItemCategoryMappingsByItemId(itemId)
  const categories = categoryMappings
    .map((m) => manager.getItemCategory(m.category_id))
    .filter((c): c is NonNullable<typeof c> => c !== undefined)

  const rawEffects = manager.getItemEffectsByItemId(itemId)
  const effects: ItemEffectDetail[] = rawEffects.map((e) => {
    const statType = manager.getStatType(e.stat_type_id)
    return {
      ...e,
      statName: statType ? statType.name : 'unknown',
    }
  })

  return {
    ...item,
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

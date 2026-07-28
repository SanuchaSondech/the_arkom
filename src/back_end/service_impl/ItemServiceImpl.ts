import type { IItemService } from '../services/IItemService'
import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedItemDTO, ItemEffectDetail } from '../../types'

export class ItemServiceImpl implements IItemService {
  public getItemDetail(itemId: number): DetailedItemDTO | null {
    const item = MasterDataManager.getItem(itemId)
    if (!item) return null

    // 1. ดึงข้อมูลระดับความหายาก (RarityMasterData)
    const rarity = MasterDataManager.getRarity(item.rarity_id) || null

    // 2. ดึงรายการหมวดหมู่ของไอเทมผ่าน Junction Table (ItemCategoryMapping ↔ ItemCategory)
    const categoryMappings = MasterDataManager.getItemCategoryMappingsByItemId(itemId)
    const categories = categoryMappings
      .map((m) => MasterDataManager.getItemCategory(m.category_id))
      .filter((c): c is NonNullable<typeof c> => c !== undefined)

    // 3. ดึงบัฟ/เอฟเฟกต์ที่ไอเทมนี้บวกเพิ่ม พร้อมแปล stat_type_id เป็น statName
    const rawEffects = MasterDataManager.getItemEffectsByItemId(itemId)
    const effects: ItemEffectDetail[] = rawEffects.map((e) => {
      const statType = MasterDataManager.getStatType(e.stat_type_id)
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

  public getAllItemDetails(): DetailedItemDTO[] {
    const items = MasterDataManager.getAllItems()
    return items
      .map((item) => this.getItemDetail(item.id))
      .filter((d): d is DetailedItemDTO => d !== null)
  }
}

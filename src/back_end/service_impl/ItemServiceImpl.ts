import type { DetailedItemDTO } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'
import { openChest } from '../helpers'
import { PendingChoices, RunCache } from '../runtime'
import type { IItemService, TakeItemResult } from '../services/IItemService'

export class ItemServiceImpl implements IItemService {
  public openChest(chestType: ChestType): DetailedItemDTO[] {
    // หีบนี้เปิดค้างอยู่แล้ว (front_end เรียกซ้ำ) → คืนชุดเดิม ไม่สุ่มใหม่
    const pending = PendingChoices.getChest(chestType)
    if (pending) return [...pending]

    const luck = RunCache.getPlayerStats()?.luck ?? 0
    const items = openChest({ chestType, luck })
    if (items.length > 0) PendingChoices.setChest(chestType, items)
    return [...items]
  }

  public takeItem(itemId: number): TakeItemResult | null {
    // ต้องเป็นไอเทมในหีบที่เปิดให้ และยังไม่ได้เลือก (กันดับเบิลคลิกได้ 2 ชิ้น)
    if (!PendingChoices.hasChestItem(itemId)) return null
    PendingChoices.clearChest()

    const itemIds = [...GameSessionManager.getInventoryItemIds(), itemId]
    GameSessionManager.setInventoryItemIds(itemIds)

    // ไอเทมเปลี่ยน = สเตตัสและ special tag ที่จำไว้ใช้ไม่ได้แล้ว
    RunCache.invalidatePlayer()
    const stats = RunCache.getPlayerStats()

    if (stats && GameSessionManager.getPlayerHp() > stats.maxHp) {
      GameSessionManager.setPlayerHp(stats.maxHp)
    }

    return { itemIds, stats }
  }

  public getInventory(): number[] {
    return GameSessionManager.getInventoryItemIds()
  }

  public getInventoryDetails(): DetailedItemDTO[] {
    return this.getInventory()
      .map((id) => MasterDataManager.items.get(id))
      .filter((d): d is DetailedItemDTO => d !== undefined)
  }
}

import type { DetailedItemDTO } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'
import { openChest } from '../helpers'
import { RunCache } from '../runtime'
import type { IItemService, TakeItemResult } from '../services/IItemService'

export class ItemServiceImpl implements IItemService {
  public openChest(chestType: ChestType): DetailedItemDTO[] {
    const luck = RunCache.getPlayerStats()?.luck ?? 0
    return openChest({ chestType, luck })
  }

  public takeItem(itemId: number): TakeItemResult {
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

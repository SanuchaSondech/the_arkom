import type { DetailedItemDTO } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'
import { openChest } from '../helpers'
import type { IItemService } from '../services/IItemService'

export class ItemServiceImpl implements IItemService {
  public openChest(chestType: ChestType, luck: number): DetailedItemDTO[] {
    return openChest({ chestType, luck })
  }

  public takeItem(itemId: number): number[] {
    const updated = [...GameSessionManager.getInventoryItemIds(), itemId]
    GameSessionManager.setInventoryItemIds(updated)
    return updated
  }

  public getInventory(): number[] {
    return GameSessionManager.getInventoryItemIds()
  }

  public getInventoryDetails(): DetailedItemDTO[] {
    return this.getInventory()
      .map((id) => MasterDataManager.getItemDetail(id))
      .filter((d): d is DetailedItemDTO => d !== undefined)
  }
}

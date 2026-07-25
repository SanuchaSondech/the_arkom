import type { IMapService, MapSelectableDTO } from '../services/IMapService'
import { MasterDataManager, SaveManager } from '../../data_base/database_services'

export class MapServiceImpl implements IMapService {
  public getSelectableMaps(): MapSelectableDTO[] {
    const maps = MasterDataManager.getAllMaps()
    const save = SaveManager.load()

    return maps.map((map) => {
      const isUnlocked = save.unlockedMaps.includes(map.id)
      return {
        ...map,
        isUnlocked,
        canEnter: isUnlocked,
      }
    })
  }

  public canEnterMap(mapId: number): boolean {
    const save = SaveManager.load()
    return save.unlockedMaps.includes(mapId)
  }
}

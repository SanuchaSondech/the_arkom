import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import { MAP_CONFIG } from '../config/gameConfig'
import type { IMapService, MapSelectableDTO } from '../services/IMapService'

export class MapServiceImpl implements IMapService {
  public getSelectableMaps(): MapSelectableDTO[] {
    const save = SaveManager.load()

    return MasterDataManager.maps.getAll().map((map) => {
      const isUnlocked = save.unlockedMaps.includes(map.id)
      return { ...map, isUnlocked, canEnter: isUnlocked }
    })
  }

  public canEnterMap(mapId: number): boolean {
    return SaveManager.load().unlockedMaps.includes(mapId)
  }

  public getMapBounds(mapId: number = GameSessionManager.getSelectedMapId()): { width: number; height: number } {
    const map = MasterDataManager.maps.get(mapId)
    if (!map) return { width: MAP_CONFIG.FALLBACK_WIDTH, height: MAP_CONFIG.FALLBACK_HEIGHT }
    return { width: map.width, height: map.height }
  }

  public clampToMap(x: number, y: number): { x: number; y: number } {
    const { width, height } = this.getMapBounds()
    return {
      x: Math.min(width, Math.max(0, x)),
      y: Math.min(height, Math.max(0, y)),
    }
  }
}

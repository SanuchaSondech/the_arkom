import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import type { IMapService, MapSelectableDTO } from '../services/IMapService'

/** ขนาดฉากที่ใช้เมื่อยังหาแผนที่ไม่เจอ เพื่อให้เปิดฉากได้โดยไม่พัง */
const FALLBACK_BOUNDS = { width: 2000, height: 2000 }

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
    if (!map) return { ...FALLBACK_BOUNDS }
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

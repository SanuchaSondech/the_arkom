import type { IMasterDataManager, DetailedMapDTO } from '../../database_services/IMasterDataManager'

export function buildMapDetail(
  mapId: number,
  manager: IMasterDataManager
): DetailedMapDTO | undefined {
  const map = manager.maps.getRaw(mapId)
  if (!map) return undefined

  return {
    ...map,
  }
}

export function buildAllMapDetails(manager: IMasterDataManager): DetailedMapDTO[] {
  const maps = manager.maps.getAllRaw()
  return maps
    .map((m) => buildMapDetail(m.id, manager))
    .filter((d): d is DetailedMapDTO => d !== undefined)
}

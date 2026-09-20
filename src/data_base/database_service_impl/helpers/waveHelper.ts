import type {
  IMasterDataManager,
  DetailedWaveDTO,
  WaveEnemyDetail,
} from '../../database_services/IMasterDataManager'

export function buildWaveDetail(
  waveId: number,
  manager: IMasterDataManager
): DetailedWaveDTO | undefined {
  const wave = manager.waves.getRaw(waveId)
  if (!wave) return undefined

  const rawWaveEnemies = manager.waves.getEnemies(waveId)
  const enemies: WaveEnemyDetail[] = rawWaveEnemies.map((we) => {
    const enemy = manager.enemies.get(we.enemy_id)
    return {
      ...we,
      enemy,
    }
  })

  return {
    ...wave,
    enemies,
  }
}

export function buildAllWaveDetails(manager: IMasterDataManager): DetailedWaveDTO[] {
  const waves = manager.waves.getAllRaw()
  return waves
    .map((w) => buildWaveDetail(w.id, manager))
    .filter((d): d is DetailedWaveDTO => d !== undefined)
}

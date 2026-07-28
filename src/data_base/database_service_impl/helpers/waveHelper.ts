import type {
  IMasterDataManager,
  DetailedWaveDTO,
  WaveEnemyDetail,
} from '../../database_services/IMasterDataManager'

export function buildWaveDetail(
  waveId: number,
  manager: IMasterDataManager
): DetailedWaveDTO | undefined {
  const wave = manager.getWave(waveId)
  if (!wave) return undefined

  const rawWaveEnemies = manager.getWaveEnemiesByWaveId(waveId)
  const enemies: WaveEnemyDetail[] = rawWaveEnemies.map((we) => {
    const enemy = manager.getEnemyDetail(we.enemy_id)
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
  const waves = manager.getAllWaves()
  return waves
    .map((w) => buildWaveDetail(w.id, manager))
    .filter((d): d is DetailedWaveDTO => d !== undefined)
}

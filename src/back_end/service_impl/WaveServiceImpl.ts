import { WaveSubPhase } from '../../types'
import type { DetailedEnemyDTO } from '../../data_base/database_services'
import { GameSessionManager } from '../../data_base/database_services'
import {
  WavePhase,
  calcWaveDuration,
  defaultRng,
  nextWavePhase,
  pickOne,
  shouldSpawnElite,
} from '../formulas'
import { buildSpawnPlan, findWaveBoss, findWaveElites, getWaveByNumber, getWaveCount } from '../helpers'
import type {
  IWaveService,
  SpawnPlanEntry,
  WaveEvent,
  WaveTickInput,
  WaveTickResult,
} from '../services/IWaveService'
import { WaveEventType } from '../services/IWaveService'

export class WaveServiceImpl implements IWaveService {
  public tick(input: WaveTickInput): WaveTickResult {
    const wave = getWaveByNumber(input.waveNumber)
    const durationSec = this.getWaveDuration(input.waveNumber)
    const events: WaveEvent[] = []

    // หัวหน้าโผล่ได้เฉพาะตอนที่ wave ยังเดินอยู่เท่านั้น
    if (input.phase === WavePhase.SPAWNING) {
      if (shouldSpawnElite(input.deltaSec, input.secSinceLastElite, defaultRng)) {
        const elite = pickOne(findWaveElites(wave))
        if (elite) events.push({ type: WaveEventType.SPAWN_ELITE, enemy: elite })
      }
    }

    const phase = nextWavePhase({
      phase: input.phase,
      elapsedSec: input.elapsedSec,
      durationSec,
      hasAliveMinions: input.hasAliveMinions,
      isBossDefeated: input.isBossDefeated,
      isChestResolved: input.isChestResolved,
    })

    // ยิง event เฉพาะ "ตอนเปลี่ยนเฟส" เท่านั้น ไม่ใช่ทุกเฟรมที่อยู่ในเฟสนั้น
    if (phase !== input.phase) {
      switch (phase) {
        case WavePhase.CLEARING:
          events.push({ type: WaveEventType.CLEAR_MINIONS })
          break
        case WavePhase.BOSS_FIGHT: {
          const boss = findWaveBoss(wave)
          events.push({ type: WaveEventType.SPAWN_BOSS, enemy: boss ?? undefined })
          break
        }
        case WavePhase.CHEST_OPEN:
          events.push({ type: WaveEventType.OPEN_BOSS_CHEST })
          break
        case WavePhase.COMPLETED:
          events.push({ type: WaveEventType.WAVE_COMPLETED })
          break
        default:
          break
      }
    }

    return {
      phase,
      events,
      durationSec,
      remainingSec: Math.max(0, durationSec - input.elapsedSec),
    }
  }

  public getWaveDuration(waveNumber: number): number {
    // เล่นเลยจำนวน wave ที่มีข้อมูลไปแล้ว ให้ใช้สูตรไต่ 1-4 นาทีต่อ
    // (ไม่ยืมเวลาของ wave สุดท้ายมาใช้ซ้ำ เพราะจะขัดกับ "ยิ่ง wave สูงยิ่งใช้เวลานาน")
    if (waveNumber > getWaveCount()) return calcWaveDuration(waveNumber)

    const wave = getWaveByNumber(waveNumber)
    if (wave && wave.time_end !== undefined && wave.time_end !== null) {
      const duration = wave.time_end - wave.time_start
      if (duration > 0) return duration
    }

    return calcWaveDuration(waveNumber)
  }

  public getSpawnPlan(waveNumber: number): SpawnPlanEntry[] {
    return buildSpawnPlan(getWaveByNumber(waveNumber))
  }

  public getBoss(waveNumber: number): DetailedEnemyDTO | null {
    return findWaveBoss(getWaveByNumber(waveNumber))
  }

  public advanceWave(): number {
    const next = GameSessionManager.getCurrentWave() + 1
    GameSessionManager.setCurrentWave(next)
    GameSessionManager.setWaveElapsedSec(0)
    GameSessionManager.setWavePhase(WaveSubPhase.SPAWNING)
    return next
  }
}

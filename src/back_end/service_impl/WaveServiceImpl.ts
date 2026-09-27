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
  type WaveTransitionInput,
} from '../formulas'
import { buildSpawnPlan, findWaveBoss, findWaveElites, getWaveByNumber, getWaveCount } from '../helpers'
import { RunCache } from '../runtime'
import type { IWaveService, SpawnPlanEntry, WaveEvent, WaveTickResult } from '../services/IWaveService'
import { WaveEventType } from '../services/IWaveService'

/**
 * เฟสของ back_end ละเอียดกว่า WaveSubPhase ใน session (types/ แก้ไม่ได้)
 * จึงแปลงเป็นเฟสหยาบตอนเขียนลง session และแปลงกลับตอนโหลดเซฟ
 */
function toSubPhase(phase: WavePhase): WaveSubPhase {
  switch (phase) {
    case WavePhase.SPAWNING:
      return WaveSubPhase.SPAWNING
    case WavePhase.CLEARING:
    case WavePhase.BOSS_FIGHT:
      return WaveSubPhase.BOSS_ARRIVED
    case WavePhase.CHEST_OPEN:
      return WaveSubPhase.BOSS_DEFEATED
    case WavePhase.COMPLETED:
      return WaveSubPhase.COMPLETED
  }
}

/**
 * โหลดเซฟกลับมาตอนบอสมาแล้ว → เริ่มที่ CLEARING
 * เฟรมถัดไปจอว่าง ระบบจะเข้า BOSS_FIGHT และสั่งสปอนบอสใหม่ให้เอง
 */
function fromSubPhase(phase: WaveSubPhase): WavePhase {
  switch (phase) {
    case WaveSubPhase.SPAWNING:
      return WavePhase.SPAWNING
    case WaveSubPhase.BOSS_ARRIVED:
      return WavePhase.CLEARING
    case WaveSubPhase.BOSS_DEFEATED:
      return WavePhase.CHEST_OPEN
    case WaveSubPhase.COMPLETED:
      return WavePhase.COMPLETED
  }
}

export class WaveServiceImpl implements IWaveService {
  /** ใช้ซ้ำทุกเฟรม — ไม่สร้างออบเจกต์ใหม่ใน game loop */
  private readonly events: WaveEvent[] = []
  private readonly result: WaveTickResult = {
    waveNumber: 0,
    phase: WavePhase.SPAWNING,
    events: this.events,
    durationSec: 0,
    remainingSec: 0,
  }
  private readonly transition: WaveTransitionInput = {
    phase: WavePhase.SPAWNING,
    elapsedSec: 0,
    durationSec: 0,
    hasAliveMinions: false,
    isBossDefeated: false,
    isChestResolved: false,
  }

  public tick(deltaSec: number, aliveMinions: number): WaveTickResult {
    const waveNumber = GameSessionManager.getCurrentWave()
    const loop = RunCache.waveLoop

    // wave ใหม่ หรือเพิ่งโหลดเซฟ → ตั้ง state loop จาก session
    if (loop.waveNumber !== waveNumber) {
      RunCache.resetWaveLoop(
        waveNumber,
        fromSubPhase(GameSessionManager.getWavePhase()),
        this.getWaveDuration(waveNumber)
      )
    }

    this.events.length = 0
    let elapsedSec = GameSessionManager.getWaveElapsedSec()

    // เวลาเดินและหัวหน้าโผล่ได้เฉพาะตอนที่ wave ยังสปอนอยู่
    if (loop.phase === WavePhase.SPAWNING) {
      elapsedSec = GameSessionManager.addWaveElapsedSec(deltaSec)
      loop.secSinceLastElite += deltaSec

      if (shouldSpawnElite(deltaSec, loop.secSinceLastElite, defaultRng)) {
        const elite = pickOne(findWaveElites(getWaveByNumber(waveNumber)))
        if (elite) {
          this.events.push({ type: WaveEventType.SPAWN_ELITE, enemy: elite })
          loop.secSinceLastElite = 0
        }
      }
    }

    const t = this.transition
    t.phase = loop.phase
    t.elapsedSec = elapsedSec
    t.durationSec = loop.durationSec
    t.hasAliveMinions = aliveMinions > 0
    t.isBossDefeated = loop.bossDefeated
    t.isChestResolved = loop.chestResolved
    const phase = nextWavePhase(t)

    // ยิง event เฉพาะ "ตอนเปลี่ยนเฟส" เท่านั้น ไม่ใช่ทุกเฟรมที่อยู่ในเฟสนั้น
    if (phase !== loop.phase) {
      loop.phase = phase
      GameSessionManager.setWavePhase(toSubPhase(phase))
      this.pushTransitionEvent(phase, waveNumber)
    }

    const r = this.result
    r.waveNumber = waveNumber
    r.phase = phase
    r.durationSec = loop.durationSec
    r.remainingSec = Math.max(0, loop.durationSec - elapsedSec)
    return r
  }

  public notifyBossDefeated(): void {
    RunCache.waveLoop.bossDefeated = true
  }

  public notifyChestResolved(): void {
    RunCache.waveLoop.chestResolved = true
  }

  public getCurrentWave(): number {
    return GameSessionManager.getCurrentWave()
  }

  public getWaveDuration(waveNumber: number = this.getCurrentWave()): number {
    // เล่นเลยจำนวน wave ที่มีข้อมูลไปแล้ว ให้ใช้สูตรต่อ
    // (ไม่ยืมเวลาของ wave สุดท้ายมาใช้ซ้ำ เพราะจะขัดกับ "ยิ่ง wave สูงยิ่งใช้เวลานาน")
    if (waveNumber > getWaveCount()) return calcWaveDuration(waveNumber)

    const wave = getWaveByNumber(waveNumber)
    if (wave && wave.time_end !== undefined && wave.time_end !== null) {
      const duration = wave.time_end - wave.time_start
      if (duration > 0) return duration
    }

    return calcWaveDuration(waveNumber)
  }

  public getSpawnPlan(waveNumber: number = this.getCurrentWave()): SpawnPlanEntry[] {
    return buildSpawnPlan(getWaveByNumber(waveNumber))
  }

  public getBoss(waveNumber: number = this.getCurrentWave()): DetailedEnemyDTO | null {
    return findWaveBoss(getWaveByNumber(waveNumber))
  }

  public advanceWave(): number {
    const next = GameSessionManager.getCurrentWave() + 1
    GameSessionManager.setCurrentWave(next)
    GameSessionManager.setWaveElapsedSec(0)
    GameSessionManager.setWavePhase(WaveSubPhase.SPAWNING)
    RunCache.resetWaveLoop(next, WavePhase.SPAWNING, this.getWaveDuration(next))
    return next
  }

  /**
   * Input: phase - เฟสที่เพิ่งเปลี่ยนเข้า, waveNumber - wave ปัจจุบัน
   * Process: เพิ่ม event ที่ front_end ต้องทำเมื่อเข้าเฟสนั้น
   * Output: void
   */
  private pushTransitionEvent(phase: WavePhase, waveNumber: number): void {
    switch (phase) {
      case WavePhase.CLEARING:
        this.events.push({ type: WaveEventType.CLEAR_MINIONS })
        break
      case WavePhase.BOSS_FIGHT: {
        const boss = findWaveBoss(getWaveByNumber(waveNumber))
        this.events.push({ type: WaveEventType.SPAWN_BOSS, enemy: boss ?? undefined })
        break
      }
      case WavePhase.CHEST_OPEN:
        this.events.push({ type: WaveEventType.OPEN_BOSS_CHEST })
        break
      case WavePhase.COMPLETED:
        this.events.push({ type: WaveEventType.WAVE_COMPLETED })
        break
      default:
        break
    }
  }
}

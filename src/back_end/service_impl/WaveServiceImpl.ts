import { WaveSubPhase } from '../../types'
import type { DetailedEnemyDTO } from '../../data_base/database_services'
import { GameSessionManager } from '../../data_base/database_services'
import {
  WavePhase,
  calcSpawnRampMultiplier,
  defaultRng,
  nextWavePhase,
  pickOne,
  shouldSpawnElite,
  type WaveTransitionInput,
} from '../formulas'
import { buildSpawnPlan, findWaveBoss, findWaveElites, getWaveByNumber, resolveWaveDurationSec } from '../helpers'
import { applyTagRewards, RunCache, runTags } from '../runtime'
import { SpecialTagTrigger } from '../special_tags'
import type { IWaveService, SpawnPlanEntry, WaveEvent, WaveTickResult } from '../services/IWaveService'
import { WaveEventType } from '../services/IWaveService'

/**
 * Input: phase - เฟสของ back_end (WavePhase)
 * Process: แปลงเป็นเฟสหยาบของ session (WaveSubPhase ใน types/ ซึ่งแก้ไม่ได้) ตอนเขียนลง session
 *          CLEARING และ BOSS_FIGHT → BOSS_ARRIVED, CHEST_OPEN → BOSS_DEFEATED
 * Output: WaveSubPhase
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
 * Input: phase - เฟสจาก session (WaveSubPhase)
 * Process: แปลงกลับเป็นเฟสของ back_end ตอนโหลดเซฟ
 *          BOSS_ARRIVED → CLEARING: เฟรมถัดไปจอว่าง ระบบจะเข้า BOSS_FIGHT และสั่งสปอนบอสใหม่ให้เอง
 * Output: WavePhase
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
    spawnIntervalScale: 1,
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
    // (back_end เขียนเฟสลง session ทุกครั้งที่เปลี่ยน ถ้าไม่ตรงกันแปลว่ามีคนโหลดเซฟทับ)
    if (loop.waveNumber !== waveNumber || toSubPhase(loop.phase) !== GameSessionManager.getWavePhase()) {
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
    r.spawnIntervalScale = 1 / calcSpawnRampMultiplier(elapsedSec, loop.durationSec)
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
    return resolveWaveDurationSec(waveNumber)
  }

  public getSpawnPlan(waveNumber: number = this.getCurrentWave()): SpawnPlanEntry[] {
    return buildSpawnPlan(getWaveByNumber(waveNumber), waveNumber)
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

    // tag ตอนเริ่ม wave ใหม่ (เช่น ได้เลือด / เงินทุก wave)
    const stats = RunCache.getPlayerStats()
    if (stats) applyTagRewards(runTags(SpecialTagTrigger.ON_WAVE_START, { damage: 0, playerStats: stats }), stats.maxHp)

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

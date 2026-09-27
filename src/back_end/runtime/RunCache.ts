import type { CharacterStats } from '../../types'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { WavePhase } from '../formulas'
import { buildEnemyStats, buildPlayerStats, getWaveByNumber, type EnemyRuntimeStats } from '../helpers'

/**
 * RunCache — ค่าที่ back_end คำนวณแล้วจำไว้ระหว่างรอบการเล่น
 *
 * ทุกค่าในไฟล์นี้ "คำนวณซ้ำได้เสมอ" จาก GameSessionManager + master data
 * จึงไม่ใช่ state จริงของเกม เป็นแค่แคชเพื่อไม่ต้องคำนวณใหม่ทุกครั้งที่ตีโดนหรือทุกเฟรม
 * ถ้าล้างแคชทิ้ง (เช่นตอนโหลดเซฟ) ระบบจะสร้างใหม่เองในครั้งถัดไปที่ถูกเรียก
 *
 * เหตุผลที่ต้องมี: GameSessionManager (data_base) ไม่มีช่องเก็บสเตตัสที่คำนวณแล้ว
 * และ back_end แก้ data_base ไม่ได้ จึงเก็บค่าที่ derive ได้ไว้ฝั่งนี้แทน
 */

/** สถานะ loop ของ wave ที่ละเอียดกว่า WaveSubPhase ใน session */
interface WaveLoopState {
  /** wave ที่ state ชุดนี้เป็นของ (0 = ยังไม่ sync) */
  waveNumber: number
  phase: WavePhase
  durationSec: number
  secSinceLastElite: number
  bossDefeated: boolean
  chestResolved: boolean
}

let playerStats: CharacterStats | null = null
let activeTags: string[] | null = null

let enemyCacheWave = 0
const enemyStatsById = new Map<number, EnemyRuntimeStats>()

const waveLoop: WaveLoopState = {
  waveNumber: 0,
  phase: WavePhase.SPAWNING,
  durationSec: 0,
  secSinceLastElite: 0,
  bossDefeated: false,
  chestResolved: false,
}

export const RunCache = {
  /**
   * Input: ไม่มี
   * Process: คืนสเตตัสสุทธิของผู้เล่นจากแคช ถ้ายังไม่มีจะคำนวณจากตัวละครและไอเทมใน session
   * Output: CharacterStats | null (null เมื่อยังไม่มี session หรือหาตัวละครไม่เจอ)
   */
  getPlayerStats(): CharacterStats | null {
    if (!playerStats && GameSessionManager.isSessionActive()) {
      playerStats = buildPlayerStats({
        characterId: GameSessionManager.getSelectedCharacterId(),
        itemIds: GameSessionManager.getInventoryItemIds(),
      })
    }
    return playerStats
  },

  /**
   * Input: ไม่มี
   * Process: คืน special tag ของไอเทมทุกชิ้นที่ถืออยู่ (ไม่ซ้ำกัน) รวบรวมครั้งเดียวแล้วจำไว้
   * Output: readonly string[]
   */
  getActiveTags(): readonly string[] {
    if (!activeTags) {
      const unique = new Set<string>()
      for (const itemId of GameSessionManager.getInventoryItemIds()) {
        const tags = MasterDataManager.items.get(itemId)?.special_tags
        if (!tags) continue
        for (const tag of tags) unique.add(tag)
      }
      activeTags = [...unique]
    }
    return activeTags
  },

  /**
   * Input: ไม่มี
   * Process: ล้างสเตตัสและ tag ที่จำไว้ ต้องเรียกทุกครั้งที่ไอเทมในกระเป๋าเปลี่ยน
   * Output: void
   */
  invalidatePlayer(): void {
    playerStats = null
    activeTags = null
  },

  /**
   * Input: enemyId - ศัตรูที่ต้องการ
   * Process: คืนสเตตัสศัตรูที่สเกลตาม wave ปัจจุบันแล้ว (O(1) หลังเตรียมครั้งแรก)
   *          เปลี่ยน wave เมื่อไหร่ จะเตรียมเฉพาะศัตรูที่อยู่ใน wave นั้นใหม่ทั้งชุด
   * Output: EnemyRuntimeStats | null (null เมื่อหาศัตรูไม่เจอ)
   */
  getEnemyStats(enemyId: number): EnemyRuntimeStats | null {
    const waveNumber = GameSessionManager.getCurrentWave()
    const wave = getWaveByNumber(waveNumber)

    if (enemyCacheWave !== waveNumber) {
      enemyStatsById.clear()
      enemyCacheWave = waveNumber
      for (const entry of wave?.enemies ?? []) {
        const stats = buildEnemyStats(entry.enemy_id, wave)
        if (stats) enemyStatsById.set(entry.enemy_id, stats)
      }
    }

    const cached = enemyStatsById.get(enemyId)
    if (cached) return cached

    // ศัตรูที่ไม่ได้ผูกกับ wave นี้ (เช่น เรียกจากสกิลพิเศษ) สร้างแล้วจำไว้เหมือนกัน
    const built = buildEnemyStats(enemyId, wave)
    if (built) enemyStatsById.set(enemyId, built)
    return built
  },

  /** สถานะ loop ของ wave ปัจจุบัน (WaveService เป็นคนเดียวที่แก้ค่าในนี้) */
  waveLoop,

  /**
   * Input: waveNumber - wave ใหม่, phase - เฟสเริ่มต้น, durationSec - ความยาว wave
   * Process: ตั้งสถานะ loop ของ wave ใหม่ทั้งหมด
   * Output: void
   */
  resetWaveLoop(waveNumber: number, phase: WavePhase, durationSec: number): void {
    waveLoop.waveNumber = waveNumber
    waveLoop.phase = phase
    waveLoop.durationSec = durationSec
    waveLoop.secSinceLastElite = 0
    waveLoop.bossDefeated = false
    waveLoop.chestResolved = false
  },

  /**
   * Input: ไม่มี
   * Process: ล้างแคชทั้งหมด เรียกตอนเริ่มรอบใหม่ จบรอบ หรือโหลดเซฟกลับมา
   * Output: void
   */
  clear(): void {
    playerStats = null
    activeTags = null
    enemyCacheWave = 0
    enemyStatsById.clear()
    waveLoop.waveNumber = 0
  },
}

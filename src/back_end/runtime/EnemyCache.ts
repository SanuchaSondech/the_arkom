import { GameSessionManager } from '../../data_base/database_services'
import { buildEnemyStats, getWaveByNumber, type EnemyRuntimeStats } from '../helpers'

/**
 * EnemyCache — สเตตัสศัตรูที่สเกลตาม wave ปัจจุบันแล้ว
 *
 * คำนวณซ้ำได้เสมอจากเลข wave + master data ถูกอ่านทุกครั้งที่ตีโดน/โดนตี จึงจำไว้
 * เปลี่ยน wave เมื่อไหร่ จะเตรียมศัตรูของ wave นั้นใหม่ทั้งชุด
 */

let cacheWave = 0
const statsById = new Map<number, EnemyRuntimeStats>()

export const EnemyCache = {
  /**
   * Input: enemyId - ศัตรูที่ต้องการ
   * Process: คืนสเตตัสศัตรูของ wave ปัจจุบัน (O(1) หลังเตรียมครั้งแรกของ wave)
   *          ศัตรูที่ไม่ได้ผูกกับ wave นี้ (เช่น เรียกจากสกิลพิเศษ) สร้างแล้วจำไว้เหมือนกัน
   * Output: EnemyRuntimeStats | null (null เมื่อหาศัตรูไม่เจอ)
   */
  getStats(enemyId: number): EnemyRuntimeStats | null {
    const waveNumber = GameSessionManager.getCurrentWave()

    if (cacheWave !== waveNumber) {
      const wave = getWaveByNumber(waveNumber)
      statsById.clear()
      cacheWave = waveNumber
      for (const entry of wave?.enemies ?? []) {
        const stats = buildEnemyStats(entry.enemy_id, waveNumber, wave)
        if (stats) statsById.set(entry.enemy_id, stats)
      }
    }

    const cached = statsById.get(enemyId)
    if (cached) return cached

    const built = buildEnemyStats(enemyId, waveNumber, getWaveByNumber(waveNumber))
    if (built) statsById.set(enemyId, built)
    return built
  },

  /**
   * Input: ไม่มี
   * Process: ล้างสเตตัสศัตรูที่จำไว้ทั้งหมด
   * Output: void
   */
  clear(): void {
    cacheWave = 0
    statsById.clear()
  },
}

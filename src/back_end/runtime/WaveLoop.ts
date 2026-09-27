import { WavePhase } from '../formulas'

/**
 * WaveLoop — สถานะ loop ของ wave ที่ละเอียดกว่า WaveSubPhase ใน session
 *
 * WaveService เป็นคนเดียวที่เปลี่ยนเฟส ส่วน GameService ตั้ง bossDefeated ได้ตอนบอสตาย
 * โหลดเซฟแล้ว WaveService จะสร้างสถานะนี้ใหม่จากเฟสใน session ให้เอง
 */
export interface WaveLoopState {
  /** wave ที่ state ชุดนี้เป็นของ (0 = ยังไม่ sync กับ session) */
  waveNumber: number
  phase: WavePhase
  durationSec: number
  secSinceLastElite: number
  bossDefeated: boolean
  chestResolved: boolean
}

const state: WaveLoopState = {
  waveNumber: 0,
  phase: WavePhase.SPAWNING,
  durationSec: 0,
  secSinceLastElite: 0,
  bossDefeated: false,
  chestResolved: false,
}

export const WaveLoop = {
  /** สถานะปัจจุบัน (object เดิมตลอด ไม่สร้างใหม่ทุกเฟรม) */
  state,

  /**
   * Input: waveNumber - wave ใหม่, phase - เฟสเริ่มต้น, durationSec - ความยาว wave
   * Process: ตั้งสถานะ loop ของ wave ใหม่ทั้งหมด
   * Output: void
   */
  reset(waveNumber: number, phase: WavePhase, durationSec: number): void {
    state.waveNumber = waveNumber
    state.phase = phase
    state.durationSec = durationSec
    state.secSinceLastElite = 0
    state.bossDefeated = false
    state.chestResolved = false
  },

  /**
   * Input: ไม่มี
   * Process: ทำเครื่องหมายว่ายังไม่ sync — tick ถัดไปจะอ่านเฟสจาก session ใหม่
   * Output: void
   */
  clear(): void {
    state.waveNumber = 0
  },
}

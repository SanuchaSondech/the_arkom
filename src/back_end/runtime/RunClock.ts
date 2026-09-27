import { COMBAT_CONFIG } from '../config/gameConfig'

/**
 * RunClock — นาฬิกาของรอบ (ms) เดินเมื่อ front_end เรียก GameService.tickPlayer() ทุกเฟรม
 *
 * ใช้กับช่วงอมตะหลังโดนตี เพดานดูดเลือดต่อวินาที และจังหวะของ tag ON_INTERVAL
 * ถ้า front_end ยังไม่เรียก tickPlayer (running = false) กติกาที่ต้องใช้เวลาจะถูกปิดไว้
 * เพื่อไม่ให้ผู้เล่นอมตะค้างหรือดูดเลือดไม่ได้เลย
 *
 * เป็น state จริงของรอบ (session ไม่มีช่องเก็บ) โหลดเซฟแล้วเริ่มนับใหม่ — ไม่กระทบการเล่น
 */

let clockMs = 0
let running = false
let lastHitAtMs = Number.NEGATIVE_INFINITY
let lifestealWindowStartMs = 0
let lifestealHealedInWindow = 0
/** เวลาสะสมที่ยังไม่ครบรอบของ tag ON_INTERVAL (วินาที) */
let tagIntervalAccSec = 0

export const RunClock = {
  /**
   * Input: deltaMs - เวลาที่ผ่านไปตั้งแต่เฟรมก่อน
   * Process: เดินนาฬิกาของรอบ และเริ่มหน้าต่างดูดเลือดใหม่ทุก COMBAT_CONFIG.LIFESTEAL_WINDOW_MS
   * Output: void
   */
  advance(deltaMs: number): void {
    running = true
    clockMs += Math.max(0, deltaMs)
    if (clockMs - lifestealWindowStartMs >= COMBAT_CONFIG.LIFESTEAL_WINDOW_MS) {
      lifestealWindowStartMs = clockMs
      lifestealHealedInWindow = 0
    }
  },

  /**
   * Input: iframeMs - ความยาวช่วงอมตะ
   * Process: ถ้ายังอยู่ในช่วงอมตะจากการโดนตีครั้งก่อน คืน true (ไม่รับดาเมจ)
   *          ถ้าไม่ใช่ บันทึกเวลาโดนตีครั้งนี้แล้วคืน false
   * Output: boolean (true = กันไว้ได้)
   */
  consumeHitIframe(iframeMs: number): boolean {
    if (!running) return false
    if (clockMs - lastHitAtMs < iframeMs) return true
    lastHitAtMs = clockMs
    return false
  },

  /**
   * Input: heal - เลือดที่ขอดูด, capPerSec - เพดานต่อวินาที
   * Process: ให้ดูดได้ไม่เกินเพดานที่เหลือของวินาทีนี้
   * Output: number (เลือดที่ได้จริง)
   */
  takeLifesteal(heal: number, capPerSec: number): number {
    if (heal <= 0) return 0
    if (!running) return heal
    const granted = Math.max(0, Math.min(heal, capPerSec - lifestealHealedInWindow))
    lifestealHealedInWindow += granted
    return granted
  },

  /**
   * Input: deltaSec - เวลาที่ผ่านไป, intervalSec - รอบของ tag ON_INTERVAL
   * Process: สะสมเวลา แล้วบอกว่าครบกี่รอบในเฟรมนี้ (ปกติ 0 หรือ 1, เฟรมกระตุกนานอาจมากกว่า)
   * Output: number (จำนวนรอบที่ต้องเรียก ON_INTERVAL)
   */
  takeTagIntervals(deltaSec: number, intervalSec: number): number {
    if (intervalSec <= 0) return 0
    tagIntervalAccSec += Math.max(0, deltaSec)
    const rounds = Math.floor(tagIntervalAccSec / intervalSec)
    tagIntervalAccSec -= rounds * intervalSec
    return rounds
  },

  /**
   * Input: ไม่มี
   * Process: รีเซ็ตนาฬิกาและตัวนับทั้งหมด
   * Output: void
   */
  clear(): void {
    clockMs = 0
    running = false
    lastHitAtMs = Number.NEGATIVE_INFINITY
    lifestealWindowStartMs = 0
    lifestealHealedInWindow = 0
    tagIntervalAccSec = 0
  },
}

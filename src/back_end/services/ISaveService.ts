import type { GamePhase } from '../../types'

/**
 * 💾 ISaveService — Interface สัญญาบริการจัดการเซฟ Checkpoint ขณะเล่นในด่าน (Spring Boot Style Contract)
 */
export interface ISaveService {
  /**
   * Input: ไม่มี
   * Process: ดึง Snapshot ปัจจุบันจาก GameSessionManager แล้วบันทึกลง LocalStorage เป็น Checkpoint
   * Output: boolean (true = บันทึกสำเร็จ, false = ไม่มี Session รันอยู่)
   */
  saveCheckpoint(): boolean

  /**
   * Input: newPhase - เฟสใหม่ของเกม (เช่น PAUSED_CHEST, PAUSED_LEVEL_UP, VICTORY, GAME_OVER, MAIN_MENU)
   * Process: เปลี่ยนเฟสใน GameSessionManager หากเป็นเฟสสำคัญ (เช่น ฆ่าบอสตาย/ผ่าน Wave) จะสั่ง saveCheckpoint() ให้อัตโนมัติ หากเป็น GAME_OVER/VICTORY จะเคลียร์เซฟ
   * Output: void
   */
  changePhaseAndSave(newPhase: GamePhase): void

  /**
   * Input: ไม่มี
   * Process: ลบข้อมูลเซฟเกมเล่นค้างออกจากดิสก์ (ใช้เมื่อเล่นจบด่านไม่ว่าชนะหรือแพ้)
   * Output: void
   */
  clearCheckpoint(): void

  /**
   * Input: ไม่มี
   * Process: ตรวจสอบว่าผู้เล่นมีไฟล์เซฟ Checkpoint เล่นค้างอยู่ในดิสก์หรือไม่
   * Output: boolean (true = มีเซฟค้าง, false = ไม่มี)
   */
  hasSavedCheckpoint(): boolean
}

import type { ActiveRunSnapshot, GamePhase } from '../../types'

/**
 * ISaveService — บริการจัดการ Checkpoint ระหว่างเล่นและการเปลี่ยนเฟสเกม
 */
export interface ISaveService {
  /**
   * Input: ไม่มี
   * Process: เตรียม snapshot (prepareSnapshot) แล้วบันทึกลง LocalStorage
   * Output: boolean (false = ไม่มี session รันอยู่)
   */
  saveCheckpoint(): boolean

  /**
   * Input: ไม่มี
   * Process: เตรียมข้อมูลก่อนเซฟทุกครั้ง — เขียนเวลาคูลดาวน์ลง session และบันทึกเงินที่ค้างลงเซฟถาวร
   *          แล้วถ่าย snapshot ของ session (ใช้ทั้งตอนเซฟ checkpoint และตอน auto-save เมื่อปิดแท็บ/พับแอป)
   * Output: ActiveRunSnapshot | null (null = ไม่มี session รันอยู่)
   */
  prepareSnapshot(): ActiveRunSnapshot | null

  /**
   * Input: newPhase - เฟสใหม่ของเกม
   * Process: เปลี่ยนเฟสใน session แล้วตัดสินใจว่าจะเซฟหรือเคลียร์เซฟตามเฟสนั้น
   *          - PAUSED_CHEST / PAUSED_LEVEL_UP → เซฟ checkpoint อัตโนมัติ
   *          - GAME_OVER / VICTORY → เคลียร์เซฟและปิด session
   *          - MAIN_MENU → เซฟไว้ก่อนปิด session เพื่อให้กด Continue ได้
   * Output: void
   */
  changePhaseAndSave(newPhase: GamePhase): void

  /**
   * Input: ไม่มี
   * Process: ลบเซฟเล่นค้างออกจากดิสก์
   * Output: void
   */
  clearCheckpoint(): void

  /**
   * Input: ไม่มี
   * Process: ตรวจว่ามีเซฟเล่นค้างอยู่หรือไม่
   * Output: boolean
   */
  hasSavedCheckpoint(): boolean

  /**
   * Input: ไม่มี
   * Process: กู้ session จากเซฟเล่นค้างกลับเข้า GameSessionManager
   * Output: boolean (false = ไม่มีเซฟค้าง)
   */
  resumeFromCheckpoint(): boolean
}

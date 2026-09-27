import type { XpProgress } from '../formulas'

export type { XpProgress }

/** ผลลัพธ์หลังผู้เล่นได้รับ XP */
export interface XpGainResult {
  /** ข้อมูลหลอด XP หลังได้รับ (เลเวล, XP ในหลอด, XP ที่ต้องใช้, สัดส่วน) */
  progress: XpProgress
  /** เลเวลอัปกี่ครั้งจากการได้ XP ครั้งนี้ = จำนวนรอบที่ต้องเปิดหน้าจอเลือกการ์ด */
  levelUps: number
}

/**
 * IProgressionService — บริการความคืบหน้าของผู้เล่น (XP, เลเวล, เงิน, การปลดล็อก)
 *
 * XP และเลเวลเก็บใน GameSessionManager แบบ "เลเวล + XP ในหลอดปัจจุบัน"
 */
export interface IProgressionService {
  /**
   * Input: amount - XP ที่เพิ่งได้
   * Process: จ่ายหนี้ EXP จากการข้ามสกิลก่อน (ถ้ามี) → เติม XP ที่เหลือ → ขึ้นเลเวลกี่ครั้งก็ได้ → เขียนกลับเข้า session
   * Output: XpGainResult
   */
  gainXp(amount: number): XpGainResult

  /**
   * Input: ไม่มี
   * Process: อ่านเลเวลและ XP จาก session แล้วแปลงเป็นข้อมูลพร้อมวาดหลอด XP
   * Output: XpProgress
   */
  getProgress(): XpProgress

  /**
   * Input: ไม่มี
   * Process: อ่านยอดเงินสะสมจากเซฟถาวร
   * Output: ยอดเงิน
   */
  getGold(): number

  /**
   * Input: amount - จำนวนที่ได้รับ (ติดลบ = ใช้จ่าย)
   * Process: บวกเข้าเซฟถาวรแล้วบันทึกลงดิสก์
   * Output: ยอดเงินใหม่
   */
  addGold(amount: number): number

  /**
   * Input: characterId - ตัวละครที่ต้องการปลดล็อก, cost - ราคาที่ต้องจ่าย
   * Process: ตรวจเงิน → หักเงิน → เพิ่มเข้ารายการปลดล็อกในเซฟถาวร
   * Output: boolean (false = เงินไม่พอ หรือปลดล็อกไปแล้ว)
   */
  unlockCharacter(characterId: number, cost: number): boolean

  /**
   * Input: mapId - แผนที่ที่ต้องการปลดล็อก, cost - ราคาที่ต้องจ่าย
   * Process: ตรวจเงิน → หักเงิน → เพิ่มเข้ารายการปลดล็อกในเซฟถาวร
   * Output: boolean
   */
  unlockMap(mapId: number, cost: number): boolean
}

import type { XpProgress } from '../formulas'

export type { XpProgress }

/** ผลลัพธ์หลังผู้เล่นได้รับ XP */
export interface XpGainResult {
  totalXp: number
  progress: XpProgress
  /** เลเวลอัปกี่ครั้งจากการได้ XP ครั้งนี้ (ฆ่าบอสอาจข้ามหลายเลเวล) */
  levelUps: number
}

/**
 * IProgressionService — บริการความคืบหน้าของผู้เล่น (XP, เลเวล, การปลดล็อก)
 */
export interface IProgressionService {
  /**
   * Input: currentTotalXp - XP สะสมปัจจุบัน, gainedXp - XP ที่เพิ่งได้
   * Process: บวก XP แล้วคำนวณว่าเลเวลอัปกี่ครั้ง
   * Output: XpGainResult
   */
  gainXp(currentTotalXp: number, gainedXp: number): XpGainResult

  /**
   * Input: totalXp - XP สะสม
   * Process: แปลงเป็นข้อมูลพร้อมวาดหลอด XP
   * Output: XpProgress
   */
  getProgress(totalXp: number): XpProgress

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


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
   *
   * REQUEST (data_base): IGameSessionManager ไม่มี getter/setter ของ XP และเลเวล
   * (มีแต่ตัวแปร private ข้างในกับตอน getSnapshot) ผู้เรียกจึงต้องถือ XP เองแล้วส่งเข้ามา
   * → ขอ `getPlayerXp/addPlayerXp` และ `getPlayerLevel` แล้วเมธอดนี้จะอ่านเองได้
   *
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
   *
   * REQUEST (data_base): ISaveManager ไม่มี `unlockCharacter()` / `unlockMap()`
   * ตอนนี้ต้องอ่าน PermanentSaveData ทั้งก้อนมาแก้แล้ว savePermanent() กลับไปเอง
   * → ขอเมธอดเฉพาะทาง จะได้ไม่ต้องเขียนทับทั้งก้อนทุกครั้ง
   *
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

import { XP_CONFIG } from '../config/gameConfig'

/**
 * 📈 xp — สูตรเส้นโค้งเลเวลของผู้เล่น (ฟังก์ชันบริสุทธิ์ล้วน)
 *
 * เส้นโค้งที่ใช้: totalXpForLevel(L) = FACTOR × L × (L - 1)
 * ทั้งสามฟังก์ชันในไฟล์นี้เป็นสมการเดียวกันที่มองคนละด้าน จึงสอดคล้องกันเสมอ
 */

/**
 * Input: level - เลเวลเป้าหมาย
 * Process: คำนวณ XP สะสมทั้งหมดที่ต้องมีเพื่อ "เพิ่งถึง" เลเวลนี้พอดี
 * Output: number
 */
export function totalXpForLevel(level: number): number {
  if (level <= XP_CONFIG.MIN_LEVEL) return 0
  return XP_CONFIG.CURVE_FACTOR * level * (level - 1)
}

/**
 * Input: currentLevel - เลเวลปัจจุบัน
 * Process: คำนวณ XP ที่ต้องเก็บเพิ่มจากจุดเริ่มเลเวลนี้เพื่อขึ้นเลเวลถัดไป
 * Output: number
 */
export function xpNeededForNextLevel(currentLevel: number): number {
  return totalXpForLevel(currentLevel + 1) - totalXpForLevel(currentLevel)
}

/**
 * Input: totalXp - XP สะสมทั้งหมดของผู้เล่น
 * Process: ถอดสมการกลับเพื่อหาเลเวลจาก XP สะสม
 * Output: number (เลเวลปัจจุบัน)
 */
export function calcLevelFromXp(totalXp: number): number {
  if (totalXp <= 0) return XP_CONFIG.MIN_LEVEL
  const f = XP_CONFIG.CURVE_FACTOR
  return Math.floor((1 + Math.sqrt(1 + (4 * totalXp) / f)) / 2)
}

export interface XpProgress {
  level: number
  /** XP ที่สะสมได้ภายในเลเวลปัจจุบัน (นับใหม่จาก 0 ทุกครั้งที่เลเวลอัป) */
  currentXp: number
  /** XP ที่ต้องใช้ทั้งหมดเพื่อขึ้นเลเวลถัดไป */
  neededXp: number
  /** ความคืบหน้า 0.0 - 1.0 สำหรับวาดหลอด XP */
  ratio: number
}

/**
 * Input: totalXp - XP สะสมทั้งหมด
 * Process: แปลง XP สะสมเป็นข้อมูลพร้อมแสดงผลบนหลอด XP
 * Output: XpProgress
 */
export function calcXpProgress(totalXp: number): XpProgress {
  const level = calcLevelFromXp(totalXp)
  const currentXp = totalXp - totalXpForLevel(level)
  const neededXp = xpNeededForNextLevel(level)

  return {
    level,
    currentXp,
    neededXp,
    ratio: neededXp > 0 ? Math.min(1, currentXp / neededXp) : 0,
  }
}

/**
 * Input: totalXpBefore - XP ก่อนได้รับ, gainedXp - XP ที่เพิ่งได้
 * Process: คำนวณว่าการได้ XP ครั้งนี้ทำให้เลเวลอัปกี่ครั้ง
 *          (ฆ่าบอสทีเดียวอาจข้ามหลายเลเวล ต้องเปิดการ์ดหลายรอบ)
 * Output: number (จำนวนครั้งที่ต้องเปิดหน้าจอเลือกการ์ด)
 */
export function countLevelUps(totalXpBefore: number, gainedXp: number): number {
  const before = calcLevelFromXp(totalXpBefore)
  const after = calcLevelFromXp(totalXpBefore + gainedXp)
  return Math.max(0, after - before)
}

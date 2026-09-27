import { XP_CONFIG } from '../config/gameConfig'

/**
 * xp — สูตรเส้นโค้งเลเวลของผู้เล่น 
 *
 * เส้นโค้งที่ใช้: totalXpForLevel(L) = FACTOR × L × (L - 1)
 * ทั้งสามฟังก์ชันในไฟล์นี้เป็นสมการเดียวกันที่มองคนละด้าน จึงสอดคล้องกันเสมอ
 */

/**
 * Input: level - เลเวลเป้าหมาย
 * Process: คำนวณ XP สะสมทั้งหมดที่ต้องมีเพื่ออัพเลเวล
 * Output: จำนวน xp (number)
 */
export function totalXpForLevel(level: number): number {
  if (level <= XP_CONFIG.MIN_LEVEL) return 0
  return XP_CONFIG.CURVE_FACTOR * level * (level - 1)
}

/**
 * Input: currentLevel - เลเวลปัจจุบัน
 * Process: คำนวณ XP ที่ต้องเก็บเพิ่มจากจุดเริ่มเลเวลนี้เพื่อขึ้นเลเวลถัดไป
 * Output: xp ที่มีอยู่ (number)
 */
export function xpNeededForNextLevel(currentLevel: number): number {
  return totalXpForLevel(currentLevel + 1) - totalXpForLevel(currentLevel)
}

/**
 * Input: totalXp - XP สะสมทั้งหมดของผู้เล่น
 * Process: ถอดสมการกลับเพื่อหาเลเวลจาก XP สะสม
 * Output: เลเวลปัจจุบัน (number)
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
 * Output: จำนวนครั้งที่ต้องเปิดหน้าจอเลือกการ์ด (number)
 */
export function countLevelUps(totalXpBefore: number, gainedXp: number): number {
  const before = calcLevelFromXp(totalXpBefore)
  const after = calcLevelFromXp(totalXpBefore + gainedXp)
  return Math.max(0, after - before)
}

/** ผลลัพธ์หลังบวก XP แบบเก็บ "เลเวล + XP ในหลอดปัจจุบัน" */
export interface XpGainOutcome {
  level: number
  /** XP ที่เหลือในหลอดของเลเวลใหม่ */
  currentXp: number
  /** จำนวนครั้งที่ต้องเปิดหน้าจอเลือกการ์ด */
  levelUps: number
}

/**
 * Input: level - เลเวลปัจจุบัน, currentXp - XP ในหลอดของเลเวลนี้, gainedXp - XP ที่เพิ่งได้
 * Process: เติม XP เข้าหลอด ถ้าเต็มให้หักออกแล้วขึ้นเลเวล วนจนหลอดไม่เต็ม
 *          (ได้ XP ก้อนใหญ่ทีเดียวอาจข้ามหลายเลเวล)
 * Output: XpGainOutcome
 */
export function applyXpGain(level: number, currentXp: number, gainedXp: number): XpGainOutcome {
  let nextLevel = Math.max(XP_CONFIG.MIN_LEVEL, level)
  let xp = currentXp + Math.max(0, gainedXp)
  let levelUps = 0
  let need = xpNeededForNextLevel(nextLevel)

  while (need > 0 && xp >= need) {
    xp -= need
    nextLevel++
    levelUps++
    need = xpNeededForNextLevel(nextLevel)
  }

  return { level: nextLevel, currentXp: xp, levelUps }
}

/**
 * Input: level - เลเวลปัจจุบัน, currentXp - XP ในหลอดของเลเวลนี้
 * Process: แปลงเป็นข้อมูลพร้อมวาดหลอด XP
 * Output: XpProgress
 */
export function buildXpProgress(level: number, currentXp: number): XpProgress {
  const neededXp = xpNeededForNextLevel(level)
  return {
    level,
    currentXp,
    neededXp,
    ratio: neededXp > 0 ? Math.min(1, Math.max(0, currentXp) / neededXp) : 0,
  }
}

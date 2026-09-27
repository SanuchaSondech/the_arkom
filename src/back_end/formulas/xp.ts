import { XP_CONFIG } from '../config/gameConfig'

/**
 * xp — สูตรเส้นโค้งเลเวลของผู้เล่น
 *
 * session เก็บแบบ "เลเวล + EXP ในหลอดปัจจุบัน" (ไม่ใช่ EXP สะสม)
 * ทุกฟังก์ชันในไฟล์นี้จึงคิดจาก need(L) = EXP ที่ต้องใช้เลื่อนจากเลเวล L ไป L+1
 */

/**
 * Input: currentLevel - เลเวลปัจจุบัน
 * Process: need(L) = ⌊ BASE + LINEAR × L + QUAD × (L - 1)² ⌋
 *          ช่วงแรกขึ้นเลเวลเร็ว (13 EXP) แล้วค่อยๆ ช้าลงแบบกำลังสอง
 * Output: EXP ที่ต้องเก็บในหลอดของเลเวลนี้เพื่อขึ้นเลเวลถัดไป (number)
 */
export function xpNeededForNextLevel(currentLevel: number): number {
  const level = Math.max(XP_CONFIG.MIN_LEVEL, currentLevel)
  const { NEED_BASE, NEED_LINEAR, NEED_QUAD } = XP_CONFIG
  return Math.floor(NEED_BASE + NEED_LINEAR * level + NEED_QUAD * (level - 1) ** 2)
}

/**
 * Input: level - เลเวลเป้าหมาย
 * Process: รวม need(1) ถึง need(level - 1) — ใช้แสดงผลหรือเทสต์สมดุล ไม่ได้ใช้ใน game loop
 * Output: EXP สะสมทั้งหมดที่ต้องใช้เพื่อไปถึงเลเวลนั้น (number)
 */
export function totalXpForLevel(level: number): number {
  let total = 0
  for (let l = XP_CONFIG.MIN_LEVEL; l < level; l++) total += xpNeededForNextLevel(l)
  return total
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

/**
 * Input: level - เลเวลปัจจุบัน, skipNumber - การข้ามครั้งที่เท่าไหร่ของรอบนี้ (เริ่มที่ 1)
 * Process: หัก need(L) × min(1, SKIP_PENALTY_STEP × n) — ครั้งแรก 20%, ครั้งที่ 2 40% … ครั้งที่ 5 ขึ้นไป 100%
 * Output: number (EXP ที่ต้องหัก)
 */
export function calcSkipPenalty(level: number, skipNumber: number): number {
  const ratio = Math.min(1, XP_CONFIG.SKIP_PENALTY_STEP * Math.max(1, skipNumber))
  return Math.floor(xpNeededForNextLevel(level) * ratio)
}

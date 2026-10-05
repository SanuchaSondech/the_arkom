/**
 * ⚔️ Combat & Spawning Types — Single Source of Truth สำหรับระบบการต่อสู้และการสปอน
 * 
 * ความหมาย: โครงสร้างข้อมูลสำหรับการคำนวณและแสดงผลการต่อสู้ ตัวเลขดาเมจลอย การเกิดของศัตรู และดวงวิญญาณ EXP
 * การนำไปใช้: front_end systems (CombatSystem, SpawnSystem, DamageTextPool, ExpGemPool)
 */

/**
 * 💥 DamageTextConfig — คอนฟิกการแสดงตัวเลขดาเมจลอย
 */
export interface DamageTextConfig {
  fontSize?: number
  color?: string
  strokeColor?: string
  strokeThickness?: number
  durationMs?: number
  driftY?: number
}

/**
 * 💎 ExpGemConfig — คอนฟิกดวงวิญญาณ EXP ที่ดรอปบนพื้น
 */
export interface ExpGemConfig {
  value: number
  scale?: number
  pickupRadius?: number
  magnetSpeed?: number
}

/**
 * ⏱️ SpawnPlanState — สถานะตัวนับเวลาสปอนศัตรูแต่ละชนิดใน Wave
 */
export interface SpawnPlanState {
  enemyId: number
  intervalSec: number
  maxOnScreen: number
  timer: number
}

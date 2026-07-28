import { COMBAT_CONFIG } from '../config/gameConfig'
import { rollChance, type RandomFn, defaultRng } from './rng'
import { calcRawDamage, type DamageScaleInput } from './damage'

/**
 * effects — สูตรเอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด ฯลฯ)
 *
 * ค่า base_value และ duration มาจากตาราง skill_effect
 * ส่วนสเกลตามสเตตัสมาจาก skill_effect_scale ซึ่งใช้สูตรเดียวกับความเสียหาย
 */

/**
 * Input: baseValue - ค่าพื้นฐานของเอฟเฟกต์, scales - สเกลตามสเตตัส ณ เลเวลนั้น
 * Process: รวมค่าพื้นฐานกับโบนัสจากสเตตัส ได้ความเสียหายต่อเนื่องต่อ 1 ครั้ง
 * Output: ความเสียหาย dot (ความเสียหายแบบช่วงเวลา) (number)
 */
export function calcDotDamage(
  baseValue: number,
  scales: readonly DamageScaleInput[]
): number {
  return Math.max(COMBAT_CONFIG.MIN_DAMAGE, Math.floor(baseValue + calcRawDamage(scales)))
}

/**
 * Input: baseValue - เปอร์เซ็นต์การชะลอ (0-100)
 * Process: แปลงเป็นตัวคูณความเร็วที่เอาไปคูณกับ speed ของเป้าหมายได้ตรงๆ
 * Output: number (0.1 - 1.0, ไม่ให้ช้าจนหยุดนิ่งสนิท)
 */
export function calcSlowMultiplier(baseValue: number): number {
  return Math.min(1, Math.max(0.1, 1 - baseValue / 100))
}

/**
 * Input: damageDealt - ความเสียหายที่ทำได้, baseValue - เปอร์เซ็นต์การดูดเลือด
 * Process: คำนวณเลือดที่ผู้เล่นได้คืนจากการโจมตี
 * Output: ค่าฮีลจากการโจมตี (number)
 */
export function calcLifesteal(damageDealt: number, baseValue: number): number {
  return Math.max(0, Math.floor(damageDealt * (baseValue / 100)))
}

/**
 * Input: chance - โอกาสติดเอฟเฟกต์ (0-1), rng - ตัวสุ่ม
 * Process: ทอยว่าการโจมตีครั้งนี้ทำให้ติดเอฟเฟกต์หรือไม่
 * Output: ติด/ไม่ติด สถานะ (boolean)
 */
export function rollEffectTrigger(chance: number, rng: RandomFn = defaultRng): boolean {
  return rollChance(chance, rng)
}

/**
 * Input: durationSec - ระยะเวลาของเอฟเฟกต์ (วินาที)
 * Process: แปลงเป็นมิลลิวินาทีให้ตรงกับหน่วยของ ActiveStatusEffectSnapshot.remainingMs
 * Output: เวลาของ effect (number)
 */
export function toRemainingMs(durationSec: number): number {
  return Math.max(0, Math.floor(durationSec * 1000))
}

/**
 * Input: remainingMs - เวลาที่เหลือ, deltaMs - เวลาที่ผ่านไป
 * Process: นับถอยหลังเอฟเฟกต์ โดยไม่ให้ติดลบ
 * Output: number (เวลาที่เหลือใหม่, 0 = หมดอายุแล้ว)
 */
export function tickRemainingMs(remainingMs: number, deltaMs: number): number {
  return Math.max(0, remainingMs - deltaMs)
}

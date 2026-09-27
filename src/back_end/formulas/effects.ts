import { COMBAT_CONFIG } from '../config/gameConfig'
import { rollChance, type RandomFn, defaultRng } from './rng'
import { calcRawDamage, type DamageScaleInput } from './damage'

/**
 * effects — สูตรเอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด, ดีบัฟ)
 *
 * ค่าของเอฟเฟกต์ทุกแบบคิดสูตรเดียวกัน (ตาม database.md):
 *   value = base_value + Σ (stat × percentage / 100)   ← จาก skill_effect_scale ณ เลเวลนั้น
 * แล้วค่อยตีความตาม effect_type: dot = ดาเมจต่อวินาที, slow / lifesteal / debuff = เปอร์เซ็นต์
 */

/**
 * Input: baseValue - ค่าพื้นฐานของเอฟเฟกต์, scales - สเกลตามสเตตัส ณ เลเวลนั้น
 * Process: รวมค่าพื้นฐานกับโบนัสจากสเตตัส
 * Output: number (ความหมายขึ้นกับ effect_type)
 */
export function calcEffectValue(baseValue: number, scales: readonly DamageScaleInput[]): number {
  return baseValue + calcRawDamage(scales)
}

/**
 * Input: dps - ดาเมจต่อวินาทีของเอฟเฟกต์ dot
 * Process: แปลงเป็นดาเมจต่อ 1 ติ๊ก (ติ๊กทุก DOT_TICK_MS) ปัดลง ขั้นต่ำ 1 — ไม่คิดคริและเกราะ
 * Output: number (ดาเมจต่อติ๊ก)
 */
export function calcDotTickDamage(dps: number): number {
  return Math.max(COMBAT_CONFIG.MIN_DAMAGE, Math.floor((dps * COMBAT_CONFIG.DOT_TICK_MS) / 1000))
}

/**
 * Input: slowPct - เปอร์เซ็นต์การชะลอ, resistPct - ค่าต้านของเป้าหมาย 0-100 (knockback_resist)
 * Process: ความเร็ว × (1 - slow% × (1 - resist%)) ไม่ต่ำกว่า SLOW_MIN_MULTIPLIER
 *          บอสที่ต้าน 50 จะโดนสโลว์แค่ครึ่งเดียว
 * Output: number (SLOW_MIN_MULTIPLIER - 1.0 เอาไปคูณ speed ของเป้าหมายได้ตรงๆ)
 */
export function calcSlowMultiplier(slowPct: number, resistPct: number = 0): number {
  const resist = Math.min(100, Math.max(0, resistPct)) / 100
  const multiplier = 1 - (Math.max(0, slowPct) / 100) * (1 - resist)
  return Math.min(1, Math.max(COMBAT_CONFIG.SLOW_MIN_MULTIPLIER, multiplier))
}

/**
 * Input: damageDealt - ความเสียหายที่ทำได้, lifestealPct - เปอร์เซ็นต์การดูดเลือด
 * Process: คำนวณเลือดที่ผู้เล่นได้คืนจากการโจมตีครั้งนี้ (ยังไม่หักเพดานต่อวินาที)
 * Output: number (ค่าฮีล)
 */
export function calcLifesteal(damageDealt: number, lifestealPct: number): number {
  return Math.max(0, Math.floor(damageDealt * (Math.max(0, lifestealPct) / 100)))
}

/**
 * Input: maxHp - เลือดสูงสุดของผู้เล่น
 * Process: เพดานเลือดที่ดูดได้รวมต่อ 1 วินาที กันบิลด์ตีรัวแล้วอมตะ
 * Output: number
 */
export function calcLifestealCapPerSec(maxHp: number): number {
  return (Math.max(0, maxHp) * COMBAT_CONFIG.LIFESTEAL_MAX_PER_SEC_PCT) / 100
}

/**
 * Input: chance - โอกาสติดเอฟเฟกต์ (0-1), rng - ตัวสุ่ม
 * Process: ทอยว่าการโจมตีครั้งนี้ทำให้ติดเอฟเฟกต์หรือไม่
 * Output: boolean (ติด / ไม่ติด)
 */
export function rollEffectTrigger(chance: number, rng: RandomFn = defaultRng): boolean {
  return rollChance(chance, rng)
}

/**
 * Input: durationSec - ระยะเวลาของเอฟเฟกต์ (วินาที)
 * Process: แปลงเป็นมิลลิวินาทีให้ตรงกับหน่วยของ ActiveStatusEffectSnapshot.remainingMs
 * Output: number (ms)
 */
export function toRemainingMs(durationSec: number): number {
  return Math.max(0, Math.floor(durationSec * 1000))
}

/**
 * Input: remainingMs - เวลาที่เหลือ, deltaMs - เวลาที่ผ่านไป
 * Process: นับถอยหลังเอฟเฟกต์ โดยไม่ให้ติดลบ (ติดซ้ำ = ตั้ง remainingMs ใหม่ ไม่ทบซ้อน)
 * Output: number (เวลาที่เหลือใหม่, 0 = หมดอายุแล้ว)
 */
export function tickRemainingMs(remainingMs: number, deltaMs: number): number {
  return Math.max(0, remainingMs - deltaMs)
}

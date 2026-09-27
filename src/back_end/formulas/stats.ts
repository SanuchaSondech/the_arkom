import type { CharacterStats } from '../../types'
import { PLAYER_CONFIG } from '../config/gameConfig'

/**
 * stats — สูตรจัดการค่าสเตตัสของผู้เล่น (ฟังก์ชันบริสุทธิ์ล้วน)
 *
 * ชั้นนี้ไม่รู้จัก master data และไม่ยุ่งกับ session
 * หน้าที่คือ "รับตัวเลขเข้า คำนวณ แล้วคืนตัวเลขออก" เท่านั้น
 */

/** ชื่อสเตตัสที่อ้างอิงได้ (ตรงกับคีย์ใน CharacterStats) */
export type StatKey = keyof CharacterStats

/** โหมดการบวกค่า: flat = บวกเป็นหน่วยตรงๆ, percent = คูณจาก (ค่าฐาน + flat ทั้งหมด) ดู applyModifiers */
export type ModifierMode = 'flat' | 'percent'

/**
 * ตัวปรับสเตตัส 1 รายการ ใช้ได้ทั้งกับไอเทมและความสามารถเฉพาะตัวของตัวละคร
 *
 * REQUEST (data_base) — ✅ ทำแล้ว: requirement.md ระบุว่า "ไอเทมส่วนใหญ่ให้เป็นหน่วย แต่มีไม่กี่ชิ้นที่ให้เป็น %"
 * เคยขอฟิลด์บอกว่า `item_effect.value` เป็นหน่วยหรือเปอร์เซ็นต์
 * → data_base เพิ่ม `is_percent boolean` ในตาราง item_effect ให้แล้ว
 *   statsHelper.toItemModifiers แปลง is_percent = true เป็น 'percent' และ false เป็น 'flat'
 */
export interface StatModifier {
  stat: StatKey
  value: number
  mode: ModifierMode
}

/**
 * Input: stats - ชุดสเตตัส, statName - ชื่อสเตตัสแบบสตริงที่มาจาก master data
 * Process: แปลงชื่อสเตตัสเป็นค่าจริง โดยถ้าไม่รู้จักชื่อนั้นจะคืน 0 แทนการหยุด
 * Output: สเตตัส number
 */
export function resolveStatValue(stats: CharacterStats, statName: string): number {
  const value = stats[statName as StatKey]
  return typeof value === 'number' ? value : 0
}

/**
 * Input: base - สเตตัสฐาน, modifiers - รายการตัวปรับ
 * Process: stat = (ฐาน + Σ flat) × (1 + Σ percent / 100)
 *          % ของทุกแหล่งบวกกันก่อนแล้วคูณครั้งเดียว (+30% กับ +20% = ×1.50 ไม่ใช่ ×1.56)
 *          flat บวกก่อน เพื่อให้ % คิดจากค่าที่รวมไอเทมแล้ว ไม่ใช่ค่าดิบของคลาส
 * Output: CharacterStats ชุดใหม่ (ไม่แก้ของเดิม)
 */
export function applyModifiers(
  base: CharacterStats,
  modifiers: readonly StatModifier[]
): CharacterStats {
  const result: CharacterStats = { ...base }
  const percentByStat = new Map<StatKey, number>()

  for (const mod of modifiers) {
    if (!(mod.stat in result)) continue
    if (mod.mode === 'flat') {
      result[mod.stat] += mod.value
    } else {
      percentByStat.set(mod.stat, (percentByStat.get(mod.stat) ?? 0) + mod.value)
    }
  }

  for (const [stat, percent] of percentByStat) {
    result[stat] *= 1 + percent / 100
  }

  return result
}

/**
 * Input: stats - สเตตัสที่คำนวณเสร็จแล้ว
 * Process: บีบทุกค่าให้อยู่ในขอบเขตที่เกมรับได้ กันค่าติดลบหรือทะลุเพดาน (ยกเว้น defense ที่ติดลบได้)
 * Output: CharacterStats 
 */
export function clampStats(stats: CharacterStats): CharacterStats {
  return {
    ...stats,
    maxHp:           Math.max(1, Math.floor(stats.maxHp)),
    // defense ติดลบได้ (สูตรดาเมจรับมือเอง และแรงขึ้นไม่เกิน 2 เท่า)
    defense:         stats.defense,
    recovery:        Math.max(0, stats.recovery),
    physical_attack: Math.max(0, stats.physical_attack),
    arkom_attack:    Math.max(0, stats.arkom_attack),
    merit:           Math.max(0, stats.merit),
    demerit:         Math.max(0, stats.demerit),
    range:           Math.max(1, stats.range),
    cooldown:        Math.max(PLAYER_CONFIG.MIN_COOLDOWN_STAT, stats.cooldown),
    speed:           Math.max(0, stats.speed),
    critical_chance: Math.min(PLAYER_CONFIG.MAX_CRITICAL_CHANCE, Math.max(0, stats.critical_chance)),
    critical_damage: Math.max(1, stats.critical_damage),
    luck:            Math.max(0, stats.luck),
    pickup_radius:   Math.max(0, stats.pickup_radius),
  }
}

/**
 * Input: baseIntervalSec - คูลดาวน์พื้นฐานของสกิล (วินาที), cooldownStat - สเตตัส cooldown ของผู้เล่น (%)
 * Process: สูตรเร่งความถี่ (haste): ช่วงเวลา = คูลดาวน์ / (1 + cooldown / 100)
 *          ทุก 10 แต้มยิงถี่ขึ้น 10% เท่ากันเสมอ จึงไม่ต้องมีเพดานบน (0 = ปกติ, 100 = ถี่ขึ้น 2 เท่า, -20 = ช้าลง)
 *          ติดลบได้ถึง MIN_COOLDOWN_STAT และไม่ให้ถี่กว่า MIN_SKILL_INTERVAL_SEC
 * Output: วินาทีระหว่างการยิงแต่ละครั้ง (number)
 */
export function calcActualInterval(baseIntervalSec: number, cooldownStat: number): number {
  const haste = 1 + Math.max(PLAYER_CONFIG.MIN_COOLDOWN_STAT, cooldownStat) / 100
  return Math.max(PLAYER_CONFIG.MIN_SKILL_INTERVAL_SEC, baseIntervalSec / haste)
}

/**
 * Input: currentHp, maxHp - เลือดปัจจุบันและสูงสุด, recovery - สเตตัสฟื้นฟู, deltaSec - เวลาที่ผ่านไป
 * Process: ฟื้นเลือด recovery / RECOVERY_DIVISOR ต่อวินาที โดยไม่ให้เกิน maxHp (ตายแล้วไม่ฟื้น)
 * Output: HP ใหม่หลังฟื้นฟู (number, อาจมีทศนิยม)
 */
export function applyRecovery(
  currentHp: number,
  maxHp: number,
  recovery: number,
  deltaSec: number
): number {
  if (currentHp <= 0) return 0
  const perSec = Math.max(0, recovery) / PLAYER_CONFIG.RECOVERY_DIVISOR
  return Math.min(maxHp, currentHp + perSec * Math.max(0, deltaSec))
}

/**
 * Input: hp - เลือดจริงใน session (ทศนิยมได้)
 * Process: แปลงเป็นจำนวนเต็มสำหรับแสดงบนจอ โดยปัดขึ้น — ยังไม่ตาย (hp > 0) จะเห็นอย่างน้อย 1 เสมอ
 *          และเลือดเต็ม (hp = maxHp ซึ่งเป็นจำนวนเต็มอยู่แล้ว) ยังแสดงเท่า maxHp
 *          เลือดจริงยังเก็บทศนิยมไว้ใน session ฟื้นเลือด/ดูดเลือดทีละนิดจึงไม่หาย
 * Output: number (จำนวนเต็ม ≥ 0)
 */
export function toDisplayHp(hp: number): number {
  return hp > 0 ? Math.ceil(hp) : 0
}

/**
 * Input: before, after - เลือดจริงก่อนและหลังฮีล
 * Process: จำนวนที่ควรโชว์เป็นตัวเลขลอย "+N" = ส่วนต่างของเลือดที่แสดงบนจอ
 *          (ตรงกับหลอดเลือดเสมอ ฮีลเศษเล็กๆ ที่ยังไม่ทำให้ตัวเลขบนจอขยับจะได้ 0)
 * Output: number (จำนวนเต็ม ≥ 0)
 */
export function toDisplayHeal(before: number, after: number): number {
  return Math.max(0, toDisplayHp(after) - toDisplayHp(before))
}

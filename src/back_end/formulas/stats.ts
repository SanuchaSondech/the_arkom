import type { CharacterStats } from '../../types'
import { PLAYER_CONFIG } from '../config/gameConfig'

/**
 * 📊 stats — สูตรจัดการค่าสเตตัสของผู้เล่น (ฟังก์ชันบริสุทธิ์ล้วน)
 *
 * ชั้นนี้ไม่รู้จัก master data และไม่ยุ่งกับ session
 * หน้าที่คือ "รับตัวเลขเข้า คำนวณ แล้วคืนตัวเลขออก" เท่านั้น
 */

/** ชื่อสเตตัสที่อ้างอิงได้ (ตรงกับคีย์ใน CharacterStats) */
export type StatKey = keyof CharacterStats

/** โหมดการบวกค่า: หน่วยตรงๆ หรือคิดเป็นเปอร์เซ็นต์ของค่าฐาน */
export type ModifierMode = 'flat' | 'percent'

/**
 * 🔧 ตัวปรับสเตตัส 1 รายการ ใช้ได้ทั้งกับไอเทมและความสามารถเฉพาะตัวของตัวละคร
 *
 * 🔧 REQUEST (data_base): `item_effect` ใน database.dbml มีแค่ `value`
 * ยังไม่มีฟิลด์บอกว่าค่านั้นเป็นหน่วยหรือเปอร์เซ็นต์
 * requirement.md ระบุว่า "ไอเทมส่วนใหญ่ให้เป็นหน่วย แต่มีไม่กี่ชิ้นที่ให้เป็น %"
 * → ขอเพิ่มฟิลด์ `is_percent boolean` (หรือ `mode varchar`) ในตาราง item_effect
 *   ระหว่างที่ยังไม่มี helper จะ map ให้เป็น 'flat' ทั้งหมดไปก่อน
 */
export interface StatModifier {
  stat: StatKey
  value: number
  mode: ModifierMode
}

/**
 * Input: stats - ชุดสเตตัส, statName - ชื่อสเตตัสแบบสตริงที่มาจาก master data
 * Process: แปลงชื่อสเตตัสเป็นค่าจริง โดยถ้าไม่รู้จักชื่อนั้นจะคืน 0 แทนการพัง
 * Output: number
 */
export function resolveStatValue(stats: CharacterStats, statName: string): number {
  const value = stats[statName as StatKey]
  return typeof value === 'number' ? value : 0
}

/**
 * Input: base - สเตตัสฐาน, modifiers - รายการตัวปรับ
 * Process: บวกค่าแบบ flat ให้ครบก่อน แล้วค่อยคูณ percent ทับ
 *          (ลำดับนี้ทำให้ % คิดจากค่าที่รวมไอเทมแล้ว ไม่ใช่ค่าดิบของคลาส)
 * Output: CharacterStats ชุดใหม่ (ไม่แก้ของเดิม)
 */
export function applyModifiers(
  base: CharacterStats,
  modifiers: readonly StatModifier[]
): CharacterStats {
  const result: CharacterStats = { ...base }

  for (const mod of modifiers) {
    if (mod.mode !== 'flat') continue
    if (!(mod.stat in result)) continue
    result[mod.stat] += mod.value
  }

  for (const mod of modifiers) {
    if (mod.mode !== 'percent') continue
    if (!(mod.stat in result)) continue
    result[mod.stat] += (result[mod.stat] * mod.value) / 100
  }

  return result
}

/**
 * Input: stats - สเตตัสที่คำนวณเสร็จแล้ว
 * Process: บีบทุกค่าให้อยู่ในขอบเขตที่เกมรับได้ กันค่าติดลบหรือทะลุเพดาน
 * Output: CharacterStats ชุดใหม่ที่ปลอดภัยต่อการนำไปใช้
 */
export function clampStats(stats: CharacterStats): CharacterStats {
  return {
    ...stats,
    maxHp:           Math.max(1, Math.floor(stats.maxHp)),
    defense:         Math.max(0, stats.defense),
    recovery:        Math.max(0, stats.recovery),
    physical_attack: Math.max(0, stats.physical_attack),
    arkom_attack:    Math.max(0, stats.arkom_attack),
    merit:           Math.max(0, stats.merit),
    demerit:         Math.max(0, stats.demerit),
    range:           Math.max(1, stats.range),
    cooldown:        Math.min(PLAYER_CONFIG.MAX_COOLDOWN_REDUCTION, stats.cooldown),
    speed:           Math.max(0, stats.speed),
    critical_chance: Math.min(PLAYER_CONFIG.MAX_CRITICAL_CHANCE, Math.max(0, stats.critical_chance)),
    critical_damage: Math.max(1, stats.critical_damage),
    luck:            Math.max(0, stats.luck),
    pickup_radius:   Math.max(0, stats.pickup_radius),
  }
}

/**
 * Input: baseIntervalSec - คูลดาวน์พื้นฐานของสกิล (วินาที), cooldownStat - สเตตัส cooldown ของผู้เล่น (%)
 * Process: ลดคูลดาวน์ตามสเตตัส แล้วบีบไม่ให้ต่ำกว่าเพดานถี่สุดที่เกมรับได้
 * Output: number (วินาทีจริงระหว่างการยิงแต่ละครั้ง)
 */
export function calcActualInterval(baseIntervalSec: number, cooldownStat: number): number {
  const reduction = Math.min(PLAYER_CONFIG.MAX_COOLDOWN_REDUCTION, Math.max(0, cooldownStat))
  const interval = baseIntervalSec * (1 - reduction / 100)
  return Math.max(PLAYER_CONFIG.MIN_SKILL_INTERVAL_SEC, interval)
}

/**
 * Input: currentHp, maxHp - เลือดปัจจุบันและสูงสุด, recovery - สเตตัสฟื้นฟูต่อวินาที, deltaSec - เวลาที่ผ่านไป
 * Process: ฟื้นเลือดตามเวลา โดยไม่ให้เกิน maxHp
 * Output: number (HP ใหม่)
 */
export function applyRecovery(
  currentHp: number,
  maxHp: number,
  recovery: number,
  deltaSec: number
): number {
  if (currentHp <= 0) return 0
  return Math.min(maxHp, currentHp + recovery * deltaSec)
}

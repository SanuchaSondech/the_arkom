import { COMBAT_CONFIG } from '../config/gameConfig'
import { rollChance, type RandomFn, defaultRng } from './rng'

/**
 * ⚔️ damage — สูตรคำนวณความเสียหาย (ฟังก์ชันบริสุทธิ์ล้วน)
 *
 * สูตรหลักตาม god.md:
 *   Final Damage = Σ (Stat Value × Percentage / 100)
 * แล้วจึงผ่านคริติคอลและพลังป้องกันของเป้าหมายตามลำดับ
 */

/** สเกลความแรง 1 รายการ: เอาสเตตัสตัวหนึ่งมาคูณเปอร์เซ็นต์ */
export interface DamageScaleInput {
  statValue: number
  percentage: number
}

/**
 * Input: scales - รายการสเกลความแรงของสกิล ณ เลเวลนั้น
 * Process: รวมความเสียหายดิบจากทุกสเตตัสที่สกิลนี้อ้างอิง
 * Output: number (ความเสียหายดิบ ยังไม่คิดคริติคอลและ defense)
 */
export function calcRawDamage(scales: readonly DamageScaleInput[]): number {
  return scales.reduce((sum, s) => sum + (s.statValue * s.percentage) / 100, 0)
}

/**
 * Input: defense - ค่าพลังป้องกันของเป้าหมาย
 * Process: แปลง defense เป็นเปอร์เซ็นต์การลดความเสียหายด้วยเส้นโค้งอิ่มตัว
 *          ทำให้ defense ช่วงแรกคุ้มมาก แต่ยิ่งสะสมยิ่งได้ผลน้อยลง และไม่มีทางกัน 100%
 * Output: number (เปอร์เซ็นต์การลดความเสียหาย 0 - DEFENSE_MAX_MITIGATION)
 */
export function calcDefenseMitigation(defense: number): number {
  if (defense <= 0) return 0
  return COMBAT_CONFIG.DEFENSE_MAX_MITIGATION * (1 - Math.exp(-defense / COMBAT_CONFIG.DEFENSE_SOFTCAP))
}

/**
 * Input: rawDamage - ความเสียหายก่อนหักลด, defense - พลังป้องกันของเป้าหมาย
 * Process: หักความเสียหายตามเส้นโค้ง defense แล้วบีบไม่ให้ต่ำกว่าความเสียหายขั้นต่ำ
 * Output: number (ความเสียหายหลังหัก defense เป็นจำนวนเต็ม)
 */
export function applyDefense(rawDamage: number, defense: number): number {
  const mitigation = calcDefenseMitigation(defense) / 100
  return Math.max(COMBAT_CONFIG.MIN_DAMAGE, Math.floor(rawDamage * (1 - mitigation)))
}

export interface CritResult {
  damage: number
  isCritical: boolean
}

/**
 * Input: damage - ความเสียหายก่อนคริติคอล, critChance - โอกาสคริ (0-1), critDamage - ตัวคูณคริ, rng - ตัวสุ่ม
 * Process: ทอยคริติคอล ถ้าติดให้คูณตัวคูณคริเข้าไป
 * Output: CritResult
 */
export function rollCritical(
  damage: number,
  critChance: number,
  critDamage: number,
  rng: RandomFn = defaultRng
): CritResult {
  const isCritical = rollChance(critChance, rng)
  return {
    damage: isCritical ? damage * critDamage : damage,
    isCritical,
  }
}

export interface DamagePipelineInput {
  /** สเกลความแรงของสกิล ณ เลเวลปัจจุบัน */
  scales: readonly DamageScaleInput[]
  /** โอกาสคริติคอลของผู้โจมตี (0-1) */
  criticalChance: number
  /** ตัวคูณความเสียหายคริติคอล */
  criticalDamage: number
  /** พลังป้องกันของเป้าหมาย */
  targetDefense: number
  /** ตัวคูณเพิ่มเติมจากความสามารถเฉพาะตัว/บัฟ (1.0 = ไม่มีผล) */
  bonusMultiplier?: number
}

export interface DamageOutcome {
  finalDamage: number
  isCritical: boolean
  /** ความเสียหายดิบก่อนหัก defense — เอาไว้ดีบักสมดุล */
  rawDamage: number
}

/**
 * Input: input - ข้อมูลครบชุดสำหรับคำนวณการโจมตี 1 ครั้ง, rng - ตัวสุ่ม
 * Process: รวมสเกล → คูณโบนัส → ทอยคริ → หัก defense ตามลำดับ
 * Output: DamageOutcome
 */
export function resolveDamage(
  input: DamagePipelineInput,
  rng: RandomFn = defaultRng
): DamageOutcome {
  const rawDamage = calcRawDamage(input.scales) * (input.bonusMultiplier ?? 1)
  const crit = rollCritical(rawDamage, input.criticalChance, input.criticalDamage, rng)
  const finalDamage = applyDefense(crit.damage, input.targetDefense)

  return {
    finalDamage,
    isCritical: crit.isCritical,
    rawDamage,
  }
}

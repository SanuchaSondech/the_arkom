import { COMBAT_CONFIG } from '../config/gameConfig'
import { rollChance, type RandomFn, defaultRng } from './rng'

/**
 * damage — สูตรคำนวณความเสียหาย (ตามเอกสารออกแบบสูตร หัวข้อ "ดาเมจ")
 *
 *   damage = max(1, ⌊ raw × (1 + bonus%) × (1 + vuln%) × crit × M(defense) ⌋)
 *
 * - raw    = Σ (stat × percentage / 100) จาก damage_scale ของสกิล ณ เลเวลนั้น
 * - bonus% = "เราตีแรงขึ้น" จากไอเทม ความสามารถตัวละคร และ special tag — บวกกันก่อนคูณครั้งเดียว
 * - vuln%  = "เป้าหมายรับดาเมจเพิ่ม" จาก debuff บนตัวเป้าหมาย — ตัวคูณแยก จึงไม่ถูกโบนัสกองใหญ่กลบ
 * - crit   = critical_damage เมื่อทอยคริติด, 1 เมื่อไม่ติด
 * - M      = ตัวคูณจาก defense ไม่มีเพดาน และติดลบได้ (โดนแรงขึ้นไม่เกิน DEFENSE_NEG_MAX_MULT เท่า)
 */

/** สเกลความแรง 1 รายการ: เอาสเตตัสตัวหนึ่งมาคูณเปอร์เซ็นต์ */
export interface DamageScaleInput {
  statValue: number
  percentage: number
}

/**
 * Input: scales - รายการสเกลความแรงของสกิล ณ เลเวลนั้น
 * Process: รวมความเสียหายดิบจากทุกสเตตัสที่สกิลนี้อ้างอิง
 * Output: number (ความเสียหายดิบ ยังไม่คิดโบนัส คริติคอล และ defense)
 */
export function calcRawDamage(scales: readonly DamageScaleInput[]): number {
  let sum = 0
  for (const s of scales) sum += (s.statValue * s.percentage) / 100
  return sum
}

/**
 * Input: percent - เปอร์เซ็นต์ที่บวกรวมกันแล้ว (เช่น 30 = +30%, -20 = -20%)
 * Process: แปลงเป็นตัวคูณ 1 + percent/100 และไม่ให้ติดลบ
 * Output: number (ตัวคูณ ≥ 0)
 */
export function calcPercentMultiplier(percent: number): number {
  return Math.max(0, 1 + percent / 100)
}

/**
 * Input: defense - ค่าพลังป้องกันของเป้าหมาย (ติดลบได้)
 * Process: defense ≥ 0 → K / (K + defense) ลดดาเมจลงเรื่อยๆ แต่ไม่มีทางถึง 0
 *          defense < 0 → MAX − (MAX − 1) × K / (K − defense) โดนแรงขึ้น แต่ไม่เกิน MAX เท่า
 *          (MAX = 2 ได้สูตร 2 − K / (K − defense) แบบเดียวกับ Risk of Rain 2 / League of Legends)
 * Output: number (ตัวคูณดาเมจ 0 < M < MAX, defense 0 = 1.0)
 */
export function calcDefenseMultiplier(defense: number): number {
  const k = COMBAT_CONFIG.DEFENSE_K
  if (defense >= 0) return k / (k + defense)

  const max = COMBAT_CONFIG.DEFENSE_NEG_MAX_MULT
  return max - ((max - 1) * k) / (k - defense)
}

/**
 * Input: defense - ค่าพลังป้องกัน
 * Process: แปลงตัวคูณเป็นเปอร์เซ็นต์การลดดาเมจ สำหรับแสดงบนหน้าจอสเตตัส
 * Output: number (เช่น 33.3 = ลด 33.3%, ติดลบ = โดนแรงขึ้น)
 */
export function calcDefenseMitigation(defense: number): number {
  return (1 - calcDefenseMultiplier(defense)) * 100
}

/**
 * Input: rawDamage - ความเสียหายก่อนหักลด, defense - พลังป้องกันของเป้าหมาย
 * Process: คูณตัวคูณจาก defense แล้วปัดลง ไม่ให้ต่ำกว่าความเสียหายขั้นต่ำ
 * Output: number (ความเสียหายหลังหัก defense เป็นจำนวนเต็ม)
 */
export function applyDefense(rawDamage: number, defense: number): number {
  return Math.max(COMBAT_CONFIG.MIN_DAMAGE, Math.floor(rawDamage * calcDefenseMultiplier(defense)))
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
  /** ตัวคูณความเสียหายคริติคอล (1.5 = 150%) */
  criticalDamage: number
  /** พลังป้องกันของเป้าหมาย (ติดลบได้) */
  targetDefense: number
  /** "เราตีแรงขึ้น" รวมทุกแหล่งแล้ว เป็น % (ไม่ส่ง = 0) */
  bonusPct?: number
  /** "เป้าหมายรับดาเมจเพิ่ม" จาก debuff เป็น % (ไม่ส่ง = 0) */
  vulnerabilityPct?: number
}

export interface DamageOutcome {
  finalDamage: number
  isCritical: boolean
  /** ความเสียหายดิบก่อนโบนัส คริ และ defense — เอาไว้ดีบักสมดุล */
  rawDamage: number
}

/**
 * Input: input - ข้อมูลครบชุดสำหรับคำนวณการโจมตี 1 ครั้ง, rng - ตัวสุ่ม
 * Process: ดาเมจดิบ → × (1 + bonus%) → × (1 + vuln%) → ทอยคริ → × M(defense) → ปัดลง ขั้นต่ำ 1
 * Output: DamageOutcome
 */
export function resolveDamage(
  input: DamagePipelineInput,
  rng: RandomFn = defaultRng
): DamageOutcome {
  const rawDamage = calcRawDamage(input.scales)
  const boosted =
    rawDamage *
    calcPercentMultiplier(input.bonusPct ?? 0) *
    calcPercentMultiplier(input.vulnerabilityPct ?? 0)

  const crit = rollCritical(boosted, input.criticalChance, input.criticalDamage, rng)

  return {
    finalDamage: applyDefense(crit.damage, input.targetDefense),
    isCritical: crit.isCritical,
    rawDamage,
  }
}

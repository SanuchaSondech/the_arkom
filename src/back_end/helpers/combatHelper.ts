import type { CharacterStats } from '../../types'
import type { DetailedSkillDTO } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain'
import {
  applyDefense,
  calcDotDamage,
  calcLifesteal,
  calcSlowMultiplier,
  defaultRng,
  resolveDamage,
  resolveStatValue,
  rollEffectTrigger,
  toRemainingMs,
  type DamageOutcome,
  type DamageScaleInput,
  type RandomFn,
} from '../formulas'

/**
 * combatHelper — ประกอบข้อมูลการต่อสู้จาก master data แล้วส่งเข้าสูตร
 *
 * งานหลักคือแปลง `statName` ที่เป็นสตริงใน damage_scale ให้กลายเป็นค่าจริง
 * จากสเตตัสของผู้เล่น ก่อนส่งเข้า resolveDamage()
 */

/**
 * Input: skill - สกิลฉบับเต็ม ณ เลเวลนั้น, stats - สเตตัสสุทธิของผู้โจมตี
 * Process: แปลงสูตรสเกลของสกิลเป็นคู่ (ค่าสเตตัสจริง, เปอร์เซ็นต์)
 *          statName ที่ระบบไม่รู้จักจะได้ค่า 0 แทนการพัง
 * Output: DamageScaleInput[]
 */
export function toDamageScales(
  skill: DetailedSkillDTO,
  stats: CharacterStats
): DamageScaleInput[] {
  return skill.damageScales.map((scale) => ({
    statValue: resolveStatValue(stats, scale.statName),
    percentage: scale.percentage,
  }))
}

/**
 * Input: skill - สกิลฉบับเต็ม ณ เลเวลที่ถืออยู่, characterId - ตัวละครที่เล่น,
 *        attackerStats - สเตตัสผู้เล่น, targetDefense - defense ของเป้าหมาย (ติดลบได้),
 *        extraBonusPct - "เราตีแรงขึ้น" จากแหล่งอื่น เช่น special tag (%),
 *        vulnerabilityPct - "เป้าหมายรับดาเมจเพิ่ม" จาก debuff (%), rng - ตัวสุ่ม
 * Process: แปลงสเกลของสกิลเป็นตัวเลข → รวมโบนัสความสามารถเฉพาะตัวกับโบนัสอื่นเป็น % เดียว → คำนวณดาเมจ
 *          ผู้เรียกดึงสกิลมาครั้งเดียวแล้วส่งเข้ามา เพื่อไม่ต้องค้นซ้ำทุกฟังก์ชันในการตีครั้งเดียว
 * Output: DamageOutcome
 */
export function resolvePlayerHit(params: {
  skill: DetailedSkillDTO
  characterId: number
  attackerStats: CharacterStats
  targetDefense: number
  extraBonusPct?: number
  vulnerabilityPct?: number
  rng?: RandomFn
}): DamageOutcome {
  const {
    skill,
    characterId,
    attackerStats,
    targetDefense,
    extraBonusPct = 0,
    vulnerabilityPct = 0,
    rng = defaultRng,
  } = params

  // ความสามารถเฉพาะตัวคืนเป็นตัวคูณ (1.0 = ไม่มีผล) แปลงเป็น % แล้วบวกรวมกับโบนัสอื่น
  const abilityMultiplier = AbilityRegistry.create(characterId).getDamageMultiplier({
    skillId: skill.id,
    skillTypeIds: skill.typeIds,
    stats: attackerStats,
  })

  return resolveDamage(
    {
      scales: toDamageScales(skill, attackerStats),
      criticalChance: attackerStats.critical_chance,
      criticalDamage: attackerStats.critical_damage,
      targetDefense,
      bonusPct: (abilityMultiplier - 1) * 100 + extraBonusPct,
      vulnerabilityPct,
    },
    rng
  )
}

/**
 * Input: enemyAttack - พลังโจมตีของศัตรูที่สเกลตาม wave แล้ว,
 *        characterId - ตัวละครที่เล่นอยู่, playerStats - สเตตัสผู้เล่น
 * Process: คูณตัวคูณจาก defense ของผู้เล่น (สูตรเดียวกับฝั่งผี ไม่มีคริ)
 *          แล้วเปิดโอกาสให้ความสามารถเฉพาะตัวลดความเสียหายอีกชั้น
 * Output: number (ความเสียหายที่เข้าตัวผู้เล่นจริง)
 */
export function resolveEnemyHit(params: {
  enemyAttack: number
  characterId: number
  playerStats: CharacterStats
}): number {
  const { enemyAttack, characterId, playerStats } = params

  const afterDefense = applyDefense(enemyAttack, playerStats.defense)
  const ability = AbilityRegistry.create(characterId)

  return Math.max(0, Math.floor(ability.onTakeDamage(afterDefense)))
}

/** ผลลัพธ์เมื่อสกิลติดเอฟเฟกต์พิเศษใส่เป้าหมาย */
export interface SkillEffectOutcome {
  effectId: number
  effectType: string
  target: string
  /** ค่าที่คำนวณแล้วพร้อมใช้ ความหมายขึ้นกับ effect_type */
  value: number
  /** ตัวคูณความเร็วสำหรับเอฟเฟกต์ประเภทชะลอ (1.0 = ไม่ชะลอ) */
  slowMultiplier: number
  /** เลือดที่ผู้เล่นดูดกลับได้จากการโจมตีครั้งนี้ */
  lifesteal: number
  remainingMs: number
  stacks: number
}

/**
 * Input: skill - สกิลฉบับเต็ม ณ เลเวลที่ถืออยู่, attackerStats - สเตตัสผู้เล่น,
 *        damageDealt - ความเสียหายที่เพิ่งทำได้, rng - ตัวสุ่ม
 * Process: ทอยว่าสกิลนี้ติดเอฟเฟกต์พิเศษหรือไม่ ถ้าติดให้คำนวณค่าทุกแบบเตรียมไว้
 *          (dot / slow / lifesteal คำนวณพร้อมกันเพราะราคาถูกและทำให้ผู้เรียกไม่ต้องแยกเคส)
 * Output: SkillEffectOutcome | null (null = ไม่ติดเอฟเฟกต์ หรือสกิลนี้ไม่มีเอฟเฟกต์)
 */
export function resolveSkillEffect(params: {
  skill: DetailedSkillDTO
  attackerStats: CharacterStats
  damageDealt: number
  rng?: RandomFn
}): SkillEffectOutcome | null {
  const { skill, attackerStats, damageDealt, rng = defaultRng } = params

  if (!skill.effect) return null
  if (!rollEffectTrigger(skill.effect.chance, rng)) return null

  const effect = skill.effect
  const scales: DamageScaleInput[] = skill.effectScales.map((scale) => ({
    statValue: resolveStatValue(attackerStats, scale.statName),
    percentage: scale.percentage,
  }))

  return {
    effectId: effect.id,
    effectType: effect.effect_type,
    target: effect.target,
    value: calcDotDamage(effect.base_value, scales),
    slowMultiplier: calcSlowMultiplier(effect.base_value),
    lifesteal: calcLifesteal(damageDealt, effect.base_value),
    remainingMs: toRemainingMs(effect.duration),
    stacks: 1,
  }
}

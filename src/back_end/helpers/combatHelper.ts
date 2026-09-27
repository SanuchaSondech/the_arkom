import { COMBAT_CONFIG } from '../config/gameConfig'
import type { CharacterStats } from '../../types'
import type { DetailedSkillDTO } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain'
import {
  applyDefense,
  calcDotTickDamage,
  calcEffectValue,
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
  /** dot | slow | lifesteal | debuff | self_slow */
  effectType: string
  /** enemy หรือ self */
  target: string
  /**
   * ค่าที่คำนวณแล้ว (base_value + โบนัสจากสเตตัส)
   * dot = ดาเมจต่อวินาที, slow / self_slow = % ชะลอ, lifesteal = % ดูดเลือด,
   * debuff = % ที่เป้าหมายรับดาเมจเพิ่ม (ส่งกลับมาเป็น vulnerabilityPct ตอนตีครั้งถัดไป)
   */
  value: number
  /** dot: ดาเมจต่อ 1 ติ๊ก (0 เมื่อไม่ใช่ dot) */
  dotTickDamage: number
  /** dot: ติ๊กทุกกี่ ms */
  dotTickMs: number
  /** slow / self_slow: ตัวคูณความเร็วของเป้าหมาย (1.0 = ไม่ชะลอ) */
  slowMultiplier: number
  /**
   * lifesteal: เลือดที่ได้คืนจากการตีครั้งนี้ (หักเพดานต่อวินาทีแล้ว และบวกเข้า session แล้ว)
   * ค่าที่ CombatService คืนให้ front_end เป็นจำนวนเต็มสำหรับโชว์ "+N" (ดาเมจน้อยอาจได้ 0 แต่เลือดจริงยังสะสมเศษไว้)
   */
  lifesteal: number
  remainingMs: number
  stacks: number
}

/**
 * Input: skill - สกิลฉบับเต็ม ณ เลเวลที่ถืออยู่, attackerStats - สเตตัสผู้เล่น,
 *        damageDealt - ความเสียหายที่เพิ่งทำได้, targetResist - ค่าต้านของเป้าหมาย (knockback_resist 0-100),
 *        rng - ตัวสุ่ม
 * Process: ทอยว่าติดเอฟเฟกต์หรือไม่ → คิดค่าเอฟเฟกต์จาก base_value + สเกลตามสเตตัส
 *          → แปลงตามประเภท (ดาเมจต่อติ๊ก / ตัวคูณความเร็ว / เลือดที่ดูดได้ก่อนหักเพดาน)
 * Output: SkillEffectOutcome | null (null = ไม่ติดเอฟเฟกต์ หรือสกิลนี้ไม่มีเอฟเฟกต์)
 */
export function resolveSkillEffect(params: {
  skill: DetailedSkillDTO
  attackerStats: CharacterStats
  damageDealt: number
  targetResist?: number
  rng?: RandomFn
}): SkillEffectOutcome | null {
  const { skill, attackerStats, damageDealt, targetResist = 0, rng = defaultRng } = params

  const effect = skill.effect
  if (!effect) return null
  if (!rollEffectTrigger(effect.chance, rng)) return null

  const scales: DamageScaleInput[] = skill.effectScales.map((scale) => ({
    statValue: resolveStatValue(attackerStats, scale.statName),
    percentage: scale.percentage,
  }))
  const value = calcEffectValue(effect.base_value, scales)
  const type = effect.effect_type

  return {
    effectId: effect.id,
    effectType: type,
    target: effect.target,
    value,
    dotTickDamage: type === 'dot' ? calcDotTickDamage(value) : 0,
    dotTickMs: COMBAT_CONFIG.DOT_TICK_MS,
    slowMultiplier:
      type === 'slow' ? calcSlowMultiplier(value, targetResist)
        : type === 'self_slow' ? calcSlowMultiplier(value)
          : 1,
    lifesteal: type === 'lifesteal' ? calcLifesteal(damageDealt, value) : 0,
    remainingMs: toRemainingMs(effect.duration),
    stacks: 1,
  }
}

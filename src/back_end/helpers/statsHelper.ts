import type { CharacterStats } from '../../types'
import { MasterDataManager } from '../../data_base/database_services'
import type { ClassMasterData, ItemEffectDetail } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain'
import {
  applyModifiers,
  calcActualInterval,
  clampStats,
  type StatKey,
  type StatModifier,
} from '../formulas'

/**
 * statsHelper — ประกอบสเตตัสสุทธิของผู้เล่นจาก master data
 *
 * ชั้นนี้เป็นที่แรกที่แตะ MasterDataManager หน้าที่คือ
 * "อ่านข้อมูลดิบ → แปลงเป็น input ที่ formulas กินได้ → เรียกสูตร"
 * ตัวมันเองไม่เก็บ state และไม่ตัดสินใจอะไรเกี่ยวกับ session
 */

/**
 * Input: classData - ข้อมูลคลาสจาก master data
 * Process: แปลงค่าพื้นฐานของคลาสเป็นโครง CharacterStats
 *          หมายเหตุ: CharacterStats ไม่มีฟิลด์ `hp` แล้ว เพราะเลือดปัจจุบันเป็น
 *          runtime state ที่ GameSessionManager ถือ ไม่ใช่ค่าสเตตัสที่คำนวณได้
 * Output: CharacterStats
 */
export function toBaseStats(classData: ClassMasterData): CharacterStats {
  return {
    maxHp:           classData.hp,
    defense:         classData.defense,
    recovery:        classData.recovery,
    physical_attack: classData.physical_attack,
    arkom_attack:    classData.arkom_attack,
    merit:           classData.merit,
    demerit:         classData.demerit,
    range:           classData.range,
    cooldown:        classData.cooldown,
    speed:           classData.speed,
    critical_chance: classData.critical_chance,
    critical_damage: classData.critical_damage,
    luck:            classData.luck,
    pickup_radius:   classData.pickup_radius,
  }
}

/**
 * Input: effects - เอฟเฟกต์ของไอเทมพร้อมชื่อ stat ที่ถอดรหัสแล้ว, reference - สเตตัสไว้เทียบว่าชื่อ stat ถูกต้อง
 * Process: แปลงเอฟเฟกต์ไอเทมเป็น StatModifier โดยข้ามชื่อ stat ที่ระบบไม่รู้จัก
 *
 * REQUEST (data_base): ตาราง item_effect มีแค่ `value` ยังไม่มีฟิลด์บอกว่าเป็นหน่วยหรือเปอร์เซ็นต์
 * requirement.md ระบุว่า "ไอเทมส่วนใหญ่ให้เป็นหน่วย แต่มีไม่กี่ชิ้นที่ให้เป็น %"
 * → ขอเพิ่ม `is_percent boolean` ในตาราง item_effect
 *   ระหว่างนี้แปลงเป็น 'flat' ทั้งหมดไปก่อน
 *
 * Output: StatModifier[]
 */
export function toItemModifiers(
  effects: readonly ItemEffectDetail[],
  reference: CharacterStats
): StatModifier[] {
  const modifiers: StatModifier[] = []

  for (const effect of effects) {
    if (!(effect.statName in reference)) continue
    modifiers.push({
      stat: effect.statName as StatKey,
      value: effect.value,
      mode: effect.is_percent ? 'percent' : 'flat',
    })
  }

  return modifiers
}

/**
 * Input: characterId - ตัวละครที่เลือก, itemIds - ไอเทมที่ถืออยู่ในรอบการเล่น
 * Process: ค่าพื้นฐานจากคลาส → รวมตัวปรับจากความสามารถเฉพาะตัว + ไอเทม → บีบค่าให้อยู่ในขอบเขต
 *          ลำดับสำคัญ: flat ทั้งหมดบวกก่อน แล้ว % ค่อยคิดจากยอดรวม (จัดการโดย applyModifiers)
 * Output: CharacterStats | null (null เมื่อหาตัวละครหรือคลาสไม่เจอ)
 */
export function buildPlayerStats(params: {
  characterId: number
  itemIds?: readonly number[]
}): CharacterStats | null {
  const { characterId, itemIds = [] } = params

  const character = MasterDataManager.getCharacterDetail(characterId)
  if (!character || !character.classData) return null

  const base = toBaseStats(character.classData)
  const modifiers: StatModifier[] = [...AbilityRegistry.create(characterId).getStatModifiers()]

  for (const itemId of itemIds) {
    const item = MasterDataManager.getItemDetail(itemId)
    if (!item) continue
    modifiers.push(...toItemModifiers(item.effects, base))
  }

  return clampStats(applyModifiers(base, modifiers))
}

/**
 * Input: characterId - ตัวละคร, skillId - สกิล, level - เลเวลสกิล, stats - สเตตัสสุทธิของผู้เล่น
 * Process: หาคูลดาวน์จริงของสกิล โดยรวมสเตตัส cooldown ของผู้เล่นกับโบนัสเฉพาะประเภทสกิล
 *          จากความสามารถเฉพาะตัว (เช่น นักมวยได้โบนัสเฉพาะสกิลมือเปล่า)
 * Output: number (วินาทีระหว่างการยิงแต่ละครั้ง, 0 เมื่อหาสกิลไม่เจอ)
 */
export function getSkillInterval(params: {
  characterId: number
  skillId: number
  level: number
  stats: CharacterStats
}): number {
  const { characterId, skillId, level, stats } = params

  const skill = MasterDataManager.getSkillDetail(skillId, level)
  if (!skill) return 0

  const skillTypeIds = skill.types.map((t) => t.id)
  const bonus = AbilityRegistry.create(characterId).getCooldownBonus(skillTypeIds)

  return calcActualInterval(skill.cooldown, stats.cooldown + bonus)
}

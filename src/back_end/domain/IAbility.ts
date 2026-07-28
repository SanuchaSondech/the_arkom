import type { CharacterStats } from '../../types'
import type { StatModifier } from '../formulas'

/**
 * 🧙 IAbility — สัญญาของ "ความสามารถเฉพาะตัว" ของตัวละครแต่ละตัว
 *
 * ตาม requirement.md ความสามารถผูกกับ **ตัวละคร** ไม่ใช่คลาส
 * (คลาสเหลือหน้าที่แค่ถือค่าสเตตัสพื้นฐานใน master data)
 *
 * ออกแบบให้ประกาศเป็น "ตัวปรับค่า" มากกว่าจะไปเขียนทับสเตตัสตรงๆ
 * เพราะจะได้รวมกับโบนัสจากไอเทมได้ตามลำดับที่ถูกต้อง (flat ก่อน แล้วค่อย %)
 */

/** บริบทตอนคำนวณความเสียหายของสกิล 1 ครั้ง */
export interface SkillDamageContext {
  skillId: number
  /** รายการ skill_type_id ของสกิลนี้ (เช่น 6 = มือเปล่า) */
  skillTypeIds: readonly number[]
  /** สเตตัสสุทธิของผู้เล่นขณะนั้น */
  stats: CharacterStats
}

export interface IAbility {
  /** ผูกกับ character.id ใน master data */
  readonly characterId: number
  readonly name: string
  readonly description: string

  /**
   * Input: ไม่มี
   * Process: ประกาศตัวปรับสเตตัสถาวรของตัวละครนี้ (เช่น physical_attack +30%)
   * Output: StatModifier[] — จะถูกนำไปรวมกับโบนัสจากไอเทมก่อนคำนวณครั้งเดียว
   */
  getStatModifiers(): StatModifier[]

  /**
   * Input: skillTypeIds - ประเภทของสกิลที่กำลังจะยิง
   * Process: คืนโบนัสสเตตัส cooldown เพิ่มเติมเฉพาะสกิลบางประเภท
   *          (เช่น นักมวยได้ลดคูลดาวน์เฉพาะสกิลมือเปล่า)
   * Output: number (หน่วยเดียวกับสเตตัส cooldown คือเปอร์เซ็นต์การลด)
   */
  getCooldownBonus(skillTypeIds: readonly number[]): number

  /**
   * Input: ctx - บริบทของการโจมตีครั้งนั้น
   * Process: คืนตัวคูณความเสียหายเพิ่มเติม (1.0 = ไม่มีผล)
   * Output: number
   */
  getDamageMultiplier(ctx: SkillDamageContext): number

  /**
   * Input: damage - ความเสียหายที่กำลังจะเข้าตัวผู้เล่น
   * Process: เปิดช่องให้ตัวละครลด/แปลงความเสียหายที่ได้รับ
   * Output: number (ความเสียหายหลังปรับ)
   */
  onTakeDamage(damage: number): number
}

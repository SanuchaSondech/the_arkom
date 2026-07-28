import type { StatModifier } from '../../formulas'
import { BaseAbility } from '../BaseAbility'

/**
 * 🥊 skill_type_id ของสกิล "มือเปล่า" ใน master data (public/data/lookup/skill_type.json)
 *
 * 🔧 REQUEST (data_base): ตอนนี้ต้องฮาร์ดโค้ด id ตรงนี้เพราะ IMasterDataManager
 * ค้นหา skill_type ด้วย id ได้อย่างเดียว ยังไม่มี method ค้นด้วยชื่อ
 * → ขอ `getSkillTypeByName(name: string)` เพื่อให้เลิกผูกกับเลข id
 */
const BAREHAND_SKILL_TYPE_ID = 6

/**
 * 🥊 YodAbility — ความสามารถเฉพาะตัวของ "ยอด" (character.id = 1, คลาสนักมวย)
 *
 * อ้างอิงตามคำอธิบายใน public/data/character/classes.json:
 *   "physical_attack+30%, arkom_attack+10%, demerit-100%
 *    เมื่อใช้อาวุธประเภทมือเปล่า: cooldown+50"
 */
export class YodAbility extends BaseAbility {
  readonly characterId = 1
  readonly name = 'แม่ไม้มวยไทย'
  readonly description =
    'ร่างกายคืออาวุธ — พลังกายภาพและอาคมสูงขึ้น ไร้บาปติดตัว และปล่อยหมัดเท้าได้ถี่เป็นสองเท่า'

  public override getStatModifiers(): StatModifier[] {
    return [
      { stat: 'physical_attack', value: 30, mode: 'percent' },
      { stat: 'arkom_attack', value: 10, mode: 'percent' },
      { stat: 'demerit', value: -100, mode: 'percent' },
    ]
  }

  public override getCooldownBonus(skillTypeIds: readonly number[]): number {
    return skillTypeIds.includes(BAREHAND_SKILL_TYPE_ID) ? 50 : 0
  }
}

import { MasterDataManager } from '../../../data_base/database_services'
import { ABILITY_CONFIG } from '../../config/gameConfig'
import type { StatModifier } from '../../formulas'
import { BaseAbility } from '../BaseAbility'

/**
 * ชื่อประเภทสกิล "มือเปล่า" ใน public/data/lookup/skill_types.json
 *
 * ค้นด้วยชื่อแทนเลข id เพื่อไม่ให้พังเมื่อ id ในข้อมูลเปลี่ยน
 * (เดิมผูกกับ id 6 ซึ่งตอนนี้คือ "defense" ทำให้ยอดได้โบนัสผิดประเภท)
 *
 * REQUEST (data_base): skill_types.json ยังไม่มีประเภท "barehand"
 * → ขอเพิ่ม { "name": "barehand", "description": "หมัด เท้า ศอก เข่า ไม่ใช้อาวุธ" }
 *   และใส่ "barehand" ใน skill_types ของสกิลมวยของยอด
 *   ระหว่างที่ยังไม่มี ยอดจะไม่ได้โบนัสคูลดาวน์ (ปลอดภัยกว่าให้โบนัสผิดประเภท)
 */
const BAREHAND_SKILL_TYPE_NAME = 'barehand'

/**
 * YodAbility — ความสามารถเฉพาะตัวของ "ยอด" (character.id = 1, คลาสนักมวย)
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

  /** id ของประเภท "มือเปล่า" ที่ค้นเจอแล้ว (undefined = ยังไม่เจอ จะค้นใหม่ครั้งถัดไป) */
  private barehandTypeId: number | undefined

  public override getStatModifiers(): StatModifier[] {
    return [
      { stat: 'physical_attack', value: ABILITY_CONFIG.YOD_PHYSICAL_ATTACK_PCT, mode: 'percent' },
      { stat: 'arkom_attack', value: ABILITY_CONFIG.YOD_ARKOM_ATTACK_PCT, mode: 'percent' },
      { stat: 'demerit', value: ABILITY_CONFIG.YOD_DEMERIT_PCT, mode: 'percent' },
    ]
  }

  /**
   * Input: skillTypeIds - ประเภทของสกิลที่กำลังจะยิง
   * Process: ถ้าสกิลเป็นประเภทมือเปล่า ให้โบนัสคูลดาวน์ (ค้น id ด้วยชื่อครั้งแรกแล้วจำไว้)
   * Output: number (ABILITY_CONFIG.YOD_BAREHAND_COOLDOWN_BONUS หรือ 0)
   */
  public override getCooldownBonus(skillTypeIds: readonly number[]): number {
    if (this.barehandTypeId === undefined) {
      this.barehandTypeId = MasterDataManager.lookups.skillTypeByName(BAREHAND_SKILL_TYPE_NAME)?.id
    }
    if (this.barehandTypeId === undefined) return 0
    return skillTypeIds.includes(this.barehandTypeId) ? ABILITY_CONFIG.YOD_BAREHAND_COOLDOWN_BONUS : 0
  }
}

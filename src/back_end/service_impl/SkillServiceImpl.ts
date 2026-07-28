import type { ISkillService } from '../services/ISkillService'
import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedSkillDTO } from '../../types'

export class SkillServiceImpl implements ISkillService {
  public getSkillDetail(skillId: number, level: number): DetailedSkillDTO | null {
    const skill = MasterDataManager.getSkill(skillId)
    if (!skill) return null

    // 1. ดึงข้อมูลกระสุนประจำสกิล
    const bullet = MasterDataManager.getBullet(skill.bullet_id) || null

    // 2. ดึงรายการประเภทของสกิลผ่าน Junction Table
    const typeMappings = MasterDataManager.getSkillTypeMappingsBySkillId(skillId)
    const types = typeMappings
      .map((m) => MasterDataManager.getSkillType(m.skill_type_id))
      .filter((t): t is NonNullable<typeof t> => t !== undefined)

    // 3. ดึงสูตรคูณความแรงประจำเลเวลนี้
    const damageScales = MasterDataManager.getDamageScalesBySkillId(skillId, level)

    // 4. ดึงข้อมูลเอฟเฟกต์พิเศษของสกิล (ถ้ามี)
    const effect = skill.skill_effect_id ? MasterDataManager.getSkillEffect(skill.skill_effect_id) || null : null

    // 5. ดึงสเกลเอฟเฟกต์พิเศษประจำเลเวลนี้ (ถ้ามี)
    const effectScales = effect ? MasterDataManager.getSkillEffectScalesByEffectId(effect.id, level) : []

    return {
      ...skill,
      level,
      speed: bullet ? bullet.base_speed : 0,
      shape: bullet ? bullet.shape : 'circle',
      pierce: bullet ? bullet.pierce : 0,
      bounce: bullet ? bullet.bounce : 0,
      bulletImagePath: bullet ? bullet.image_path : undefined,
      bullet,
      types,
      damageScales,
      effect,
      effectScales,
    }
  }

  public getAllSkillLevelDetails(skillId: number): DetailedSkillDTO[] {
    const details: DetailedSkillDTO[] = []
    const MAX_LEVEL = 7

    for (let level = 1; level <= MAX_LEVEL; level++) {
      const detail = this.getSkillDetail(skillId, level)
      if (detail) {
        details.push(detail)
      }
    }

    return details
  }
}

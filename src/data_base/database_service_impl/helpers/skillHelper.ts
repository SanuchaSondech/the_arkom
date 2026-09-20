import type {
  IMasterDataManager,
  DetailedSkillDTO,
  DamageScaleDetail,
  SkillEffectScaleDetail,
} from '../../database_services/IMasterDataManager'

export function buildSkillDetail(
  skillId: number,
  level: number,
  manager: IMasterDataManager
): DetailedSkillDTO | undefined {
  const skill = manager.getSkill(skillId)
  if (!skill) return undefined

  const bullet = manager.getBullet(skill.bullet_id)
  const types = (skill.skill_types && skill.skill_types.length > 0)
    ? skill.skill_types
        .map((name) => manager.getSkillTypeByName(name))
        .filter((t): t is NonNullable<typeof t> => t !== undefined)
    : manager.getSkillTypeMappingsBySkillId(skillId)
        .map((m) => manager.getSkillType(m.skill_type_id))
        .filter((t): t is NonNullable<typeof t> => t !== undefined)

  const rawDamageScales = manager.getDamageScalesBySkillId(skillId, level)
  const damageScales: DamageScaleDetail[] = rawDamageScales.map((s) => {
    const statType = manager.getStatType(s.stat_type_id)
    return {
      ...s,
      statName: statType ? statType.name : 'unknown',
    }
  })

  const effect = skill.skill_effect_id ? manager.getSkillEffect(skill.skill_effect_id) : undefined
  const rawEffectScales = effect ? manager.getSkillEffectScalesByEffectId(effect.id, level) : []
  const effectScales: SkillEffectScaleDetail[] = rawEffectScales.map((s) => {
    const statType = manager.getStatType(s.stat_type_id)
    return {
      ...s,
      statName: statType ? statType.name : 'unknown',
    }
  })

  return {
    ...skill,
    level,
    bullet,
    types,
    damageScales,
    effect,
    effectScales,
  }
}

export function buildAllSkillLevelDetails(
  skillId: number,
  manager: IMasterDataManager
): DetailedSkillDTO[] {
  const details: DetailedSkillDTO[] = []
  const MAX_LEVEL = 7

  for (let level = 1; level <= MAX_LEVEL; level++) {
    const detail = buildSkillDetail(skillId, level, manager)
    if (detail) {
      details.push(detail)
    }
  }

  return details
}

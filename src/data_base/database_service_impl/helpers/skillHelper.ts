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
  const skill = manager.skills.getRaw(skillId)
  if (!skill) return undefined

  const bullet = manager.skills.getBullet(skill.bullet_id)
  const types = (skill.skill_types && skill.skill_types.length > 0)
    ? skill.skill_types
        .map((name) => manager.lookups.skillTypeByName(name))
        .filter((t): t is NonNullable<typeof t> => t !== undefined)
    : manager.skills.getTypeMappings(skillId)
        .map((m) => manager.lookups.skillType(m.skill_type_id))
        .filter((t): t is NonNullable<typeof t> => t !== undefined)

  const rawDamageScales = manager.skills.getDamageScales(skillId, level)
  const damageScales: DamageScaleDetail[] = rawDamageScales.map((s) => {
    const statType = manager.lookups.statType(s.stat_type_id)
    return {
      ...s,
      statName: statType ? statType.name : 'unknown',
    }
  })

  const effect = skill.skill_effect_id ? manager.skills.getEffect(skill.skill_effect_id) : undefined
  const rawEffectScales = effect ? manager.skills.getEffectScales(effect.id, level) : []
  const effectScales: SkillEffectScaleDetail[] = rawEffectScales.map((s) => {
    const statType = manager.lookups.statType(s.stat_type_id)
    return {
      ...s,
      statName: statType ? statType.name : 'unknown',
    }
  })

  // หากมีการระบุเลเวล และมีคำอธิบายเฉพาะเลเวลนั้น ให้ใช้คำอธิบายของเลเวลนั้น มิฉะนั้นใช้คำอธิบายภาพรวมพื้นฐาน
  const description = (level && skill.level_descriptions?.[String(level)])
    ? skill.level_descriptions[String(level)]
    : skill.description

  return {
    ...skill,
    description,
    level,
    bullet,
    types,
    typeIds: types.map((t) => t.id),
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

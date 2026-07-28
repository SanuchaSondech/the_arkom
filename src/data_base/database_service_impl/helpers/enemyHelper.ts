import type { IMasterDataManager, DetailedEnemyDTO } from '../../database_services/IMasterDataManager'

export function buildEnemyDetail(
  enemyId: number,
  manager: IMasterDataManager
): DetailedEnemyDTO | undefined {
  const enemy = manager.getEnemy(enemyId)
  if (!enemy) return undefined

  const enemyType = manager.getEnemyType(enemy.enemy_type_id)
  const aiType = manager.getAiType(enemy.ai_type_id)
  const skillEffect = enemy.skill_effect_id ? manager.getSkillEffect(enemy.skill_effect_id) : undefined

  return {
    ...enemy,
    enemyType,
    aiType,
    skillEffect,
  }
}

export function buildAllEnemyDetails(manager: IMasterDataManager): DetailedEnemyDTO[] {
  const enemies = manager.getAllEnemies()
  return enemies
    .map((e) => buildEnemyDetail(e.id, manager))
    .filter((d): d is DetailedEnemyDTO => d !== undefined)
}

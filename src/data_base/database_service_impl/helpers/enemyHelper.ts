import type { IMasterDataManager, DetailedEnemyDTO } from '../../database_services/IMasterDataManager'
import { getEnemySpriteConfig } from './animationHelper'

export function buildEnemyDetail(
  enemyId: number,
  manager: IMasterDataManager
): DetailedEnemyDTO | undefined {
  const enemy = manager.enemies.getRaw(enemyId)
  if (!enemy) return undefined

  const enemyType = manager.lookups.enemyType(enemy.enemy_type_id)
  const aiType = manager.lookups.aiType(enemy.ai_type_id)
  const skillEffect = enemy.skill_effect_id ? manager.skills.getEffect(enemy.skill_effect_id) : undefined
  const spriteConfig = getEnemySpriteConfig(enemy, enemyType?.name)

  return {
    ...enemy,
    enemyType,
    aiType,
    skillEffect,
    spriteConfig,
  }
}

export function buildAllEnemyDetails(manager: IMasterDataManager): DetailedEnemyDTO[] {
  const enemies = manager.enemies.getAllRaw()
  return enemies
    .map((e) => buildEnemyDetail(e.id, manager))
    .filter((d): d is DetailedEnemyDTO => d !== undefined)
}

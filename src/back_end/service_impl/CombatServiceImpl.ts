import type { CharacterStats } from '../../types'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { buildEnemyStats, getWaveByNumber, resolveEnemyHit, resolvePlayerHit, resolveSkillEffect } from '../helpers'
import { active_special_tags, SpecialTagTrigger } from '../special_tags'
import type { EnemyRuntimeStats, ICombatService, PlayerHitResult } from '../services/ICombatService'

export class CombatServiceImpl implements ICombatService {
  /**
   * Input: ไม่มี
   * Process: อ่าน itemIds จาก session inventory แล้วดึง special_tags ของทุกไอเทมมารวมกัน
   * Output: string[]
   */
  private getActiveTags(): string[] {
    const itemIds = GameSessionManager.getInventoryItemIds()
    const tags: string[] = []
    for (const id of itemIds) {
      const item = MasterDataManager.items.get(id)
      if (item?.special_tags) {
        tags.push(...item.special_tags)
      }
    }
    return tags
  }

  public processPlayerHit(params: {
    characterId: number
    skillId: number
    level: number
    attackerStats: CharacterStats
    targetDefense: number
  }): PlayerHitResult | null {
    const damage = resolvePlayerHit(params)
    if (!damage) return null

    const effect = resolveSkillEffect({
      skillId: params.skillId,
      level: params.level,
      attackerStats: params.attackerStats,
      damageDealt: damage.finalDamage,
    })

    // เสียบ ON_HIT special tags จากไอเทมที่ถืออยู่
    const tagResult = active_special_tags(
      this.getActiveTags(),
      SpecialTagTrigger.ON_HIT,
      { damage: damage.finalDamage, playerStats: params.attackerStats }
    )

    return {
      damage: { ...damage, finalDamage: tagResult.finalDamage },
      effect,
      tagResult,
    }
  }

  public processEnemyHit(params: {
    enemyAttack: number
    characterId: number
    playerStats: CharacterStats
  }): number {
    const raw = resolveEnemyHit(params)

    // เสียบ ON_HURT special tags จากไอเทมที่ถืออยู่
    const tagResult = active_special_tags(
      this.getActiveTags(),
      SpecialTagTrigger.ON_HURT,
      { damage: raw, playerStats: params.playerStats }
    )

    return Math.max(0, Math.floor(tagResult.finalDamage))
  }

  public createEnemyStats(enemyId: number, waveNumber: number): EnemyRuntimeStats | null {
    return buildEnemyStats(enemyId, getWaveByNumber(waveNumber))
  }

  public applyDamageToPlayer(currentHp: number, damage: number): { hp: number; isDead: boolean } {
    const hp = Math.max(0, currentHp - damage)
    GameSessionManager.setPlayerHp(hp)
    return { hp, isDead: hp <= 0 }
  }
}

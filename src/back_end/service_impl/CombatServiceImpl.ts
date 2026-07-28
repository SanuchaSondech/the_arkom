import type { CharacterStats } from '../../types'
import { GameSessionManager } from '../../data_base/database_services'
import { buildEnemyStats, getWaveByNumber, resolveEnemyHit, resolvePlayerHit, resolveSkillEffect } from '../helpers'
import type { EnemyRuntimeStats, ICombatService, PlayerHitResult } from '../services/ICombatService'

export class CombatServiceImpl implements ICombatService {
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

    return { damage, effect }
  }

  public processEnemyHit(params: {
    enemyAttack: number
    characterId: number
    playerStats: CharacterStats
  }): number {
    return resolveEnemyHit(params)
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

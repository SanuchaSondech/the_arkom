import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { resolveEnemyHit, resolvePlayerHit, resolveSkillEffect } from '../helpers'
import { RunCache } from '../runtime'
import { active_special_tags, SpecialTagTrigger } from '../special_tags'
import type {
  EnemyHitResult,
  EnemyRuntimeStats,
  HitTargetModifiers,
  ICombatService,
  PlayerHitResult,
} from '../services/ICombatService'

export class CombatServiceImpl implements ICombatService {
  public processPlayerHit(
    skillId: number,
    enemyId: number,
    target?: HitTargetModifiers
  ): PlayerHitResult | null {
    const level = GameSessionManager.getSkillLevel(skillId)
    if (level <= 0) return null

    const skill = MasterDataManager.skills.get(skillId, level)
    const stats = RunCache.getPlayerStats()
    if (!skill || !stats) return null

    // 1) tag ตอนตีโดนทำงานก่อน เพื่อให้โบนัสของมันเข้าไปอยู่ในสูตรดาเมจ (ผ่านคริและเกราะ)
    const tagResult = active_special_tags(RunCache.getActiveTags(), SpecialTagTrigger.ON_HIT, {
      damage: 0,
      playerStats: stats,
    })

    // 2) คำนวณดาเมจครั้งเดียวตามสูตรในเอกสาร
    const damage = resolvePlayerHit({
      skill,
      characterId: GameSessionManager.getSelectedCharacterId(),
      attackerStats: stats,
      targetDefense: (RunCache.getEnemyStats(enemyId)?.defense ?? 0) + (target?.defenseDelta ?? 0),
      extraBonusPct: tagResult.bonusDamagePct,
      vulnerabilityPct: target?.vulnerabilityPct ?? 0,
    })
    tagResult.finalDamage = damage.finalDamage

    // 3) เอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด, debuff)
    const effect = resolveSkillEffect({
      skill,
      attackerStats: stats,
      damageDealt: damage.finalDamage,
    })

    return { damage, effect, tagResult }
  }

  public processEnemyHit(enemyId: number): EnemyHitResult | null {
    const enemy = RunCache.getEnemyStats(enemyId)
    const stats = RunCache.getPlayerStats()
    if (!enemy || !stats) return null

    const raw = resolveEnemyHit({
      enemyAttack: enemy.attack,
      characterId: GameSessionManager.getSelectedCharacterId(),
      playerStats: stats,
    })

    const tagResult = active_special_tags(RunCache.getActiveTags(), SpecialTagTrigger.ON_HURT, {
      damage: raw,
      playerStats: stats,
    })

    const damage = Math.max(0, Math.floor(tagResult.finalDamage))
    let hp = Math.max(0, GameSessionManager.getPlayerHp() - damage)

    // ไอเทมที่กันตาย (preventDeath) ให้รอดด้วยเลือด 1
    if (hp <= 0 && tagResult.preventDeath) hp = 1

    GameSessionManager.setPlayerHp(hp)
    return { damage, hp, isDead: hp <= 0 }
  }

  public getEnemyStats(enemyId: number): EnemyRuntimeStats | null {
    return RunCache.getEnemyStats(enemyId)
  }
}

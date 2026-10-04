import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { PLAYER_CONFIG } from '../config/gameConfig'
import { calcLifestealCapPerSec, toDisplayHeal, toDisplayHp } from '../formulas'
import { resolveEnemyHit, resolvePlayerHit, resolveSkillEffect } from '../helpers'
import { applyTagRewards, EnemyCache, PlayerCache, RunClock, RunGold, runTags } from '../runtime'
import { SpecialTagTrigger } from '../special_tags'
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
    const stats = PlayerCache.getStats()
    if (!skill || !stats) return null

    // 1) tag ตอนตีโดนทำงานก่อน เพื่อให้โบนัสของมันเข้าไปอยู่ในสูตรดาเมจ (ผ่านคริและเกราะ)
    const tagResult = runTags(SpecialTagTrigger.ON_HIT, {
      damage: 0,
      playerStats: stats,
      target: { id: enemyId },
    })

    // 2) คำนวณดาเมจครั้งเดียวตามสูตรในเอกสาร
    const enemy = EnemyCache.getStats(enemyId)
    const damage = resolvePlayerHit({
      skill,
      characterId: GameSessionManager.getSelectedCharacterId(),
      attackerStats: stats,
      targetDefense: (enemy?.defense ?? 0) + (target?.defenseDelta ?? 0),
      extraBonusPct: tagResult.bonusDamagePct,
      vulnerabilityPct: target?.vulnerabilityPct ?? 0,
    })
    tagResult.finalDamage = damage.finalDamage

    // 3) เอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด, debuff)
    const effect = resolveSkillEffect({
      skill,
      attackerStats: stats,
      damageDealt: damage.finalDamage,
      targetResist: enemy?.knockbackResist ?? 0,
    })

    // 4) ดูดเลือด: หักเพดานต่อวินาทีแล้วฮีลเข้า session เลย
    // เลือดจริงเก็บทศนิยม แต่ effect.lifesteal เป็นตัวเลขที่ขึ้นบนจอ (ส่วนต่างของเลือดที่แสดง)
    if (effect && effect.lifesteal > 0) {
      const heal = RunClock.takeLifesteal(effect.lifesteal, calcLifestealCapPerSec(stats.maxHp))
      const hp = GameSessionManager.getPlayerHp()
      const next = hp > 0 ? Math.min(stats.maxHp, hp + heal) : hp
      if (next !== hp) GameSessionManager.setPlayerHp(next)
      effect.lifesteal = toDisplayHeal(hp, next)
    }

    applyTagRewards(tagResult, stats.maxHp)
    return { damage, effect, tagResult }
  }

  public processEnemyHit(enemyId: number): EnemyHitResult | null {
    const enemy = EnemyCache.getStats(enemyId)
    const stats = PlayerCache.getStats()
    if (!enemy || !stats) return null

    // ช่วงอมตะหลังโดนตี กันผีหลายตัวรุมตายในเฟรมเดียว
    if (RunClock.consumeHitIframe(PLAYER_CONFIG.HIT_IFRAME_MS)) {
      const hp = GameSessionManager.getPlayerHp()
      return { damage: 0, blocked: true, preventedDeath: false, hp: toDisplayHp(hp), isDead: hp <= 0 }
    }

    const raw = resolveEnemyHit({
      enemyAttack: enemy.attack,
      characterId: GameSessionManager.getSelectedCharacterId(),
      playerStats: stats,
    })

    const hurt = runTags(SpecialTagTrigger.ON_HURT, {
      damage: raw,
      playerStats: stats,
      attacker: { id: enemyId },
    })
    applyTagRewards(hurt, stats.maxHp)

    const damage = Math.max(0, Math.floor(hurt.finalDamage))
    let hp = Math.max(0, GameSessionManager.getPlayerHp() - damage)
    let preventedDeath = false

    if (hp <= 0) {
      // ON_HURT กันตายได้ (เหลือเลือด 1) ถ้าไม่ได้กัน ให้ tag ON_LETHAL มีโอกาสช่วยอีกชั้น
      if (hurt.preventDeath) {
        hp = 1
        preventedDeath = true
      } else {
        const lethal = runTags(SpecialTagTrigger.ON_LETHAL, {
          damage,
          playerStats: stats,
          attacker: { id: enemyId },
        })
        if (lethal.preventDeath) {
          hp = Math.min(stats.maxHp, Math.max(1, lethal.heal))
          preventedDeath = true
        }
        if (lethal.bonusGold > 0) RunGold.add(lethal.bonusGold)
      }
    }

    GameSessionManager.setPlayerHp(hp)
    return { damage, blocked: false, preventedDeath, hp: toDisplayHp(hp), isDead: hp <= 0 }
  }

  public getEnemyStats(enemyId: number): EnemyRuntimeStats | null {
    return EnemyCache.getStats(enemyId)
  }
}

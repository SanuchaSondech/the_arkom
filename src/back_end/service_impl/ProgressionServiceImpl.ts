import { GameSessionManager, SaveManager } from '../../data_base/database_services'
import { applyXpGain, buildXpProgress, type XpProgress } from '../formulas'
import { LevelUpCounters } from '../runtime'
import type { IProgressionService, XpGainResult } from '../services/IProgressionService'

export class ProgressionServiceImpl implements IProgressionService {
  public gainXp(amount: number): XpGainResult {
    // ติดหนี้ EXP จากการข้ามสกิลอยู่ → จ่ายหนี้ก่อน ส่วนที่เหลือค่อยเข้าหลอด
    let gained = Math.max(0, amount)
    const paid = Math.min(LevelUpCounters.getXpDebt(), gained)
    if (paid > 0) {
      LevelUpCounters.addXpDebt(-paid)
      gained -= paid
    }

    const outcome = applyXpGain(
      GameSessionManager.getPlayerLevel(),
      GameSessionManager.getPlayerXp(),
      gained
    )

    GameSessionManager.setPlayerLevel(outcome.level)
    GameSessionManager.setPlayerXp(outcome.currentXp)

    return {
      progress: buildXpProgress(outcome.level, outcome.currentXp),
      levelUps: outcome.levelUps,
    }
  }

  public getProgress(): XpProgress {
    return buildXpProgress(GameSessionManager.getPlayerLevel(), GameSessionManager.getPlayerXp())
  }

  public getGold(): number {
    return SaveManager.load().gold
  }

  public addGold(amount: number): number {
    SaveManager.addGold(amount)
    return this.getGold()
  }

  public unlockCharacter(characterId: number, cost: number): boolean {
    if (SaveManager.isCharacterUnlocked(characterId)) return false
    if (SaveManager.load().gold < cost) return false
    SaveManager.addGold(-cost)
    return SaveManager.unlockCharacter(characterId)
  }

  public unlockMap(mapId: number, cost: number): boolean {
    if (SaveManager.isMapUnlocked(mapId)) return false
    if (SaveManager.load().gold < cost) return false
    SaveManager.addGold(-cost)
    return SaveManager.unlockMap(mapId)
  }
}

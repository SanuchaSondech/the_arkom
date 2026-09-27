import { GameSessionManager, SaveManager } from '../../data_base/database_services'
import { applyXpGain, buildXpProgress, type XpProgress } from '../formulas'
import type { IProgressionService, XpGainResult } from '../services/IProgressionService'

export class ProgressionServiceImpl implements IProgressionService {
  public gainXp(amount: number): XpGainResult {
    const outcome = applyXpGain(
      GameSessionManager.getPlayerLevel(),
      GameSessionManager.getPlayerXp(),
      amount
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

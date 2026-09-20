import { SaveManager } from '../../data_base/database_services'
import { calcXpProgress, countLevelUps, type XpProgress } from '../formulas'
import type { IProgressionService, XpGainResult } from '../services/IProgressionService'

export class ProgressionServiceImpl implements IProgressionService {
  public gainXp(currentTotalXp: number, gainedXp: number): XpGainResult {
    const safeGain = Math.max(0, gainedXp)
    const totalXp = currentTotalXp + safeGain

    return {
      totalXp,
      progress: calcXpProgress(totalXp),
      levelUps: countLevelUps(currentTotalXp, safeGain),
    }
  }

  public getProgress(totalXp: number): XpProgress {
    return calcXpProgress(totalXp)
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

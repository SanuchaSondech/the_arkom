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
    return this.unlock('unlockedCharacters', characterId, cost)
  }

  public unlockMap(mapId: number, cost: number): boolean {
    return this.unlock('unlockedMaps', mapId, cost)
  }

  /**
   * REQUEST (data_base): ISaveManager ไม่มีเมธอดปลดล็อกโดยเฉพาะ
   * ตอนนี้จึงต้องอ่าน PermanentSaveData ทั้งก้อนมาแก้แล้วเขียนทับกลับไป
   * → ขอ `unlockCharacter(id)` / `unlockMap(id)` ใน ISaveManager
   */
  private unlock(
    field: 'unlockedCharacters' | 'unlockedMaps',
    id: number,
    cost: number
  ): boolean {
    const save = SaveManager.load()

    if (save[field].includes(id)) return false
    if (save.gold < cost) return false

    SaveManager.savePermanent({
      ...save,
      gold: save.gold - cost,
      [field]: [...save[field], id],
    })

    return true
  }
}

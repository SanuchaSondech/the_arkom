import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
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
    const gold = this.getGold()
    if (!Number.isFinite(amount) || amount === 0 || gold + amount < 0) return gold
    SaveManager.addGold(amount)
    return this.getGold()
  }

  public unlockCharacter(characterId: number, cost: number): boolean {
    if (!MasterDataManager.characters.get(characterId)) return false
    if (SaveManager.isCharacterUnlocked(characterId)) return false
    if (!this.pay(cost)) return false
    return SaveManager.unlockCharacter(characterId)
  }

  public unlockMap(mapId: number, cost: number): boolean {
    if (!MasterDataManager.maps.get(mapId)) return false
    if (SaveManager.isMapUnlocked(mapId)) return false
    if (!this.pay(cost)) return false
    return SaveManager.unlockMap(mapId)
  }

  /**
   * Input: cost - ราคาที่ต้องจ่าย
   * Process: ตรวจว่าราคาเป็นตัวเลขไม่ติดลบ และเงินพอ แล้วหักเงินจากเซฟถาวร
   *          (กันราคาติดลบที่จะกลายเป็น "ซื้อแล้วได้เงิน")
   * Output: boolean (true = จ่ายแล้ว)
   */
  private pay(cost: number): boolean {
    if (!Number.isFinite(cost) || cost < 0) return false
    if (this.getGold() < cost) return false
    if (cost > 0) SaveManager.addGold(-cost)
    return true
  }
}

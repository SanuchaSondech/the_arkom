import type { ISaveService } from '../services/ISaveService'
import { GameSessionManager, SaveManager } from '../../data_base/database_services'
import { GamePhase } from '../../types'

export class SaveServiceImpl implements ISaveService {
  public saveCheckpoint(): boolean {
    const snapshot = GameSessionManager.getSnapshot()
    if (!snapshot) return false

    SaveManager.saveCurrentRun(snapshot)
    console.log(`💾 [SaveService] Checkpoint saved automatically! (Wave ${snapshot.currentWave}, HP: ${snapshot.playerHp})`)
    return true
  }

  public changePhaseAndSave(newPhase: GamePhase): void {
    GameSessionManager.setGamePhase(newPhase)

    // บันทึก Checkpoint อัตโนมัติเมื่อเกิดเหตุการณ์สำคัญหลังจบเฟส/ฆ่าบอสตาย/อัปเลเวล
    if (newPhase === GamePhase.PAUSED_CHEST || newPhase === GamePhase.PAUSED_LEVEL_UP) {
      this.saveCheckpoint()
    } else if (newPhase === GamePhase.GAME_OVER || newPhase === GamePhase.VICTORY) {
      this.clearCheckpoint()
      GameSessionManager.endSession()
    } else if (newPhase === GamePhase.MAIN_MENU) {
      // ออกจากรอบชั่วคราวโดยเก็บ Checkpoint เดิมไว้สำหรับ Continue
      GameSessionManager.endSession()
    }
  }

  public clearCheckpoint(): void {
    SaveManager.clearCurrentRun()
    console.log('🧹 [SaveService] Checkpoint cleared.')
  }

  public hasSavedCheckpoint(): boolean {
    return SaveManager.hasActiveRun()
  }
}

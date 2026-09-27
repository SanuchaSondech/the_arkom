import { GamePhase, type ActiveRunSnapshot } from '../../types'
import { GameSessionManager, SaveManager } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain/AbilityRegistry'
import { clearWaveCache } from '../helpers/spawnHelper'
import { RunCache, SkillCooldowns } from '../runtime'
import type { ISaveService } from '../services/ISaveService'

export class SaveServiceImpl implements ISaveService {
  public saveCheckpoint(): boolean {
    const snapshot = this.prepareSnapshot()
    if (!snapshot) return false
    SaveManager.saveCurrentRun(snapshot)
    return true
  }

  public prepareSnapshot(): ActiveRunSnapshot | null {
    if (!GameSessionManager.isSessionActive()) return null

    // เวลาคูลดาวน์นับอยู่ฝั่ง back_end เขียนลง session ก่อนถ่าย snapshot เพื่อให้เล่นต่อได้ตรงจุดเดิม
    if (SkillCooldowns.isLoaded()) {
      GameSessionManager.setSkillCooldowns(SkillCooldowns.exportSnapshot(GameSessionManager.getEquippedSkills()))
    }

    const snapshot = GameSessionManager.getSnapshot()
    // snapshot ไม่มีช่องเก็บเงินระหว่างรอบ จึงบันทึกเงินที่ค้างลงเซฟถาวรไปพร้อมกัน
    if (snapshot) RunCache.flushGold()
    return snapshot
  }

  public changePhaseAndSave(newPhase: GamePhase): void {
    GameSessionManager.setGamePhase(newPhase)

    switch (newPhase) {
      // จุดพักที่ปลอดภัย — เซฟทันทีเผื่อผู้เล่นปิดแอปตอนกำลังเลือกการ์ด/ไอเทม
      case GamePhase.PAUSED_CHEST:
      case GamePhase.PAUSED_LEVEL_UP:
        this.saveCheckpoint()
        break

      // จบรอบแล้ว ไม่ว่าชนะหรือแพ้ — เซฟเล่นค้างไม่มีความหมายอีกต่อไป
      case GamePhase.GAME_OVER:
      case GamePhase.VICTORY:
        RunCache.flushGold()
        this.clearCheckpoint()
        AbilityRegistry.clearCache()
        clearWaveCache()
        RunCache.clear()
        GameSessionManager.endSession()
        break

      // ออกกลางคัน — เซฟไว้ก่อนปิด session เพื่อให้กด Continue กลับมาเล่นต่อได้
      case GamePhase.MAIN_MENU:
        this.saveCheckpoint()
        AbilityRegistry.clearCache()
        clearWaveCache()
        RunCache.clear()
        GameSessionManager.endSession()
        break

      default:
        break
    }
  }

  public clearCheckpoint(): void {
    SaveManager.clearCurrentRun()
  }

  public hasSavedCheckpoint(): boolean {
    return SaveManager.hasActiveRun()
  }

  public resumeFromCheckpoint(): boolean {
    const snapshot = SaveManager.getCurrentRun()
    if (!snapshot) return false

    GameSessionManager.restoreFromSnapshot(snapshot)
    // ค่าที่จำไว้เป็นของ session เก่า ให้สร้างใหม่จากเซฟที่เพิ่งโหลด
    RunCache.clear()
    return true
  }
}

import type { ActiveRunSnapshot } from './ISaveManager'

export interface InitialSessionConfig {
  characterId: number
  classId: number
  mapId: number
  initialHp: number
  maxHp: number
}

/**
 * 🎮 IGameSessionManager — Interface สำหรับถือ Pure Runtime State (Spring Boot Style Contract)
 */
export interface IGameSessionManager {
  startNewSession(config: InitialSessionConfig): void
  restoreFromSnapshot(snapshot: ActiveRunSnapshot): void
  getSnapshot(): ActiveRunSnapshot | null
  endSession(): void
  isSessionActive(): boolean
  getSelectedCharacterId(): number
  getSelectedMapId(): number
  getCurrentWave(): number
  setCurrentWave(wave: number): void
  getPlayerHp(): number
  setPlayerHp(hp: number): void
  setPlayerPosition(x: number, y: number): void
  getPlayerPosition(): { x: number; y: number }
  getEquippedSkillIds(): number[]
  getInventoryItemIds(): number[]
}

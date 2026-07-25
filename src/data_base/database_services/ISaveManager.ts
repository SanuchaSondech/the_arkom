export interface SettingsData {
  sfxVolume: number
  bgmVolume: number
}

export interface PermanentSaveData {
  gold: number
  unlockedCharacters: number[]
  unlockedClasses: number[]
  unlockedMaps: number[]
  settings: SettingsData
}

export interface ActiveRunSnapshot {
  timestamp: number
  mapId: number
  characterId: number
  classId: number
  currentWave: number
  playerHp: number
  playerMaxHp: number
  playerXP: number
  playerLevel: number
  playerX: number
  playerY: number
  equippedSkillIds: number[]
  inventoryItemIds: number[]
}

/**
 * 💾 ISaveManager — Interface สัญญาบริการจัดเก็บข้อมูลเกม (Spring Boot Style Contract)
 */
export interface ISaveManager {
  initAutoSaveListener(snapshotProvider?: () => ActiveRunSnapshot | null): void
  load(): PermanentSaveData
  savePermanent(data: PermanentSaveData): void
  updateSettings(settings: Partial<SettingsData>): void
  addGold(amount: number): void
  saveCurrentRun(snapshot: ActiveRunSnapshot): void
  getCurrentRun(): ActiveRunSnapshot | null
  clearCurrentRun(): void
  hasActiveRun(): boolean
}

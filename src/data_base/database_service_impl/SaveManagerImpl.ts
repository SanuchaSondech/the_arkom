import type {
  ISaveManager,
  PermanentSaveData,
  ActiveRunSnapshot,
  SettingsData,
} from '../database_services/ISaveManager'
import { addUniqueId, hasId } from './helpers/saveHelper'

const DEFAULT_PERMANENT_SAVE: PermanentSaveData = {
  gold: 0,
  unlockedCharacters: [1],
  unlockedClasses: [1],
  unlockedMaps: [1],
  settings: {
    sfxVolume: 1.0,
    bgmVolume: 1.0,
  },
}

export class SaveManagerImpl implements ISaveManager {
  private PERMANENT_KEY = 'ARKOM_PERMANENT_SAVE'
  private CURRENT_RUN_KEY = 'ARKOM_CURRENT_RUN'

  private cacheData: PermanentSaveData | null = null
  private cachedCurrentRun: ActiveRunSnapshot | null = null
  private currentRunSnapshotGetter: (() => ActiveRunSnapshot | null) | null = null

  public initAutoSaveListener(snapshotProvider?: () => ActiveRunSnapshot | null): void {
    if (snapshotProvider) {
      this.currentRunSnapshotGetter = snapshotProvider
    }

    window.addEventListener('pause', () => {
      console.log('📱 [SaveManagerImpl] App paused — Triggering auto-save...')
      this.autoSaveCurrentRun()
    })

    window.addEventListener('beforeunload', () => {
      this.autoSaveCurrentRun()
    })
  }

  public load(): PermanentSaveData {
    if (this.cacheData) return this.cacheData

    try {
      const raw = localStorage.getItem(this.PERMANENT_KEY)
      const data: PermanentSaveData = raw
        ? { ...DEFAULT_PERMANENT_SAVE, ...JSON.parse(raw) }
        : { ...DEFAULT_PERMANENT_SAVE }

      this.cacheData = data
      if (!raw) {
        localStorage.setItem(this.PERMANENT_KEY, JSON.stringify(data))
      }
      return data
    } catch (error) {
      console.error('❌ [SaveManagerImpl] Load failed, falling back to default:', error)
      const fallback = { ...DEFAULT_PERMANENT_SAVE }
      this.cacheData = fallback
      return fallback
    }
  }

  public savePermanent(data: PermanentSaveData): void {
    try {
      this.cacheData = data
      localStorage.setItem(this.PERMANENT_KEY, JSON.stringify(data))
    } catch (error) {
      console.error('❌ [SaveManagerImpl] Save permanent failed:', error)
    }
  }

  public updateSettings(settings: Partial<SettingsData>): void {
    const current = this.load()
    current.settings = { ...current.settings, ...settings }
    this.savePermanent(current)
  }

  public addGold(amount: number): void {
    const current = this.load()
    current.gold += amount
    this.savePermanent(current)
  }

  public unlockCharacter(characterId: number): boolean {
    const current = this.load()
    const added = addUniqueId(current.unlockedCharacters, characterId)
    if (added) {
      this.savePermanent(current)
    }
    return added
  }

  public isCharacterUnlocked(characterId: number): boolean {
    const current = this.load()
    return hasId(current.unlockedCharacters, characterId)
  }

  public unlockClass(classId: number): boolean {
    const current = this.load()
    const added = addUniqueId(current.unlockedClasses, classId)
    if (added) {
      this.savePermanent(current)
    }
    return added
  }

  public isClassUnlocked(classId: number): boolean {
    const current = this.load()
    return hasId(current.unlockedClasses, classId)
  }

  public unlockMap(mapId: number): boolean {
    const current = this.load()
    const added = addUniqueId(current.unlockedMaps, mapId)
    if (added) {
      this.savePermanent(current)
    }
    return added
  }

  public isMapUnlocked(mapId: number): boolean {
    const current = this.load()
    return hasId(current.unlockedMaps, mapId)
  }

  public saveCurrentRun(snapshot: ActiveRunSnapshot): void {
    try {
      this.cachedCurrentRun = snapshot
      localStorage.setItem(this.CURRENT_RUN_KEY, JSON.stringify(snapshot))
    } catch (error) {
      console.error('❌ [SaveManagerImpl] Save active run failed:', error)
    }
  }

  public getCurrentRun(): ActiveRunSnapshot | null {
    if (this.cachedCurrentRun) {
      return this.cachedCurrentRun
    }

    try {
      const raw = localStorage.getItem(this.CURRENT_RUN_KEY)
      if (!raw) return null
      this.cachedCurrentRun = JSON.parse(raw)
      return this.cachedCurrentRun
    } catch (error) {
      console.error('❌ [SaveManagerImpl] Get active run failed:', error)
      return null
    }
  }

  public clearCurrentRun(): void {
    this.cachedCurrentRun = null
    try {
      localStorage.removeItem(this.CURRENT_RUN_KEY)
    } catch (error) {
      console.error('❌ [SaveManagerImpl] Clear active run failed:', error)
    }
  }

  public hasActiveRun(): boolean {
    return this.getCurrentRun() !== null
  }

  private autoSaveCurrentRun(): void {
    if (this.currentRunSnapshotGetter) {
      const snapshot = this.currentRunSnapshotGetter()
      if (snapshot) {
        this.saveCurrentRun(snapshot)
      }
    }
  }
}

export const SaveManager = new SaveManagerImpl()

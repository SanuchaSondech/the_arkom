import type {
  ActiveStatusEffectSnapshot,
  IGameSessionManager,
  InitialSessionConfig,
  SkillCooldownSnapshot,
  EquippedSkillEntry,
  WaveSubPhase,
} from '../database_services/IGameSessionManager'
import type { ActiveRunSnapshot } from '../database_services/ISaveManager'
import { GamePhase, WaveSubPhase as WaveSubPhaseEnum } from '../../types'

export class GameSessionManagerImpl implements IGameSessionManager {
  private selectedCharacterId: number = 1
  private selectedMapId: number = 1

  private currentWave: number = 1
  private waveElapsedSec: number = 0
  private wavePhase: WaveSubPhase = WaveSubPhaseEnum.SPAWNING

  private currentXp: number = 0
  private currentLevel: number = 1

  private playerHp: number = 100
  private playerX: number = 0
  private playerY: number = 0

  private equippedSkillsMap = new Map<number, number>()
  private cachedEquippedSkillIds: number[] | null = null
  private cachedEquippedSkills: EquippedSkillEntry[] | null = null

  private inventoryItemIds: number[] = []
  private skillCooldowns: SkillCooldownSnapshot[] = []
  private activeStatusEffects: ActiveStatusEffectSnapshot[] = []

  private rerollsUsed: number = 0
  private skipsUsed: number = 0
  private runGold: number = 0

  private active: boolean = false
  private phase: GamePhase = GamePhase.MAIN_MENU

  public startNewSession(config: InitialSessionConfig): void {
    this.selectedCharacterId = config.characterId
    this.selectedMapId = config.mapId

    this.currentWave = 1
    this.waveElapsedSec = 0
    this.wavePhase = WaveSubPhaseEnum.SPAWNING

    this.currentXp = 0
    this.currentLevel = 1

    this.playerHp = config.initialHp
    this.playerX = 0
    this.playerY = 0

    this.equippedSkillsMap.clear()
    this.cachedEquippedSkillIds = null
    this.cachedEquippedSkills = null
    this.inventoryItemIds = []
    this.skillCooldowns = []
    this.activeStatusEffects = []

    this.rerollsUsed = 0
    this.skipsUsed = 0
    this.runGold = 0

    this.active = true
    this.phase = GamePhase.RUNNING
    console.log(`🎮 [GameSessionManagerImpl] Started session (Char: ${this.selectedCharacterId}, Map: ${this.selectedMapId}, HP: ${this.playerHp})`)
  }

  public restoreFromSnapshot(snapshot: ActiveRunSnapshot): void {
    this.selectedCharacterId = snapshot.characterId
    this.selectedMapId = snapshot.mapId
    this.currentWave = snapshot.currentWave
    this.waveElapsedSec = snapshot.waveElapsedSec ?? 0
    this.wavePhase = snapshot.wavePhase ?? WaveSubPhaseEnum.SPAWNING

    this.currentXp = snapshot.playerXP
    this.currentLevel = snapshot.playerLevel
    this.playerHp = snapshot.playerHp
    this.playerX = snapshot.playerX
    this.playerY = snapshot.playerY

    this.equippedSkillsMap.clear()
    this.cachedEquippedSkillIds = null
    this.cachedEquippedSkills = null
    if (snapshot.equippedSkills && snapshot.equippedSkills.length > 0) {
      for (const s of snapshot.equippedSkills) {
        this.equippedSkillsMap.set(s.skillId, s.level)
      }
    } else if (snapshot.equippedSkillIds) {
      for (const id of snapshot.equippedSkillIds) {
        this.equippedSkillsMap.set(id, 1)
      }
    }

    this.inventoryItemIds = [...snapshot.inventoryItemIds]
    this.skillCooldowns = (snapshot.skillCooldowns ?? []).map((cooldown) => ({ ...cooldown }))
    this.activeStatusEffects = (snapshot.activeStatusEffects ?? []).map((effect) => ({ ...effect }))

    this.rerollsUsed = snapshot.rerollsUsed ?? 0
    this.skipsUsed = snapshot.skipsUsed ?? 0
    this.runGold = snapshot.runGold ?? 0

    this.active = true
    this.phase = snapshot.phase ?? GamePhase.RUNNING
    console.log(`🔄 [GameSessionManagerImpl] Restored session (Wave ${snapshot.currentWave})`)
  }

  public getSnapshot(): ActiveRunSnapshot | null {
    if (!this.active) return null

    return {
      timestamp: Date.now(),
      phase: this.phase,
      mapId: this.selectedMapId,
      characterId: this.selectedCharacterId,
      currentWave: this.currentWave,
      waveElapsedSec: this.waveElapsedSec,
      wavePhase: this.wavePhase,
      playerHp: this.playerHp,
      playerXP: this.currentXp,
      playerLevel: this.currentLevel,
      playerX: this.playerX,
      playerY: this.playerY,
      equippedSkillIds: this.getEquippedSkillIds(),
      equippedSkills: this.getEquippedSkills(),
      inventoryItemIds: [...this.inventoryItemIds],
      skillCooldowns: this.skillCooldowns.map((cooldown) => ({ ...cooldown })),
      activeStatusEffects: this.activeStatusEffects.map((effect) => ({ ...effect })),
      rerollsUsed: this.rerollsUsed,
      skipsUsed: this.skipsUsed,
      runGold: this.runGold,
    }
  }

  public endSession(): void {
    this.active = false
    this.rerollsUsed = 0
    this.skipsUsed = 0
    this.runGold = 0
    console.log('🏁 [GameSessionManagerImpl] Session ended.')
  }

  public isSessionActive(): boolean { return this.active }
  public getGamePhase(): GamePhase { return this.phase }
  public setGamePhase(phase: GamePhase): void { this.phase = phase }

  public getSelectedCharacterId(): number { return this.selectedCharacterId }
  public getSelectedMapId(): number { return this.selectedMapId }

  public getCurrentWave(): number { return this.currentWave }
  public setCurrentWave(wave: number): void { this.currentWave = wave }

  public getWaveElapsedSec(): number { return this.waveElapsedSec }
  public setWaveElapsedSec(sec: number): void { this.waveElapsedSec = Math.max(0, sec) }
  public addWaveElapsedSec(delta: number): number {
    this.waveElapsedSec = Math.max(0, this.waveElapsedSec + delta)
    return this.waveElapsedSec
  }

  public getWavePhase(): WaveSubPhase { return this.wavePhase }
  public setWavePhase(phase: WaveSubPhase): void { this.wavePhase = phase }

  public getPlayerHp(): number { return this.playerHp }
  public setPlayerHp(hp: number): void { this.playerHp = hp }

  public getPlayerXp(): number { return this.currentXp }
  public setPlayerXp(xp: number): void { this.currentXp = xp }
  public addPlayerXp(amount: number): number {
    this.currentXp += amount
    return this.currentXp
  }

  public getPlayerLevel(): number { return this.currentLevel }
  public setPlayerLevel(level: number): void { this.currentLevel = Math.max(1, level) }

  public setPlayerPosition(x: number, y: number): void { this.playerX = x; this.playerY = y }
  public getPlayerPosition(): { x: number; y: number } { return { x: this.playerX, y: this.playerY } }

  public getEquippedSkillIds(): number[] {
    if (!this.cachedEquippedSkillIds) {
      this.cachedEquippedSkillIds = Array.from(this.equippedSkillsMap.keys())
    }
    return this.cachedEquippedSkillIds
  }
  public setEquippedSkillIds(skillIds: number[]): void {
    this.equippedSkillsMap.clear()
    for (const id of skillIds) {
      this.equippedSkillsMap.set(id, 1)
    }
    this.cachedEquippedSkillIds = null
    this.cachedEquippedSkills = null
  }

  public getEquippedSkills(): EquippedSkillEntry[] {
    if (!this.cachedEquippedSkills) {
      const list: EquippedSkillEntry[] = []
      for (const [skillId, level] of this.equippedSkillsMap.entries()) {
        list.push({ skillId, level })
      }
      this.cachedEquippedSkills = list
    }
    return this.cachedEquippedSkills
  }
  public setEquippedSkills(skills: EquippedSkillEntry[]): void {
    this.equippedSkillsMap.clear()
    for (const s of skills) {
      this.equippedSkillsMap.set(s.skillId, s.level)
    }
    this.cachedEquippedSkillIds = null
    this.cachedEquippedSkills = null
  }

  public addOrUpgradeSkill(skillId: number): number {
    const current = this.equippedSkillsMap.get(skillId) ?? 0
    const newLevel = current + 1
    this.equippedSkillsMap.set(skillId, newLevel)
    this.cachedEquippedSkillIds = null
    this.cachedEquippedSkills = null
    return newLevel
  }

  public getSkillLevel(skillId: number): number {
    return this.equippedSkillsMap.get(skillId) ?? 0
  }

  public getInventoryItemIds(): number[] { return this.inventoryItemIds }
  public setInventoryItemIds(itemIds: number[]): void { this.inventoryItemIds = [...itemIds] }

  public getSkillCooldowns(): SkillCooldownSnapshot[] {
    return this.skillCooldowns
  }
  public setSkillCooldowns(cooldowns: SkillCooldownSnapshot[]): void {
    this.skillCooldowns = cooldowns
  }

  public getActiveStatusEffects(): ActiveStatusEffectSnapshot[] {
    return this.activeStatusEffects
  }
  public setActiveStatusEffects(effects: ActiveStatusEffectSnapshot[]): void {
    this.activeStatusEffects = effects
  }

  public getRerollsUsed(): number { return this.rerollsUsed }
  public setRerollsUsed(count: number): void { this.rerollsUsed = Math.max(0, count) }

  public getSkipsUsed(): number { return this.skipsUsed }
  public setSkipsUsed(count: number): void { this.skipsUsed = Math.max(0, count) }

  public getRunGold(): number { return this.runGold }
  public setRunGold(amount: number): void { this.runGold = Math.max(0, amount) }
}

export const GameSessionManager = new GameSessionManagerImpl()

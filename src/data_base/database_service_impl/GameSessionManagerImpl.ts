import type {
  ActiveStatusEffectSnapshot,
  IGameSessionManager,
  InitialSessionConfig,
  SkillCooldownSnapshot,
} from '../database_services/IGameSessionManager'
import type { ActiveRunSnapshot } from '../database_services/ISaveManager'
import { GamePhase } from '../../types'

export class GameSessionManagerImpl implements IGameSessionManager {
  private selectedCharacterId: number = 1
  private selectedMapId: number = 1

  private currentWave: number = 1
  private currentXp: number = 0
  private currentLevel: number = 1

  private playerHp: number = 100
  private playerX: number = 0
  private playerY: number = 0

  private equippedSkillIds: number[] = []
  private inventoryItemIds: number[] = []
  private skillCooldowns: SkillCooldownSnapshot[] = []
  private activeStatusEffects: ActiveStatusEffectSnapshot[] = []

  private active: boolean = false
  private phase: GamePhase = GamePhase.MAIN_MENU

  public startNewSession(config: InitialSessionConfig): void {
    this.selectedCharacterId = config.characterId
    this.selectedMapId = config.mapId

    this.currentWave = 1
    this.currentXp = 0
    this.currentLevel = 1

    this.playerHp = config.initialHp
    this.playerX = 0
    this.playerY = 0

    this.equippedSkillIds = []
    this.inventoryItemIds = []
    this.skillCooldowns = []
    this.activeStatusEffects = []

    this.active = true
    this.phase = GamePhase.RUNNING
    console.log(`🎮 [GameSessionManagerImpl] Started session (Char: ${this.selectedCharacterId}, Map: ${this.selectedMapId}, HP: ${this.playerHp})`)
  }

  public restoreFromSnapshot(snapshot: ActiveRunSnapshot): void {
    this.selectedCharacterId = snapshot.characterId
    this.selectedMapId = snapshot.mapId
    this.currentWave = snapshot.currentWave
    this.currentXp = snapshot.playerXP
    this.currentLevel = snapshot.playerLevel
    this.playerHp = snapshot.playerHp
    this.playerX = snapshot.playerX
    this.playerY = snapshot.playerY
    this.equippedSkillIds = [...snapshot.equippedSkillIds]
    this.inventoryItemIds = [...snapshot.inventoryItemIds]
    this.skillCooldowns = (snapshot.skillCooldowns ?? []).map((cooldown) => ({ ...cooldown }))
    this.activeStatusEffects = (snapshot.activeStatusEffects ?? []).map((effect) => ({ ...effect }))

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
      playerHp: this.playerHp,
      playerXP: this.currentXp,
      playerLevel: this.currentLevel,
      playerX: this.playerX,
      playerY: this.playerY,
      equippedSkillIds: [...this.equippedSkillIds],
      inventoryItemIds: [...this.inventoryItemIds],
      skillCooldowns: this.skillCooldowns.map((cooldown) => ({ ...cooldown })),
      activeStatusEffects: this.activeStatusEffects.map((effect) => ({ ...effect })),
    }
  }

  public endSession(): void {
    this.active = false
    console.log('🏁 [GameSessionManagerImpl] Session ended.')
  }

  public isSessionActive(): boolean { return this.active }
  public getGamePhase(): GamePhase { return this.phase }
  public setGamePhase(phase: GamePhase): void { this.phase = phase }

  public getSelectedCharacterId(): number { return this.selectedCharacterId }
  public getSelectedMapId(): number { return this.selectedMapId }
  public getCurrentWave(): number { return this.currentWave }
  public setCurrentWave(wave: number): void { this.currentWave = wave }
  public getPlayerHp(): number { return this.playerHp }
  public setPlayerHp(hp: number): void { this.playerHp = hp }
  public setPlayerPosition(x: number, y: number): void { this.playerX = x; this.playerY = y }
  public getPlayerPosition(): { x: number; y: number } { return { x: this.playerX, y: this.playerY } }
  public getEquippedSkillIds(): number[] { return [...this.equippedSkillIds] }
  public setEquippedSkillIds(skillIds: number[]): void { this.equippedSkillIds = [...skillIds] }
  public getInventoryItemIds(): number[] { return [...this.inventoryItemIds] }
  public setInventoryItemIds(itemIds: number[]): void { this.inventoryItemIds = [...itemIds] }
  public getSkillCooldowns(): SkillCooldownSnapshot[] {
    return this.skillCooldowns.map((cooldown) => ({ ...cooldown }))
  }
  public setSkillCooldowns(cooldowns: SkillCooldownSnapshot[]): void {
    this.skillCooldowns = cooldowns.map((cooldown) => ({ ...cooldown }))
  }
  public getActiveStatusEffects(): ActiveStatusEffectSnapshot[] {
    return this.activeStatusEffects.map((effect) => ({ ...effect }))
  }
  public setActiveStatusEffects(effects: ActiveStatusEffectSnapshot[]): void {
    this.activeStatusEffects = effects.map((effect) => ({ ...effect }))
  }
}

export const GameSessionManager = new GameSessionManagerImpl()

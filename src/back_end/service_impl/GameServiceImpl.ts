import { GamePhase, type SettingsData } from '../../types'
import type { DetailedItemDTO } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import { LOOT_CONFIG, MAP_CONFIG, SPECIAL_TAG_CONFIG, WAVE_CONFIG } from '../config/gameConfig'
import {
  applyRecovery,
  buildXpProgress,
  calcDefenseMitigation,
  toDisplayHp,
  rollKillChest,
  rollKillGold,
  xpNeededForNextLevel,
} from '../formulas'
import { getWaveCount, resolveWaveDurationSec } from '../helpers'
import { applyTagRewards, EnemyCache, LevelUpCounters, PlayerCache, RunClock, RunGold, runTags, WaveLoop } from '../runtime'
import { SpecialTagTrigger } from '../special_tags'
import type {
  BootTarget,
  EnemyKilledResult,
  HudState,
  IGameService,
  MenuInfo,
  PauseInfo,
  RunSummary,
  SceneSetup,
} from '../services/IGameService'
import { ProgressionServiceImpl } from './ProgressionServiceImpl'
import { SaveServiceImpl } from './SaveServiceImpl'

export class GameServiceImpl implements IGameService {
  // ใช้ตัวในไฟล์นี้เอง ไม่ import จาก services/index เพื่อไม่ให้ import วนกัน (ทั้งคู่ไม่มี state)
  private readonly progression = new ProgressionServiceImpl()
  private readonly save = new SaveServiceImpl()

  /** ใช้ซ้ำทุกครั้งที่เรียก getHudState() — HUD เรียกทุกเฟรม */
  private readonly hud: HudState = {
    hp: 0,
    maxHp: 0,
    level: 1,
    xp: 0,
    xpNeeded: 0,
    xpRatio: 0,
    xpDebt: 0,
    wave: 1,
    totalWaves: 0,
    waveRemainingSec: 0,
    runGold: 0,
  }

  public boot(scene: BootTarget): void {
    MasterDataManager.init(scene)
    SaveManager.load()
    // ปิดแท็บ / พับแอป: data_base เซฟให้เอง แต่ต้องผ่าน prepareSnapshot
    // เพื่อบันทึกเงินที่ค้างและเวลาคูลดาวน์ด้วย (ไม่อย่างนั้นเงินที่เก็บหลัง checkpoint ล่าสุดจะหาย)
    SaveManager.initAutoSaveListener(() => this.save.prepareSnapshot())
  }

  public getMenuInfo(): MenuInfo {
    const save = SaveManager.load()
    return {
      gold: save.gold,
      hasContinue: SaveManager.hasActiveRun(),
      settings: { ...save.settings },
    }
  }

  public continueRun(): boolean {
    if (!this.save.resumeFromCheckpoint()) return false
    GameSessionManager.setGamePhase(GamePhase.RUNNING)
    return true
  }

  public updateSettings(settings: Partial<SettingsData>): SettingsData {
    SaveManager.updateSettings(settings)
    return { ...SaveManager.load().settings }
  }

  public getSceneSetup(): SceneSetup | null {
    if (!GameSessionManager.isSessionActive()) return null

    const stats = PlayerCache.getStats()
    if (!stats) return null

    const mapId = GameSessionManager.getSelectedMapId()
    const map = MasterDataManager.maps.get(mapId)
    const mapWidth = map?.width ?? MAP_CONFIG.FALLBACK_WIDTH
    const mapHeight = map?.height ?? MAP_CONFIG.FALLBACK_HEIGHT

    // session เริ่มตำแหน่งที่ (0, 0) = ยังไม่เคยบันทึก (เพิ่งเริ่มรอบ) ให้เกิดกลางแมพ
    // ตำแหน่งที่บันทึกไว้ชิดขอบ เช่น (0, 500) ยังนับว่าบันทึกแล้ว
    const saved = GameSessionManager.getPlayerPosition()
    const hasSaved = saved.x !== 0 || saved.y !== 0

    const level = GameSessionManager.getPlayerLevel()

    return {
      mapId,
      mapWidth,
      mapHeight,
      spawnX: hasSaved ? saved.x : mapWidth / 2,
      spawnY: hasSaved ? saved.y : mapHeight / 2,
      hp: toDisplayHp(GameSessionManager.getPlayerHp()),
      maxHp: stats.maxHp,
      wave: GameSessionManager.getCurrentWave(),
      stats,
      xp: buildXpProgress(level, GameSessionManager.getPlayerXp()),
    }
  }

  public tickPlayer(deltaSec: number): number {
    RunClock.advance(deltaSec * 1000)

    const stats = PlayerCache.getStats()
    if (!stats) return toDisplayHp(GameSessionManager.getPlayerHp())

    // tag ที่ทำงานเป็นจังหวะ (เช่น ฮีลทุกวินาที)
    const rounds = RunClock.takeTagIntervals(deltaSec, SPECIAL_TAG_CONFIG.INTERVAL_SEC)
    for (let i = 0; i < rounds && GameSessionManager.getPlayerHp() > 0; i++) {
      applyTagRewards(runTags(SpecialTagTrigger.ON_INTERVAL, { damage: 0, playerStats: stats }), stats.maxHp)
    }

    const hp = GameSessionManager.getPlayerHp()
    if (hp <= 0 || hp >= stats.maxHp) return toDisplayHp(hp)

    const next = applyRecovery(hp, stats.maxHp, stats.recovery, deltaSec)
    GameSessionManager.setPlayerHp(next)
    return toDisplayHp(next)
  }

  public savePlayerPosition(x: number, y: number): void {
    GameSessionManager.setPlayerPosition(x, y)
  }

  public getHudState(): HudState {
    const h = this.hud
    const level = GameSessionManager.getPlayerLevel()
    const xp = GameSessionManager.getPlayerXp()
    const xpNeeded = xpNeededForNextLevel(level)
    const wave = GameSessionManager.getCurrentWave()

    const loop = WaveLoop.state
    const durationSec = loop.waveNumber === wave ? loop.durationSec : resolveWaveDurationSec(wave)

    h.hp = toDisplayHp(GameSessionManager.getPlayerHp())
    h.maxHp = PlayerCache.getStats()?.maxHp ?? 0
    h.level = level
    h.xp = xp
    h.xpNeeded = xpNeeded
    h.xpRatio = xpNeeded > 0 ? Math.min(1, Math.max(0, xp) / xpNeeded) : 0
    h.xpDebt = LevelUpCounters.getXpDebt()
    h.wave = wave
    h.totalWaves = this.getTotalWaves()
    h.waveRemainingSec = Math.max(0, durationSec - GameSessionManager.getWaveElapsedSec())
    h.runGold = RunGold.getTotal()
    return h
  }

  public getPauseInfo(): PauseInfo {
    const stats = PlayerCache.getStats()
    return {
      stats,
      defenseReductionPct: Math.round(calcDefenseMitigation(stats?.defense ?? 0) * 10) / 10,
      skills: GameSessionManager.getEquippedSkills().map((s) => ({
        skillId: s.skillId,
        level: s.level,
        skill: MasterDataManager.skills.get(s.skillId, s.level) ?? null,
      })),
      items: GameSessionManager.getInventoryItemIds()
        .map((id) => MasterDataManager.items.get(id))
        .filter((d): d is DetailedItemDTO => d !== undefined),
      level: GameSessionManager.getPlayerLevel(),
      wave: GameSessionManager.getCurrentWave(),
      runGold: RunGold.getTotal(),
    }
  }

  public onEnemyKilled(enemyId: number): EnemyKilledResult | null {
    if (!GameSessionManager.isSessionActive()) return null

    const enemy = EnemyCache.getStats(enemyId)
    if (!enemy) return null

    const stats = PlayerCache.getStats()
    const luck = stats?.luck ?? 0
    const wave = GameSessionManager.getCurrentWave()

    // tag ตอนฆ่าผี (เช่น ฆ่าแล้วได้เลือด / เงินเพิ่ม)
    let tagGold = 0
    if (stats) {
      const onKill = runTags(SpecialTagTrigger.ON_KILL, { damage: 0, playerStats: stats, target: { id: enemyId } })
      tagGold = onKill.bonusGold
      applyTagRewards(onKill, stats.maxHp)
    }

    const gold = rollKillGold(enemy.kind, wave, luck)
    RunGold.add(gold)

    // หีบบอสมากับ event OPEN_BOSS_CHEST ของ WaveService แทน จะได้ไม่เปิดซ้ำสองทาง
    const chest = enemy.kind === 'boss' ? null : rollKillChest(enemy.kind, luck)
    if (enemy.kind === 'boss') WaveLoop.state.bossDefeated = true

    const xpGain = this.progression.gainXp(enemy.xpReward)

    return {
      xp: enemy.xpReward,
      gold: gold + tagGold,
      chest,
      levelUps: xpGain.levelUps,
      progress: xpGain.progress,
    }
  }

  public isFinalWave(): boolean {
    return GameSessionManager.getCurrentWave() >= this.getTotalWaves()
  }

  public endRun(isWin: boolean): RunSummary | null {
    if (!GameSessionManager.isSessionActive()) return null

    const wave = GameSessionManager.getCurrentWave()
    const wavesCleared = isWin ? wave : Math.max(0, wave - 1)
    const level = GameSessionManager.getPlayerLevel()
    const goldEarned = RunGold.getTotal()

    const bonusGold =
      LOOT_CONFIG.WAVE_CLEAR_GOLD * wavesCleared +
      (isWin ? Math.round(goldEarned * LOOT_CONFIG.WIN_GOLD_BONUS) : 0)

    // บันทึกเงินที่ค้าง + โบนัส ครั้งเดียว แล้วปิด session (ลบเซฟค้าง + ล้างแคช)
    RunGold.flush(bonusGold)
    this.save.changePhaseAndSave(isWin ? GamePhase.VICTORY : GamePhase.GAME_OVER)

    return {
      isWin,
      wavesCleared,
      level,
      goldEarned,
      bonusGold,
      totalGold: SaveManager.load().gold,
    }
  }

  /**
   * Input: ไม่มี
   * Process: จำนวน wave ต่อรอบ = จำนวน wave ใน master data ถ้ามี ไม่มีก็ใช้ค่าใน config
   * Output: number
   */
  private getTotalWaves(): number {
    const count = getWaveCount()
    return count > 0 ? count : WAVE_CONFIG.TOTAL_WAVES
  }
}

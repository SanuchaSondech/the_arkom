import type { DetailedSkillDTO, SkillBranchMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { buildXpProgress, calcSkipPenalty, canUpgrade, needsBranchChoice, type OwnedSkill } from '../formulas'
import {
  buildFallbackCards,
  drawLevelUpCards,
  getSkillInterval,
  getSkillLevelTable,
  type LevelUpCardDTO,
  type SkillCardDTO,
} from '../helpers'
import { SKILL_CONFIG } from '../config/gameConfig'
import { RunCache, SkillCooldowns } from '../runtime'
import type {
  ChooseBranchResult,
  ChooseCardResult,
  ChooseFallbackResult,
  FallbackCardKind,
  ISkillService,
  RerollResult,
  SkipResult,
} from '../services/ISkillService'

export class SkillServiceImpl implements ISkillService {
  public getOwnedSkills(): OwnedSkill[] {
    return GameSessionManager.getEquippedSkills()
  }

  public saveOwnedSkills(owned: readonly OwnedSkill[]): void {
    GameSessionManager.setEquippedSkills([...owned])
  }

  public drawCards(): LevelUpCardDTO[] {
    return this.buildCards(drawLevelUpCards({ owned: this.getOwnedSkills() }))
  }

  public getRerollsLeft(): number {
    return Math.max(0, SKILL_CONFIG.FREE_REROLLS_PER_RUN - RunCache.getRerollsUsed())
  }

  public rerollCards(): RerollResult | null {
    if (this.getRerollsLeft() <= 0) return null
    RunCache.addReroll()

    const owned = this.getOwnedSkills()
    const skillCards = drawLevelUpCards({ owned, exclude: RunCache.getLastDrawnSkills() })

    // สกิลที่ไม่ซ้ำชุดเดิมมีไม่พอ → เติมจากสกิลที่เหลือ (รวมชุดเดิม) ให้ได้จำนวนเท่าที่เป็นไปได้
    if (skillCards.length < SKILL_CONFIG.CARD_CHOICES) {
      const picked = new Set(skillCards.map((c) => c.skill.id))
      for (const card of drawLevelUpCards({ owned })) {
        if (skillCards.length >= SKILL_CONFIG.CARD_CHOICES) break
        if (!picked.has(card.skill.id)) skillCards.push(card)
      }
    }

    return { cards: this.buildCards(skillCards), rerollsLeft: this.getRerollsLeft() }
  }

  public getSkipPenalty(): number {
    return calcSkipPenalty(GameSessionManager.getPlayerLevel(), RunCache.getSkipsUsed() + 1)
  }

  public skipCards(): SkipResult {
    const level = GameSessionManager.getPlayerLevel()
    const penalty = this.getSkipPenalty()

    // หักจากหลอดก่อน ส่วนที่หลอดมีไม่พอกลายเป็นหนี้ (ไม่ลดเลเวล)
    const xp = GameSessionManager.getPlayerXp()
    const fromBar = Math.min(xp, penalty)
    GameSessionManager.setPlayerXp(xp - fromBar)
    RunCache.addXpDebt(penalty - fromBar)
    RunCache.addSkip()

    return {
      penalty,
      skipsUsed: RunCache.getSkipsUsed(),
      xpDebt: RunCache.getXpDebt(),
      nextPenalty: this.getSkipPenalty(),
      progress: buildXpProgress(level, GameSessionManager.getPlayerXp()),
    }
  }

  /**
   * Input: skillCards - การ์ดสกิลที่สุ่มได้
   * Process: จำชุดนี้ไว้สำหรับสุ่มใหม่ แล้วเติมการ์ดสำรองถ้าการ์ดสกิลไม่ครบ
   * Output: LevelUpCardDTO[]
   */
  private buildCards(skillCards: readonly SkillCardDTO[]): LevelUpCardDTO[] {
    RunCache.rememberDrawnSkills(skillCards.map((c) => c.skill.id))
    const cards: LevelUpCardDTO[] = [...skillCards]
    if (cards.length >= SKILL_CONFIG.CARD_CHOICES) return cards

    const maxHp = RunCache.getPlayerStats()?.maxHp ?? 0
    return [...cards, ...buildFallbackCards(maxHp)]
  }

  public chooseFallback(kind: FallbackCardKind): ChooseFallbackResult {
    const maxHp = RunCache.getPlayerStats()?.maxHp ?? 0
    const card = buildFallbackCards(maxHp).find((c) => c.kind === kind)
    let hp = GameSessionManager.getPlayerHp()
    let amount = 0

    if (card?.kind === 'heal' && hp > 0) {
      const healed = Math.min(maxHp, hp + card.amount)
      amount = healed - hp
      hp = healed
      GameSessionManager.setPlayerHp(hp)
    } else if (card?.kind === 'gold') {
      amount = card.amount
      RunCache.addRunGold(amount)
    }

    return { kind, amount, hp, runGold: RunCache.getRunGold() }
  }

  public chooseCard(skillId: number): ChooseCardResult {
    const current = GameSessionManager.getSkillLevel(skillId)

    // session ไม่กันเลเวลเกินเพดาน back_end จึงต้องตรวจเองก่อนอัป
    const level = current > 0 && !canUpgrade(current)
      ? current
      : GameSessionManager.addOrUpgradeSkill(skillId)

    const branches = level !== current && needsBranchChoice(level)
      ? this.getBranchOptions(skillId)
      : []

    if (level !== current) SkillCooldowns.invalidateIntervals()

    return {
      owned: this.getOwnedSkills(),
      level,
      branchOptions: branches.length > 0 ? branches : null,
    }
  }

  public chooseBranch(parentSkillId: number, branchSkillId: number): ChooseBranchResult | null {
    const level = GameSessionManager.getSkillLevel(parentSkillId)
    if (level < SKILL_CONFIG.BRANCH_LEVEL) return null

    const isValid = this.getBranchOptions(parentSkillId).some((b) => b.branch_skill_id === branchSkillId)
    if (!isValid) return null

    // แทนที่สกิลแม่ด้วยสายย่อยในตำแหน่งเดิม เลเวลเดิม
    const owned = this.getOwnedSkills().map((o) =>
      o.skillId === parentSkillId ? { skillId: branchSkillId, level } : o
    )
    this.saveOwnedSkills(owned)
    SkillCooldowns.transfer(parentSkillId, branchSkillId)

    return { owned: this.getOwnedSkills(), skillId: branchSkillId, level }
  }

  /** คำนวณความยาวคูลดาวน์ใหม่ (ถูกเรียกเมื่อ SkillCooldowns ยังไม่ได้จำค่าไว้) — ผูกกับ this ไว้แล้ว */
  private readonly computeInterval = (skillId: number): number => this.calcInterval(skillId)

  public tickCooldowns(deltaSec: number): readonly number[] {
    SkillCooldowns.ensureLoaded(GameSessionManager.getSkillCooldowns())
    return SkillCooldowns.tick(deltaSec, GameSessionManager.getEquippedSkills(), this.computeInterval)
  }

  public getCooldownRemaining(skillId: number): number {
    return SkillCooldowns.remainingOf(skillId)
  }

  public getInterval(skillId: number): number {
    return SkillCooldowns.intervalOf(skillId, this.computeInterval)
  }

  /**
   * Input: skillId - สกิลที่ถืออยู่
   * Process: คำนวณคูลดาวน์จริงจากเลเวลสกิลและสเตตัสใน session รวมโบนัสจากความสามารถเฉพาะตัว
   * Output: วินาที (0 เมื่อยังไม่มีสกิลนี้)
   */
  private calcInterval(skillId: number): number {
    const level = GameSessionManager.getSkillLevel(skillId)
    const stats = RunCache.getPlayerStats()
    if (level <= 0 || !stats) return 0

    return getSkillInterval({
      characterId: GameSessionManager.getSelectedCharacterId(),
      skillId,
      level,
      stats,
    })
  }

  public getSkill(skillId: number, level?: number): DetailedSkillDTO | null {
    const useLevel = level ?? GameSessionManager.getSkillLevel(skillId)
    if (useLevel <= 0) return null
    return MasterDataManager.skills.get(skillId, useLevel) ?? null
  }

  public getSkillLevels(skillId: number): DetailedSkillDTO[] {
    return getSkillLevelTable(skillId)
  }

  public getBranchOptions(skillId: number): SkillBranchMasterData[] {
    return MasterDataManager.skills.getBranches(skillId)
  }
}

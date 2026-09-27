import type { DetailedSkillDTO, SkillBranchMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { canUpgrade, needsBranchChoice, type OwnedSkill } from '../formulas'
import { buildFallbackCards, drawLevelUpCards, getSkillInterval, type LevelUpCardDTO } from '../helpers'
import { SKILL_CONFIG } from '../config/gameConfig'
import { RunCache, SkillCooldowns } from '../runtime'
import type {
  ChooseBranchResult,
  ChooseCardResult,
  ChooseFallbackResult,
  FallbackCardKind,
  ISkillService,
} from '../services/ISkillService'

export class SkillServiceImpl implements ISkillService {
  public getOwnedSkills(): OwnedSkill[] {
    return GameSessionManager.getEquippedSkills()
  }

  public saveOwnedSkills(owned: readonly OwnedSkill[]): void {
    GameSessionManager.setEquippedSkills([...owned])
  }

  public drawCards(): LevelUpCardDTO[] {
    const cards: LevelUpCardDTO[] = drawLevelUpCards({ owned: this.getOwnedSkills() })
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

  public getBranchOptions(skillId: number): SkillBranchMasterData[] {
    return MasterDataManager.skills.getBranches(skillId)
  }
}

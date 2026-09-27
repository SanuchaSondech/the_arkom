import type { DetailedSkillDTO, SkillBranchMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { canUpgrade, needsBranchChoice, type OwnedSkill } from '../formulas'
import { drawLevelUpCards, getSkillInterval } from '../helpers'
import { RunCache } from '../runtime'
import type { ChooseCardResult, ISkillService, SkillCardDTO } from '../services/ISkillService'

export class SkillServiceImpl implements ISkillService {
  public getOwnedSkills(): OwnedSkill[] {
    return GameSessionManager.getEquippedSkills()
  }

  public saveOwnedSkills(owned: readonly OwnedSkill[]): void {
    GameSessionManager.setEquippedSkills([...owned])
  }

  public drawCards(): SkillCardDTO[] {
    return drawLevelUpCards({ owned: this.getOwnedSkills() })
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

    return {
      owned: this.getOwnedSkills(),
      level,
      branchOptions: branches.length > 0 ? branches : null,
    }
  }

  public getInterval(skillId: number): number {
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

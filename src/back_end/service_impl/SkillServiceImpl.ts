import type { CharacterStats } from '../../types'
import type { DetailedSkillDTO, SkillBranchMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import type { OwnedSkill } from '../formulas'
import { drawLevelUpCards, getSkillInterval } from '../helpers'
import type { ISkillService, SkillCardDTO } from '../services/ISkillService'

export class SkillServiceImpl implements ISkillService {
  public getOwnedSkills(): OwnedSkill[] {
    return GameSessionManager.getEquippedSkills()
  }

  public saveOwnedSkills(owned: readonly OwnedSkill[]): void {
    GameSessionManager.setEquippedSkills([...owned])
  }

  public drawCards(owned?: readonly OwnedSkill[]): SkillCardDTO[] {
    return drawLevelUpCards({ owned: owned ?? this.getOwnedSkills() })
  }

  public chooseCard(skillId: number): OwnedSkill[] {
    GameSessionManager.addOrUpgradeSkill(skillId)
    return this.getOwnedSkills()
  }

  public getInterval(params: {
    characterId: number
    skillId: number
    level: number
    stats: CharacterStats
  }): number {
    return getSkillInterval(params)
  }

  public getSkill(skillId: number, level: number): DetailedSkillDTO | null {
    return MasterDataManager.skills.get(skillId, level) ?? null
  }

  public getBranchOptions(skillId: number): SkillBranchMasterData[] {
    return MasterDataManager.skills.getBranches(skillId)
  }
}

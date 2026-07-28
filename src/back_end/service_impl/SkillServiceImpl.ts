import type { CharacterStats } from '../../types'
import type { DetailedSkillDTO } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import type { OwnedSkill } from '../formulas'
import { chooseSkillCard, drawLevelUpCards, getSkillInterval } from '../helpers'
import type { ISkillService, SkillCardDTO } from '../services/ISkillService'

export class SkillServiceImpl implements ISkillService {
  public getOwnedSkills(): OwnedSkill[] {
    // REQUEST (data_base): session เก็บแค่ ID ไม่มีเลเวล จึงต้องตีเป็นเลเวล 1 ทั้งหมด
    // ผลคือความคืบหน้าของสกิลหายทุกครั้งที่โหลดเซฟกลับมา
    // → ขอ `equippedSkills: { skillId, level }[]` แล้วเมธอดนี้จะคืนค่าจริงได้ทันที
    return GameSessionManager.getEquippedSkillIds().map((skillId) => ({ skillId, level: 1 }))
  }

  public saveOwnedSkills(owned: readonly OwnedSkill[]): void {
    GameSessionManager.setEquippedSkillIds(owned.map((o) => o.skillId))
  }

  public drawCards(owned?: readonly OwnedSkill[]): SkillCardDTO[] {
    return drawLevelUpCards({ owned: owned ?? this.getOwnedSkills() })
  }

  public chooseCard(skillId: number): OwnedSkill[] {
    const updated = chooseSkillCard(this.getOwnedSkills(), skillId)
    this.saveOwnedSkills(updated)
    return updated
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
    return MasterDataManager.getSkillDetail(skillId, level) ?? null
  }
}

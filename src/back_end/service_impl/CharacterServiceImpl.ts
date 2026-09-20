import type { CharacterStats } from '../../types'
import type { CharacterMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain'
import { buildPlayerStats } from '../helpers'
import type { CharacterSelectableDTO, ICharacterService } from '../services/ICharacterService'

export class CharacterServiceImpl implements ICharacterService {
  public getSelectableCharacters(): CharacterSelectableDTO[] {
    const save = SaveManager.load()

    return MasterDataManager.characters.getAllRaw().map((char) => {
      const classData = MasterDataManager.characters.getClass(char.class_id)
      const ability = AbilityRegistry.create(char.id)
      const raw = char as CharacterMasterData & { background?: string }

      return {
        ...char,
        description: char.description ?? raw.background ?? '',
        className: classData?.name ?? 'ไม่ทราบคลาส',
        isUnlocked: save.unlockedCharacters.includes(char.id),
        hasAbility: AbilityRegistry.has(char.id),
        abilityName: AbilityRegistry.has(char.id) ? ability.name : '',
      }
    })
  }

  public getStats(characterId: number, itemIds: readonly number[] = []): CharacterStats | null {
    return buildPlayerStats({ characterId, itemIds })
  }

  public isUnlocked(characterId: number): boolean {
    return SaveManager.load().unlockedCharacters.includes(characterId)
  }

  public startSession(characterId: number, mapId: number): boolean {
    if (!this.isUnlocked(characterId)) {
      console.warn(` [CharacterService] ตัวละคร ${characterId} ยังไม่ปลดล็อก`)
      return false
    }

    const stats = this.getStats(characterId)
    if (!stats) {
      console.warn(` [CharacterService] หาข้อมูลตัวละคร ${characterId} หรือคลาสไม่เจอ`)
      return false
    }

    // เลือดเริ่มต้นคือเลือดเต็ม — CharacterStats ไม่มี `hp` เพราะเลือดปัจจุบัน
    // เป็น runtime state ที่ GameSessionManager ถือ ไม่ใช่ค่าสเตตัสที่คำนวณได้
    GameSessionManager.startNewSession({
      characterId,
      mapId,
      initialHp: stats.maxHp,
    })

    return true
  }
}

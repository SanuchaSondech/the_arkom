import type { CharacterStats } from '../../types'
import type { CharacterMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain'
import { buildPlayerStats } from '../helpers'
import { PlayerCache, RunCache } from '../runtime'
import type { CharacterSelectableDTO, ICharacterService } from '../services/ICharacterService'

export class CharacterServiceImpl implements ICharacterService {
  public getSelectableCharacters(): CharacterSelectableDTO[] {
    return MasterDataManager.characters.getAllRaw().map((char) => {
      const classData = MasterDataManager.characters.getClass(char.class_id)
      const ability = AbilityRegistry.create(char.id)
      const raw = char as CharacterMasterData & { background?: string }

      return {
        ...char,
        description: char.description ?? raw.background ?? '',
        className: classData?.name ?? 'ไม่ทราบคลาส',
        isUnlocked: SaveManager.isCharacterUnlocked(char.id),
        hasAbility: AbilityRegistry.has(char.id),
        abilityName: AbilityRegistry.has(char.id) ? ability.name : '',
      }
    })
  }

  public getPreviewStats(characterId: number): CharacterStats | null {
    return buildPlayerStats({ characterId })
  }

  public getCurrentStats(): CharacterStats | null {
    return PlayerCache.getStats()
  }

  public isUnlocked(characterId: number): boolean {
    return SaveManager.isCharacterUnlocked(characterId)
  }

  public startSession(characterId: number, mapId: number): boolean {
    if (!this.isUnlocked(characterId)) {
      console.warn(` [CharacterService] ตัวละคร ${characterId} ยังไม่ปลดล็อก`)
      return false
    }

    if (!SaveManager.isMapUnlocked(mapId)) {
      console.warn(` [CharacterService] แผนที่ ${mapId} ยังไม่ปลดล็อก`)
      return false
    }

    const stats = this.getPreviewStats(characterId)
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

    // รอบใหม่ = ล้างค่าที่จำไว้จากรอบก่อนทั้งหมด
    RunCache.clear()

    return true
  }
}

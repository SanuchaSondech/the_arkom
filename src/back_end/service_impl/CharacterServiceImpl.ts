import type { CharacterStats } from '../../types'
import type { CharacterMasterData } from '../../data_base/database_services'
import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import { AbilityRegistry } from '../domain'
import { buildPlayerStats } from '../helpers'
import type { CharacterSelectableDTO, ICharacterService } from '../services/ICharacterService'

export class CharacterServiceImpl implements ICharacterService {
  public getSelectableCharacters(): CharacterSelectableDTO[] {
    const save = SaveManager.load()

    return MasterDataManager.getAllCharacters().map((char) => {
      const classData = MasterDataManager.getClass(char.class_id)
      const ability = AbilityRegistry.create(char.id)

      return {
        ...char,
        description: readDescription(char),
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

/**
 * 🔧 REQUEST (data_base): `database.dbml` ตาราง character ใช้ฟิลด์ `background`
 * และ `characters.json` ก็เก็บเป็น `background` แต่ TypeScript type `CharacterMasterData`
 * ประกาศเป็น `description` ทำให้ `char.description` เป็น undefined ตอนรันจริง
 * (CharSelectScene เอาไปแสดงผลอยู่ด้วย)
 * → ขอแก้ type ให้ตรงกับ dbml เป็น `background` แล้วจะลบฟังก์ชันนี้ทิ้งได้
 *   ระหว่างนี้อ่านเผื่อทั้งสองชื่อไปก่อน เพื่อให้หน้าจอเลือกตัวละครแสดงข้อความได้
 */
function readDescription(char: CharacterMasterData): string {
  const raw = char as CharacterMasterData & { background?: string }
  return char.description ?? raw.background ?? ''
}

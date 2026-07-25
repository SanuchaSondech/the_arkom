import type { ICharacterService, CharacterSelectableDTO } from '../services/ICharacterService'
import { MasterDataManager, GameSessionManager, SaveManager } from '../../data_base/database_services'
import { buildPlayerStats } from '../helpers/spawnHelper'
import type { CharacterStats } from '../../types'

export class CharacterServiceImpl implements ICharacterService {
  public getSelectableCharacters(): CharacterSelectableDTO[] {
    const characters = MasterDataManager.getAllCharacters()
    const save = SaveManager.load()

    return characters.map((char) => {
      const classData = MasterDataManager.getClass(char.class_id)
      const isUnlocked = save.unlockedCharacters.includes(char.id)
      return {
        ...char,
        className: classData ? classData.name : 'Unknown',
        isUnlocked,
      }
    })
  }

  public getInitialStats(characterId: number): CharacterStats | null {
    const char = MasterDataManager.getCharacter(characterId)
    if (!char) return null

    const classData = MasterDataManager.getClass(char.class_id)
    if (!classData) return null

    return buildPlayerStats({
      classData,
      classId: classData.id,
      items: [],
    })
  }

  public startSession(characterId: number, mapId: number): void {
    const char = MasterDataManager.getCharacter(characterId)
    if (!char) return

    const classData = MasterDataManager.getClass(char.class_id)
    if (!classData) return

    const stats = this.getInitialStats(characterId)
    const initialHp = stats ? stats.hp : classData.hp
    const maxHp = stats ? stats.maxHp : classData.hp

    GameSessionManager.startNewSession({
      characterId,
      classId: char.class_id,
      mapId,
      initialHp,
      maxHp,
    })
  }
}

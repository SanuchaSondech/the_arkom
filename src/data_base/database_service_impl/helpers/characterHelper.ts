import type { IMasterDataManager, DetailedCharacterDTO } from '../../database_services/IMasterDataManager'
import { getCharacterSpriteConfig } from './animationHelper'

export function buildCharacterDetail(
  characterId: number,
  manager: IMasterDataManager
): DetailedCharacterDTO | undefined {
  const character = manager.characters.getRaw(characterId)
  if (!character) return undefined

  const classData = manager.characters.getClass(character.class_id)
  const spriteConfig = getCharacterSpriteConfig(character)
  return {
    ...character,
    classData,
    spriteConfig,
  }
}

export function buildAllCharacterDetails(manager: IMasterDataManager): DetailedCharacterDTO[] {
  const characters = manager.characters.getAllRaw()
  return characters
    .map((c) => buildCharacterDetail(c.id, manager))
    .filter((d): d is DetailedCharacterDTO => d !== undefined)
}

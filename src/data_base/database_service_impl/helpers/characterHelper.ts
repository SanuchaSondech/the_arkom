import type { IMasterDataManager, DetailedCharacterDTO } from '../../database_services/IMasterDataManager'

export function buildCharacterDetail(
  characterId: number,
  manager: IMasterDataManager
): DetailedCharacterDTO | undefined {
  const character = manager.getCharacter(characterId)
  if (!character) return undefined

  const classData = manager.getClass(character.class_id)
  return {
    ...character,
    classData,
  }
}

export function buildAllCharacterDetails(manager: IMasterDataManager): DetailedCharacterDTO[] {
  const characters = manager.getAllCharacters()
  return characters
    .map((c) => buildCharacterDetail(c.id, manager))
    .filter((d): d is DetailedCharacterDTO => d !== undefined)
}

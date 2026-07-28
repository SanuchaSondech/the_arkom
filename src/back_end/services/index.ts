import { MapServiceImpl } from '../service_impl/MapServiceImpl'
import { CharacterServiceImpl } from '../service_impl/CharacterServiceImpl'
import { CombatServiceImpl } from '../service_impl/CombatServiceImpl'
import { SaveServiceImpl } from '../service_impl/SaveServiceImpl'
import { SkillServiceImpl } from '../service_impl/SkillServiceImpl'
import { ItemServiceImpl } from '../service_impl/ItemServiceImpl'

export * from './IMapService'
export * from './ICharacterService'
export * from './ICombatService'
export * from './ISaveService'
export * from './ISkillService'
export * from './IItemService'

// 🌟 Spring Boot Singleton Services Ready for UI / Game Engine Use
export const MapService = new MapServiceImpl()
export const CharacterService = new CharacterServiceImpl()
export const CombatService = new CombatServiceImpl()
export const SaveService = new SaveServiceImpl()
export const SkillService = new SkillServiceImpl()
export const ItemService = new ItemServiceImpl()

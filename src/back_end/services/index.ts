import { MapServiceImpl } from '../service_impl/MapServiceImpl'
import { CharacterServiceImpl } from '../service_impl/CharacterServiceImpl'
import { CombatServiceImpl } from '../service_impl/CombatServiceImpl'
import { SaveServiceImpl } from '../service_impl/SaveServiceImpl'

export * from './IMapService'
export * from './ICharacterService'
export * from './ICombatService'
export * from './ISaveService'

// 🌟 Spring Boot Singleton Services Ready for UI / Game Engine Use
export const MapService = new MapServiceImpl()
export const CharacterService = new CharacterServiceImpl()
export const CombatService = new CombatServiceImpl()
export const SaveService = new SaveServiceImpl()

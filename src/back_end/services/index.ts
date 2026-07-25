import { MapServiceImpl } from '../service_impl/MapServiceImpl'
import { CharacterServiceImpl } from '../service_impl/CharacterServiceImpl'
import { CombatServiceImpl } from '../service_impl/CombatServiceImpl'

export * from './IMapService'
export * from './ICharacterService'
export * from './ICombatService'

// 🌟 Spring Boot Singleton Services Ready for UI Use
export const MapService = new MapServiceImpl()
export const CharacterService = new CharacterServiceImpl()
export const CombatService = new CombatServiceImpl()

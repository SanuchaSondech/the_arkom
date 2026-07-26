export * from './IMasterDataManager'
export * from './ISaveManager'
export * from './IGameSessionManager'

// 🌟 Re-export Database Service Singletons
export { MasterDataManager } from '../database_service_impl/MasterDataManagerImpl'
export { SaveManager } from '../database_service_impl/SaveManagerImpl'
export { GameSessionManager } from '../database_service_impl/GameSessionManagerImpl'

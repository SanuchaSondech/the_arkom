export interface ClassMasterData {
  id: number
  name: string
  description: string
  merit: number
  demerit: number
  hp: number
  defense: number
  recovery: number
  physical_attack: number
  arkom_attack: number
  range: number
  cooldown: number
  speed: number
  critical_chance: number
  critical_damage: number
  luck: number
  pickup_radius: number
  image_path: string
}

export interface CharacterMasterData {
  id: number
  name: string
  description: string
  class_id: number
  image_path: string
}

export interface SkillMasterData {
  id: number
  name: string
  description: string
  cooldown: number
  image_path: string
}

export interface EnemyMasterData {
  id: number
  name: string
  description: string
  enemy_type_id: number
  ai_type_id: number
  hp: number
  defense: number
  speed: number
  attack: number
  attack_cooldown: number
  image_path: string
}

export interface ItemMasterData {
  id: number
  name: string
  description: string
  rarity_id: number
  image_path: string
}

export interface MapMasterData {
  id: number
  name: string
  description: string
  width: number
  height: number
  image_path: string
}

export interface RarityMasterData {
  id: number
  name: string
  drop_weight: number
}

/**
 * 📦 IMasterDataManager — Interface สัญญาบริการคลัง Master Data (Spring Boot Style Contract)
 */
export interface IMasterDataManager {
  init(scene: Phaser.Scene): void
  getClass(id: number): ClassMasterData | undefined
  getCharacter(id: number): CharacterMasterData | undefined
  getSkill(id: number): SkillMasterData | undefined
  getEnemy(id: number): EnemyMasterData | undefined
  getItem(id: number): ItemMasterData | undefined
  getMap(id: number): MapMasterData | undefined
  getRarity(id: number): RarityMasterData | undefined
  getAllClasses(): ClassMasterData[]
  getAllCharacters(): CharacterMasterData[]
  getAllMaps(): MapMasterData[]
  getAllRarities(): RarityMasterData[]
  getAllItems(): ItemMasterData[]
}

import type {
  IMasterDataManager,
  ClassMasterData,
  CharacterMasterData,
  SkillMasterData,
  EnemyMasterData,
  ItemMasterData,
  MapMasterData,
  RarityMasterData,
} from '../database_services/IMasterDataManager'

export class MasterDataManagerImpl implements IMasterDataManager {
  private classes = new Map<number, ClassMasterData>()
  private characters = new Map<number, CharacterMasterData>()
  private skills = new Map<number, SkillMasterData>()
  private enemies = new Map<number, EnemyMasterData>()
  private items = new Map<number, ItemMasterData>()
  private maps = new Map<number, MapMasterData>()
  private rarities = new Map<number, RarityMasterData>()

  private initialized = false

  public init(scene: Phaser.Scene): void {
    if (this.initialized) return

    this.loadMap(scene, 'classes', this.classes)
    this.loadMap(scene, 'characters', this.characters)
    this.loadMap(scene, 'skills', this.skills)
    this.loadMap(scene, 'enemies', this.enemies)
    this.loadMap(scene, 'items', this.items)
    this.loadMap(scene, 'maps', this.maps)
    this.loadMap(scene, 'rarities', this.rarities)

    this.initialized = true
    console.log('✅ [MasterDataManagerImpl] Initialized master data in data_base layer.')
  }

  private loadMap<T extends { id: number }>(
    scene: Phaser.Scene,
    cacheKey: string,
    targetMap: Map<number, T>
  ): void {
    const list: T[] = scene.cache.json.get(cacheKey) || []
    targetMap.clear()
    for (const item of list) {
      targetMap.set(item.id, item)
    }
  }

  public getClass(id: number): ClassMasterData | undefined { return this.classes.get(id) }
  public getCharacter(id: number): CharacterMasterData | undefined { return this.characters.get(id) }
  public getSkill(id: number): SkillMasterData | undefined { return this.skills.get(id) }
  public getEnemy(id: number): EnemyMasterData | undefined { return this.enemies.get(id) }
  public getItem(id: number): ItemMasterData | undefined { return this.items.get(id) }
  public getMap(id: number): MapMasterData | undefined { return this.maps.get(id) }
  public getRarity(id: number): RarityMasterData | undefined { return this.rarities.get(id) }

  public getAllClasses(): ClassMasterData[] { return Array.from(this.classes.values()) }
  public getAllCharacters(): CharacterMasterData[] { return Array.from(this.characters.values()) }
  public getAllMaps(): MapMasterData[] { return Array.from(this.maps.values()) }
  public getAllRarities(): RarityMasterData[] { return Array.from(this.rarities.values()) }
  public getAllItems(): ItemMasterData[] { return Array.from(this.items.values()) }
}

export const MasterDataManager = new MasterDataManagerImpl()

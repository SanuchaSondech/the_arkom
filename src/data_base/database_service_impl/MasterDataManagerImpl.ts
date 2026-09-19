import type {
  IMasterDataManager,
  ClassMasterData,
  CharacterMasterData,
  SkillMasterData,
  SkillBranchMasterData,
  EnemyMasterData,
  ItemMasterData,
  MapMasterData,
  RarityMasterData,
  StatTypeMasterData,
  AiTypeMasterData,
  EnemyTypeMasterData,
  SkillTypeMasterData,
  ItemCategoryMasterData,
  SkillTypeMappingMasterData,
  DamageScaleMasterData,
  SkillEffectMasterData,
  SkillEffectScaleMasterData,
  BulletMasterData,
  ItemCategoryMappingMasterData,
  ItemEffectMasterData,
  WaveMasterData,
  WaveEnemyMasterData,
  DetailedSkillDTO,
  DetailedItemDTO,
  DetailedCharacterDTO,
  DetailedEnemyDTO,
  DetailedMapDTO,
  DetailedWaveDTO,
  ChestTypeMasterData,
  DetailedChestTypeDTO,
} from '../database_services/IMasterDataManager'

import { buildCharacterDetail, buildAllCharacterDetails } from './helpers/characterHelper'
import { buildSkillDetail, buildAllSkillLevelDetails } from './helpers/skillHelper'
import { buildItemDetail, buildAllItemDetails, buildChestTypeDetail, buildAllChestTypeDetails } from './helpers/itemHelper'
import { buildEnemyDetail, buildAllEnemyDetails } from './helpers/enemyHelper'
import { buildMapDetail, buildAllMapDetails } from './helpers/mapHelper'
import { buildWaveDetail, buildAllWaveDetails } from './helpers/waveHelper'

export class MasterDataManagerImpl implements IMasterDataManager {
  private classes = new Map<number, ClassMasterData>()
  private characters = new Map<number, CharacterMasterData>()
  private skills = new Map<number, SkillMasterData>()
  private enemies = new Map<number, EnemyMasterData>()
  private items = new Map<number, ItemMasterData>()
  private chestTypes = new Map<number, ChestTypeMasterData>()
  private maps = new Map<number, MapMasterData>()
  private rarities = new Map<number, RarityMasterData>()

  private statTypes = new Map<number, StatTypeMasterData>()
  private aiTypes = new Map<number, AiTypeMasterData>()
  private enemyTypes = new Map<number, EnemyTypeMasterData>()
  private skillTypes = new Map<number, SkillTypeMasterData>()
  private itemCategories = new Map<number, ItemCategoryMasterData>()
  private bullets = new Map<number, BulletMasterData>()
  private skillEffects = new Map<number, SkillEffectMasterData>()
  private waves = new Map<number, WaveMasterData>()

  private skillTypeMappings: SkillTypeMappingMasterData[] = []
  private skillBranches: SkillBranchMasterData[] = []
  private skillBranchesByParentId = new Map<number, SkillBranchMasterData[]>()
  private damageScales: DamageScaleMasterData[] = []
  private skillEffectScales: SkillEffectScaleMasterData[] = []
  private itemCategoryMappings: ItemCategoryMappingMasterData[] = []
  private itemEffects: ItemEffectMasterData[] = []
  private waveEnemies: WaveEnemyMasterData[] = []

  private initialized = false

  public init(scene: Phaser.Scene): void {
    if (this.initialized) return

    this.loadMap(scene, 'classes', this.classes)
    this.loadMap(scene, 'characters', this.characters)
    this.loadMap(scene, 'skills', this.skills)
    this.loadMap(scene, 'enemies', this.enemies)
    this.loadMap(scene, 'items', this.items)
    this.loadMap(scene, 'chest_types', this.chestTypes)
    this.loadMap(scene, 'maps', this.maps)
    this.loadMap(scene, 'rarities', this.rarities)

    this.loadMap(scene, 'stat_types', this.statTypes)
    this.loadMap(scene, 'ai_types', this.aiTypes)
    this.loadMap(scene, 'enemy_types', this.enemyTypes)
    this.loadMap(scene, 'skill_types', this.skillTypes)
    this.loadMap(scene, 'item_categories', this.itemCategories)
    this.loadMap(scene, 'bullets', this.bullets)
    this.loadMap(scene, 'skill_effects', this.skillEffects)
    this.loadMap(scene, 'waves', this.waves)

    this.skillTypeMappings = scene.cache.json.get('skill_type_mappings') || []
    this.skillBranches = scene.cache.json.get('skill_branches') || []
    this.skillBranchesByParentId.clear()
    for (const b of this.skillBranches) {
      const list = this.skillBranchesByParentId.get(b.parent_skill_id) || []
      list.push(b)
      this.skillBranchesByParentId.set(b.parent_skill_id, list)
    }

    this.damageScales = scene.cache.json.get('damage_scales') || []
    this.skillEffectScales = scene.cache.json.get('skill_effect_scales') || []
    this.itemCategoryMappings = scene.cache.json.get('item_category_mappings') || []
    this.itemEffects = scene.cache.json.get('item_effects') || []
    this.waveEnemies = scene.cache.json.get('wave_enemies') || []

    this.initialized = true
    console.log('✅ [MasterDataManagerImpl] Initialized all master data and mappings in data_base layer.')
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

  // ==========================================
  // ⭐ HIGH-LEVEL DETAILED DTO FUNCTIONS (ส่งต่อให้ Helpers)
  // ==========================================

  public getCharacterDetail(id: number): DetailedCharacterDTO | undefined { return buildCharacterDetail(id, this) }
  public getAllCharacterDetails(): DetailedCharacterDTO[] { return buildAllCharacterDetails(this) }

  public getSkillDetail(id: number, level: number): DetailedSkillDTO | undefined { return buildSkillDetail(id, level, this) }
  public getAllSkillLevelDetails(id: number): DetailedSkillDTO[] { return buildAllSkillLevelDetails(id, this) }

  public getItemDetail(id: number): DetailedItemDTO | undefined { return buildItemDetail(id, this) }
  public getAllItemDetails(): DetailedItemDTO[] { return buildAllItemDetails(this) }

  public getChestTypeDetail(id: number): DetailedChestTypeDTO | undefined { return buildChestTypeDetail(id, this) }
  public getAllChestTypeDetails(): DetailedChestTypeDTO[] { return buildAllChestTypeDetails(this) }

  public getEnemyDetail(id: number): DetailedEnemyDTO | undefined { return buildEnemyDetail(id, this) }
  public getAllEnemyDetails(): DetailedEnemyDTO[] { return buildAllEnemyDetails(this) }

  public getMapDetail(id: number): DetailedMapDTO | undefined { return buildMapDetail(id, this) }
  public getAllMapDetails(): DetailedMapDTO[] { return buildAllMapDetails(this) }

  public getWaveDetail(id: number): DetailedWaveDTO | undefined { return buildWaveDetail(id, this) }
  public getAllWaveDetails(): DetailedWaveDTO[] { return buildAllWaveDetails(this) }

  // ==========================================
  // 📊 LIST ALL ARRAY FUNCTIONS
  // ==========================================

  public getAllClasses(): ClassMasterData[] { return Array.from(this.classes.values()) }
  public getAllCharacters(): CharacterMasterData[] { return Array.from(this.characters.values()) }
  public getAllMaps(): MapMasterData[] { return Array.from(this.maps.values()) }
  public getAllRarities(): RarityMasterData[] { return Array.from(this.rarities.values()) }
  public getAllItems(): ItemMasterData[] { return Array.from(this.items.values()) }
  public getAllChestTypes(): ChestTypeMasterData[] { return Array.from(this.chestTypes.values()) }
  public getAllSkills(): SkillMasterData[] { return Array.from(this.skills.values()) }
  public getAllEnemies(): EnemyMasterData[] { return Array.from(this.enemies.values()) }
  public getAllWaves(): WaveMasterData[] { return Array.from(this.waves.values()) }

  // ==========================================
  // 🔗 MAPPING & JUNCTION FUNCTIONS
  // ==========================================

  public getSkillTypeMappingsBySkillId(skillId: number): SkillTypeMappingMasterData[] {
    return this.skillTypeMappings.filter((m) => m.skill_id === skillId)
  }

  public getSkillBranchesBySkillId(skillId: number): SkillBranchMasterData[] {
    return this.skillBranchesByParentId.get(skillId) ?? []
  }

  public getDamageScalesBySkillId(skillId: number, level?: number): DamageScaleMasterData[] {
    return this.damageScales.filter((s) => s.skill_id === skillId && (level === undefined || s.skill_level === level))
  }

  public getSkillEffectScalesByEffectId(effectId: number, level?: number): SkillEffectScaleMasterData[] {
    return this.skillEffectScales.filter((s) => s.skill_effect_id === effectId && (level === undefined || s.skill_level === level))
  }

  public getItemCategoryMappingsByItemId(itemId: number): ItemCategoryMappingMasterData[] {
    return this.itemCategoryMappings.filter((m) => m.item_id === itemId)
  }

  public getItemEffectsByItemId(itemId: number): ItemEffectMasterData[] {
    return this.itemEffects.filter((e) => e.item_id === itemId)
  }

  public getWaveEnemiesByWaveId(waveId: number): WaveEnemyMasterData[] {
    return this.waveEnemies.filter((we) => we.wave_id === waveId)
  }

  // ==========================================
  // 🔍 LOW-LEVEL PRIMITIVE GETTERS
  // ==========================================

  public getClass(id: number): ClassMasterData | undefined { return this.classes.get(id) }
  public getCharacter(id: number): CharacterMasterData | undefined { return this.characters.get(id) }
  public getSkill(id: number): SkillMasterData | undefined { return this.skills.get(id) }
  public getEnemy(id: number): EnemyMasterData | undefined { return this.enemies.get(id) }
  public getItem(id: number): ItemMasterData | undefined { return this.items.get(id) }
  public getChestType(id: number): ChestTypeMasterData | undefined { return this.chestTypes.get(id) }
  public getMap(id: number): MapMasterData | undefined { return this.maps.get(id) }
  public getRarity(id: number): RarityMasterData | undefined { return this.rarities.get(id) }

  public getStatType(id: number): StatTypeMasterData | undefined { return this.statTypes.get(id) }
  public getAiType(id: number): AiTypeMasterData | undefined { return this.aiTypes.get(id) }
  public getEnemyType(id: number): EnemyTypeMasterData | undefined { return this.enemyTypes.get(id) }
  public getSkillType(id: number): SkillTypeMasterData | undefined { return this.skillTypes.get(id) }
  public getItemCategory(id: number): ItemCategoryMasterData | undefined { return this.itemCategories.get(id) }
  public getBullet(id: number): BulletMasterData | undefined { return this.bullets.get(id) }
  public getSkillEffect(id: number): SkillEffectMasterData | undefined { return this.skillEffects.get(id) }
  public getWave(id: number): WaveMasterData | undefined { return this.waves.get(id) }
}

export const MasterDataManager = new MasterDataManagerImpl()

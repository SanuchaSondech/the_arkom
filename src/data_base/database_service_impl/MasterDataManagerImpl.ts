import type { IMasterDataManager } from '../database_services/IMasterDataManager'
import type {
  ClassMasterData, CharacterMasterData, SkillMasterData, SkillBranchMasterData,
  EnemyMasterData, ItemMasterData, MapMasterData, RarityMasterData,
  StatTypeMasterData, AiTypeMasterData, EnemyTypeMasterData, SkillTypeMasterData,
  ItemCategoryMasterData, SkillTypeMappingMasterData, DamageScaleMasterData,
  SkillEffectMasterData, SkillEffectScaleMasterData, BulletMasterData,
  ItemCategoryMappingMasterData, ItemEffectMasterData, WaveMasterData,
  WaveEnemyMasterData, ChestTypeMasterData,
  DetailedSkillDTO, DetailedItemDTO, DetailedCharacterDTO, DetailedEnemyDTO,
  DetailedMapDTO, DetailedWaveDTO, DetailedChestTypeDTO,
} from '../../types'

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
  private skillTypesByName = new Map<string, SkillTypeMasterData>()
  private itemCategories = new Map<number, ItemCategoryMasterData>()
  private itemCategoriesByName = new Map<string, ItemCategoryMasterData>()
  private bullets = new Map<number, BulletMasterData>()
  private skillEffects = new Map<number, SkillEffectMasterData>()
  private waves = new Map<number, WaveMasterData>()

  private skillTypeMappings: SkillTypeMappingMasterData[] = []
  private skillTypeMappingsBySkillId = new Map<number, SkillTypeMappingMasterData[]>()

  private skillBranches: SkillBranchMasterData[] = []
  private skillBranchesByParentId = new Map<number, SkillBranchMasterData[]>()

  private damageScales: DamageScaleMasterData[] = []
  private damageScalesBySkillId = new Map<number, DamageScaleMasterData[]>()
  private damageScalesBySkillIdAndLevel = new Map<string, DamageScaleMasterData[]>()

  private skillEffectScales: SkillEffectScaleMasterData[] = []
  private skillEffectScalesByEffectId = new Map<number, SkillEffectScaleMasterData[]>()
  private skillEffectScalesByEffectIdAndLevel = new Map<string, SkillEffectScaleMasterData[]>()

  private itemCategoryMappings: ItemCategoryMappingMasterData[] = []
  private itemCategoryMappingsByItemId = new Map<number, ItemCategoryMappingMasterData[]>()

  private itemEffects: ItemEffectMasterData[] = []
  private itemEffectsByItemId = new Map<number, ItemEffectMasterData[]>()

  private waveEnemies: WaveEnemyMasterData[] = []
  private waveEnemiesByWaveId = new Map<number, WaveEnemyMasterData[]>()

  // High-level DTO Caches (0 CPU, 0 allocation per frame/hit)
  private characterDetailCache = new Map<number, DetailedCharacterDTO>()
  private allCharacterDetailsCache: DetailedCharacterDTO[] | null = null

  private skillDetailCache = new Map<string, DetailedSkillDTO>()
  private allSkillLevelDetailsCache = new Map<number, DetailedSkillDTO[]>()

  private itemDetailCache = new Map<number, DetailedItemDTO>()
  private allItemDetailsCache: DetailedItemDTO[] | null = null

  private chestTypeDetailCache = new Map<number, DetailedChestTypeDTO>()
  private allChestTypeDetailsCache: DetailedChestTypeDTO[] | null = null

  private enemyDetailCache = new Map<number, DetailedEnemyDTO>()
  private allEnemyDetailsCache: DetailedEnemyDTO[] | null = null

  private mapDetailCache = new Map<number, DetailedMapDTO>()
  private allMapDetailsCache: DetailedMapDTO[] | null = null

  private waveDetailCache = new Map<number, DetailedWaveDTO>()
  private allWaveDetailsCache: DetailedWaveDTO[] | null = null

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
    this.skillTypesByName.clear()
    for (const st of this.skillTypes.values()) {
      this.skillTypesByName.set(st.name, st)
    }
    this.loadMap(scene, 'item_categories', this.itemCategories)
    this.itemCategoriesByName.clear()
    for (const ic of this.itemCategories.values()) {
      this.itemCategoriesByName.set(ic.name, ic)
    }
    this.loadMap(scene, 'bullets', this.bullets)
    this.loadMap(scene, 'skill_effects', this.skillEffects)
    this.loadMap(scene, 'waves', this.waves)

    // Build Junction & Mapping Tables with O(1) Index Maps
    this.skillTypeMappings = scene.cache.json.get('skill_type_mappings') || []
    this.skillTypeMappingsBySkillId.clear()
    for (const m of this.skillTypeMappings) {
      const list = this.skillTypeMappingsBySkillId.get(m.skill_id) || []
      list.push(m)
      this.skillTypeMappingsBySkillId.set(m.skill_id, list)
    }

    this.skillBranches = scene.cache.json.get('skill_branches') || []
    this.skillBranchesByParentId.clear()
    for (const b of this.skillBranches) {
      const list = this.skillBranchesByParentId.get(b.parent_skill_id) || []
      list.push(b)
      this.skillBranchesByParentId.set(b.parent_skill_id, list)
    }

    this.damageScales = scene.cache.json.get('damage_scales') || []
    this.damageScalesBySkillId.clear()
    this.damageScalesBySkillIdAndLevel.clear()
    for (const s of this.damageScales) {
      const bySkill = this.damageScalesBySkillId.get(s.skill_id) || []
      bySkill.push(s)
      this.damageScalesBySkillId.set(s.skill_id, bySkill)

      const key = `${s.skill_id}_${s.skill_level}`
      const bySkillLevel = this.damageScalesBySkillIdAndLevel.get(key) || []
      bySkillLevel.push(s)
      this.damageScalesBySkillIdAndLevel.set(key, bySkillLevel)
    }

    this.skillEffectScales = scene.cache.json.get('skill_effect_scales') || []
    this.skillEffectScalesByEffectId.clear()
    this.skillEffectScalesByEffectIdAndLevel.clear()
    for (const s of this.skillEffectScales) {
      const byEffect = this.skillEffectScalesByEffectId.get(s.skill_effect_id) || []
      byEffect.push(s)
      this.skillEffectScalesByEffectId.set(s.skill_effect_id, byEffect)

      const key = `${s.skill_effect_id}_${s.skill_level}`
      const byEffectLevel = this.skillEffectScalesByEffectIdAndLevel.get(key) || []
      byEffectLevel.push(s)
      this.skillEffectScalesByEffectIdAndLevel.set(key, byEffectLevel)
    }

    this.itemCategoryMappings = scene.cache.json.get('item_category_mappings') || []
    this.itemCategoryMappingsByItemId.clear()
    for (const m of this.itemCategoryMappings) {
      const list = this.itemCategoryMappingsByItemId.get(m.item_id) || []
      list.push(m)
      this.itemCategoryMappingsByItemId.set(m.item_id, list)
    }

    this.itemEffects = scene.cache.json.get('item_effects') || []
    this.itemEffectsByItemId.clear()
    for (const e of this.itemEffects) {
      const list = this.itemEffectsByItemId.get(e.item_id) || []
      list.push(e)
      this.itemEffectsByItemId.set(e.item_id, list)
    }

    this.waveEnemies = scene.cache.json.get('wave_enemies') || []
    this.waveEnemiesByWaveId.clear()
    for (const we of this.waveEnemies) {
      const list = this.waveEnemiesByWaveId.get(we.wave_id) || []
      list.push(we)
      this.waveEnemiesByWaveId.set(we.wave_id, list)
    }

    // Invalidate and reset high-level DTO caches
    this.clearDToCaches()

    this.initialized = true
    console.log('✅ [MasterDataManagerImpl] Initialized all master data, mapping indexes, and caches in data_base layer.')
  }

  private clearDToCaches(): void {
    this.characterDetailCache.clear()
    this.allCharacterDetailsCache = null

    this.skillDetailCache.clear()
    this.allSkillLevelDetailsCache.clear()

    this.itemDetailCache.clear()
    this.allItemDetailsCache = null

    this.chestTypeDetailCache.clear()
    this.allChestTypeDetailsCache = null

    this.enemyDetailCache.clear()
    this.allEnemyDetailsCache = null

    this.mapDetailCache.clear()
    this.allMapDetailsCache = null

    this.waveDetailCache.clear()
    this.allWaveDetailsCache = null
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
  // ⭐ HIGH-LEVEL DETAILED DTO FUNCTIONS (Cached)
  // ==========================================

  public getCharacterDetail(id: number): DetailedCharacterDTO | undefined {
    let detail = this.characterDetailCache.get(id)
    if (!detail) {
      detail = buildCharacterDetail(id, this)
      if (detail) this.characterDetailCache.set(id, detail)
    }
    return detail
  }

  public getAllCharacterDetails(): DetailedCharacterDTO[] {
    if (!this.allCharacterDetailsCache) {
      this.allCharacterDetailsCache = buildAllCharacterDetails(this)
      for (const d of this.allCharacterDetailsCache) {
        this.characterDetailCache.set(d.id, d)
      }
    }
    return this.allCharacterDetailsCache
  }

  public getSkillDetail(id: number, level: number): DetailedSkillDTO | undefined {
    const key = `${id}_${level}`
    let detail = this.skillDetailCache.get(key)
    if (!detail) {
      detail = buildSkillDetail(id, level, this)
      if (detail) this.skillDetailCache.set(key, detail)
    }
    return detail
  }

  public getAllSkillLevelDetails(id: number): DetailedSkillDTO[] {
    let list = this.allSkillLevelDetailsCache.get(id)
    if (!list) {
      list = buildAllSkillLevelDetails(id, this)
      this.allSkillLevelDetailsCache.set(id, list)
      for (const d of list) {
        this.skillDetailCache.set(`${d.id}_${d.level}`, d)
      }
    }
    return list
  }

  public getItemDetail(id: number): DetailedItemDTO | undefined {
    let detail = this.itemDetailCache.get(id)
    if (!detail) {
      detail = buildItemDetail(id, this)
      if (detail) this.itemDetailCache.set(id, detail)
    }
    return detail
  }

  public getAllItemDetails(): DetailedItemDTO[] {
    if (!this.allItemDetailsCache) {
      this.allItemDetailsCache = buildAllItemDetails(this)
      for (const d of this.allItemDetailsCache) {
        this.itemDetailCache.set(d.id, d)
      }
    }
    return this.allItemDetailsCache
  }

  public getChestTypeDetail(id: number): DetailedChestTypeDTO | undefined {
    let detail = this.chestTypeDetailCache.get(id)
    if (!detail) {
      detail = buildChestTypeDetail(id, this)
      if (detail) this.chestTypeDetailCache.set(id, detail)
    }
    return detail
  }

  public getAllChestTypeDetails(): DetailedChestTypeDTO[] {
    if (!this.allChestTypeDetailsCache) {
      this.allChestTypeDetailsCache = buildAllChestTypeDetails(this)
      for (const d of this.allChestTypeDetailsCache) {
        this.chestTypeDetailCache.set(d.id, d)
      }
    }
    return this.allChestTypeDetailsCache
  }

  public getEnemyDetail(id: number): DetailedEnemyDTO | undefined {
    let detail = this.enemyDetailCache.get(id)
    if (!detail) {
      detail = buildEnemyDetail(id, this)
      if (detail) this.enemyDetailCache.set(id, detail)
    }
    return detail
  }

  public getAllEnemyDetails(): DetailedEnemyDTO[] {
    if (!this.allEnemyDetailsCache) {
      this.allEnemyDetailsCache = buildAllEnemyDetails(this)
      for (const d of this.allEnemyDetailsCache) {
        this.enemyDetailCache.set(d.id, d)
      }
    }
    return this.allEnemyDetailsCache
  }

  public getMapDetail(id: number): DetailedMapDTO | undefined {
    let detail = this.mapDetailCache.get(id)
    if (!detail) {
      detail = buildMapDetail(id, this)
      if (detail) this.mapDetailCache.set(id, detail)
    }
    return detail
  }

  public getAllMapDetails(): DetailedMapDTO[] {
    if (!this.allMapDetailsCache) {
      this.allMapDetailsCache = buildAllMapDetails(this)
      for (const d of this.allMapDetailsCache) {
        this.mapDetailCache.set(d.id, d)
      }
    }
    return this.allMapDetailsCache
  }

  public getWaveDetail(id: number): DetailedWaveDTO | undefined {
    let detail = this.waveDetailCache.get(id)
    if (!detail) {
      detail = buildWaveDetail(id, this)
      if (detail) this.waveDetailCache.set(id, detail)
    }
    return detail
  }

  public getAllWaveDetails(): DetailedWaveDTO[] {
    if (!this.allWaveDetailsCache) {
      const details = buildAllWaveDetails(this)
      // Sort by time_start at cache build time so all callers receive pre-sorted data
      details.sort((a, b) => a.time_start - b.time_start)
      this.allWaveDetailsCache = details
      for (const d of this.allWaveDetailsCache) {
        this.waveDetailCache.set(d.id, d)
      }
    }
    return this.allWaveDetailsCache
  }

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
  // 🔗 MAPPING & JUNCTION FUNCTIONS (O(1) Hash Lookup)
  // ==========================================

  public getSkillTypeMappingsBySkillId(skillId: number): SkillTypeMappingMasterData[] {
    const skill = this.skills.get(skillId)
    if (skill && skill.skill_types) {
      return skill.skill_types
        .map((typeName) => this.skillTypesByName.get(typeName))
        .filter((st): st is SkillTypeMasterData => st !== undefined)
        .map((st, idx) => ({
          id: idx + 1,
          skill_id: skillId,
          skill_type_id: st.id,
        }))
    }
    return this.skillTypeMappingsBySkillId.get(skillId) ?? []
  }

  public getSkillTypeByName(name: string): SkillTypeMasterData | undefined {
    return this.skillTypesByName.get(name)
  }

  public getSkillBranchesBySkillId(skillId: number): SkillBranchMasterData[] {
    return this.skillBranchesByParentId.get(skillId) ?? []
  }

  public getDamageScalesBySkillId(skillId: number, level?: number): DamageScaleMasterData[] {
    if (level !== undefined) {
      return this.damageScalesBySkillIdAndLevel.get(`${skillId}_${level}`) ?? []
    }
    return this.damageScalesBySkillId.get(skillId) ?? []
  }

  public getSkillEffectScalesByEffectId(effectId: number, level?: number): SkillEffectScaleMasterData[] {
    if (level !== undefined) {
      return this.skillEffectScalesByEffectIdAndLevel.get(`${effectId}_${level}`) ?? []
    }
    return this.skillEffectScalesByEffectId.get(effectId) ?? []
  }

  public getItemCategoryMappingsByItemId(itemId: number): ItemCategoryMappingMasterData[] {
    const item = this.items.get(itemId)
    if (item && item.item_categories && item.item_categories.length > 0) {
      return item.item_categories.map((name) => {
        const catData = this.getItemCategoryByName(name)
        return {
          id: 0,
          item_id: itemId,
          category_id: catData ? catData.id : 0,
        }
      })
    }
    return this.itemCategoryMappingsByItemId.get(itemId) ?? []
  }

  public getItemEffectsByItemId(itemId: number): ItemEffectMasterData[] {
    return this.itemEffectsByItemId.get(itemId) ?? []
  }

  public getWaveEnemiesByWaveId(waveId: number): WaveEnemyMasterData[] {
    return this.waveEnemiesByWaveId.get(waveId) ?? []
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
  public getItemCategoryByName(name: string): ItemCategoryMasterData | undefined { return this.itemCategoriesByName.get(name) }
  public getBullet(id: number): BulletMasterData | undefined { return this.bullets.get(id) }
  public getSkillEffect(id: number): SkillEffectMasterData | undefined { return this.skillEffects.get(id) }
  public getWave(id: number): WaveMasterData | undefined { return this.waves.get(id) }
}

export const MasterDataManager = new MasterDataManagerImpl()

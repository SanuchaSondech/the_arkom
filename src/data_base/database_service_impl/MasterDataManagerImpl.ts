import type {
  IMasterDataManager,
  ICharacterRepository,
  ISkillRepository,
  IItemRepository,
  IChestRepository,
  IEnemyRepository,
  IWaveRepository,
  IMapRepository,
  ILookupRepository,
  IAnimationRepository,
} from '../database_services/IMasterDataManager'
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
import { buildWaveDetail, buildAllWaveDetails, buildWaveDetailsByMapId } from './helpers/waveHelper'
import {
  getCharacterSpriteConfig,
  getEnemySpriteConfig,
  getChestSpriteConfig,
  getBulletSpriteConfig,
} from './helpers/animationHelper'

export class MasterDataManagerImpl implements IMasterDataManager {
  // ==========================================
  // 📦 INTERNAL STORAGE (RAM Maps)
  // ==========================================
  private classMap = new Map<number, ClassMasterData>()
  private characterMap = new Map<number, CharacterMasterData>()
  private skillMap = new Map<number, SkillMasterData>()
  private enemyMap = new Map<number, EnemyMasterData>()
  private itemMap = new Map<number, ItemMasterData>()
  private chestTypeMap = new Map<number, ChestTypeMasterData>()
  private mapMap = new Map<number, MapMasterData>()
  private rarityMap = new Map<number, RarityMasterData>()

  private statTypeMap = new Map<number, StatTypeMasterData>()
  private aiTypeMap = new Map<number, AiTypeMasterData>()
  private enemyTypeMap = new Map<number, EnemyTypeMasterData>()
  private skillTypeMap = new Map<number, SkillTypeMasterData>()
  private skillTypesByName = new Map<string, SkillTypeMasterData>()
  private itemCategoryMap = new Map<number, ItemCategoryMasterData>()
  private itemCategoriesByName = new Map<string, ItemCategoryMasterData>()
  private bulletMap = new Map<number, BulletMasterData>()
  private skillEffectMap = new Map<number, SkillEffectMasterData>()
  private waveMap = new Map<number, WaveMasterData>()

  // Junction & Mapping Lookups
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
  private wavesByMapIdCache = new Map<number, DetailedWaveDTO[]>()

  private initialized = false

  // ==========================================
  // 🚀 INITIALIZATION
  // ==========================================
  public init(scene: Phaser.Scene): void {
    if (this.initialized) return

    this.loadMap(scene, 'classes', this.classMap)
    this.loadMap(scene, 'characters', this.characterMap)
    this.loadMap(scene, 'skills', this.skillMap)
    this.loadMap(scene, 'enemies', this.enemyMap)
    this.loadMap(scene, 'items', this.itemMap)
    this.loadMap(scene, 'chest_types', this.chestTypeMap)
    this.loadMap(scene, 'maps', this.mapMap)
    this.loadMap(scene, 'rarities', this.rarityMap)

    this.loadMap(scene, 'stat_types', this.statTypeMap)
    this.loadMap(scene, 'ai_types', this.aiTypeMap)
    this.loadMap(scene, 'enemy_types', this.enemyTypeMap)
    this.loadMap(scene, 'skill_types', this.skillTypeMap)
    this.skillTypesByName.clear()
    for (const st of this.skillTypeMap.values()) {
      this.skillTypesByName.set(st.name, st)
    }
    this.loadMap(scene, 'item_categories', this.itemCategoryMap)
    this.itemCategoriesByName.clear()
    for (const ic of this.itemCategoryMap.values()) {
      this.itemCategoriesByName.set(ic.name, ic)
    }
    this.loadMap(scene, 'bullets', this.bulletMap)
    this.loadMap(scene, 'skill_effects', this.skillEffectMap)
    this.loadMap(scene, 'waves', this.waveMap)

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

    // Invalidate DTO Caches
    this.clearDToCaches()
    this.initialized = true
    console.log('✅ [MasterDataManagerImpl] Initialized master data repositories, mapping indexes, and caches.')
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
  // 🏛️ DOMAIN REPOSITORIES
  // ==========================================

  public readonly characters: ICharacterRepository = {
    get: (id: number) => {
      let detail = this.characterDetailCache.get(id)
      if (!detail) {
        detail = buildCharacterDetail(id, this)
        if (detail) this.characterDetailCache.set(id, detail)
      }
      return detail
    },
    getAll: () => {
      if (!this.allCharacterDetailsCache) {
        this.allCharacterDetailsCache = buildAllCharacterDetails(this)
        for (const d of this.allCharacterDetailsCache) {
          this.characterDetailCache.set(d.id, d)
        }
      }
      return this.allCharacterDetailsCache
    },
    getRaw: (id: number) => this.characterMap.get(id),
    getAllRaw: () => Array.from(this.characterMap.values()),
    getClass: (id: number) => this.classMap.get(id),
    getAllClasses: () => Array.from(this.classMap.values()),
  }

  public readonly skills: ISkillRepository = {
    get: (id: number, level: number) => {
      const key = `${id}_${level}`
      let detail = this.skillDetailCache.get(key)
      if (!detail) {
        detail = buildSkillDetail(id, level, this)
        if (detail) this.skillDetailCache.set(key, detail)
      }
      return detail
    },
    getAllLevels: (id: number) => {
      let list = this.allSkillLevelDetailsCache.get(id)
      if (!list) {
        list = buildAllSkillLevelDetails(id, this)
        this.allSkillLevelDetailsCache.set(id, list)
        for (const d of list) {
          this.skillDetailCache.set(`${d.id}_${d.level}`, d)
        }
      }
      return list
    },
    getAll: () => {
      // Returns all skills at level 1
      return Array.from(this.skillMap.keys())
        .map((id) => this.skills.get(id, 1))
        .filter((d): d is DetailedSkillDTO => d !== undefined)
    },
    getRaw: (id: number) => this.skillMap.get(id),
    getAllRaw: () => Array.from(this.skillMap.values()),
    getBranches: (id: number) => this.skillBranchesByParentId.get(id) ?? [],
    getDamageScales: (skillId: number, level?: number) => {
      if (level !== undefined) {
        return this.damageScalesBySkillIdAndLevel.get(`${skillId}_${level}`) ?? []
      }
      return this.damageScalesBySkillId.get(skillId) ?? []
    },
    getEffectScales: (effectId: number, level?: number) => {
      if (level !== undefined) {
        return this.skillEffectScalesByEffectIdAndLevel.get(`${effectId}_${level}`) ?? []
      }
      return this.skillEffectScalesByEffectId.get(effectId) ?? []
    },
    getTypeMappings: (skillId: number) => {
      const skill = this.skillMap.get(skillId)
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
    },
    getBullet: (id: number) => this.bulletMap.get(id),
    getEffect: (id: number) => this.skillEffectMap.get(id),
  }

  public readonly items: IItemRepository = {
    get: (id: number) => {
      let detail = this.itemDetailCache.get(id)
      if (!detail) {
        detail = buildItemDetail(id, this)
        if (detail) this.itemDetailCache.set(id, detail)
      }
      return detail
    },
    getAll: () => {
      if (!this.allItemDetailsCache) {
        this.allItemDetailsCache = buildAllItemDetails(this)
        for (const d of this.allItemDetailsCache) {
          this.itemDetailCache.set(d.id, d)
        }
      }
      return this.allItemDetailsCache
    },
    getRaw: (id: number) => this.itemMap.get(id),
    getAllRaw: () => Array.from(this.itemMap.values()),
    getCategoryMappings: (itemId: number) => {
      const item = this.itemMap.get(itemId)
      if (item && item.item_categories && item.item_categories.length > 0) {
        return item.item_categories.map((name) => {
          const catData = this.lookups.itemCategoryByName(name)
          return {
            id: 0,
            item_id: itemId,
            category_id: catData ? catData.id : 0,
          }
        })
      }
      return this.itemCategoryMappingsByItemId.get(itemId) ?? []
    },
    getEffects: (itemId: number) => this.itemEffectsByItemId.get(itemId) ?? [],
  }

  public readonly chests: IChestRepository = {
    get: (id: number) => {
      let detail = this.chestTypeDetailCache.get(id)
      if (!detail) {
        detail = buildChestTypeDetail(id, this)
        if (detail) this.chestTypeDetailCache.set(id, detail)
      }
      return detail
    },
    getAll: () => {
      if (!this.allChestTypeDetailsCache) {
        this.allChestTypeDetailsCache = buildAllChestTypeDetails(this)
        for (const d of this.allChestTypeDetailsCache) {
          this.chestTypeDetailCache.set(d.id, d)
        }
      }
      return this.allChestTypeDetailsCache
    },
    getRaw: (id: number) => this.chestTypeMap.get(id),
    getAllRaw: () => Array.from(this.chestTypeMap.values()),
  }

  public readonly enemies: IEnemyRepository = {
    get: (id: number) => {
      let detail = this.enemyDetailCache.get(id)
      if (!detail) {
        detail = buildEnemyDetail(id, this)
        if (detail) this.enemyDetailCache.set(id, detail)
      }
      return detail
    },
    getAll: () => {
      if (!this.allEnemyDetailsCache) {
        this.allEnemyDetailsCache = buildAllEnemyDetails(this)
        for (const d of this.allEnemyDetailsCache) {
          this.enemyDetailCache.set(d.id, d)
        }
      }
      return this.allEnemyDetailsCache
    },
    getRaw: (id: number) => this.enemyMap.get(id),
    getAllRaw: () => Array.from(this.enemyMap.values()),
  }

  public readonly waves: IWaveRepository = {
    get: (id: number) => {
      let detail = this.waveDetailCache.get(id)
      if (!detail) {
        detail = buildWaveDetail(id, this)
        if (detail) this.waveDetailCache.set(id, detail)
      }
      return detail
    },
    getAll: () => {
      if (!this.allWaveDetailsCache) {
        this.allWaveDetailsCache = buildAllWaveDetails(this)
        for (const d of this.allWaveDetailsCache) {
          this.waveDetailCache.set(d.id, d)
        }
      }
      return this.allWaveDetailsCache
    },
    getRaw: (id: number) => this.waveMap.get(id),
    getAllRaw: () => Array.from(this.waveMap.values()),
    getEnemies: (waveId: number) => this.waveEnemiesByWaveId.get(waveId) ?? [],
    getByMapId: (mapId: number) => {
      let cached = this.wavesByMapIdCache.get(mapId)
      if (!cached) {
        cached = buildWaveDetailsByMapId(mapId, this)
        this.wavesByMapIdCache.set(mapId, cached)
      }
      return cached
    },
  }

  public readonly maps: IMapRepository = {
    get: (id: number) => {
      let detail = this.mapDetailCache.get(id)
      if (!detail) {
        detail = buildMapDetail(id, this)
        if (detail) this.mapDetailCache.set(id, detail)
      }
      return detail
    },
    getAll: () => {
      if (!this.allMapDetailsCache) {
        this.allMapDetailsCache = buildAllMapDetails(this)
        for (const d of this.allMapDetailsCache) {
          this.mapDetailCache.set(d.id, d)
        }
      }
      return this.allMapDetailsCache
    },
    getRaw: (id: number) => this.mapMap.get(id),
    getAllRaw: () => Array.from(this.mapMap.values()),
  }

  public readonly lookups: ILookupRepository = {
    rarity: (id: number) => this.rarityMap.get(id),
    allRarities: () => Array.from(this.rarityMap.values()),
    statType: (id: number) => this.statTypeMap.get(id),
    allStatTypes: () => Array.from(this.statTypeMap.values()),
    aiType: (id: number) => this.aiTypeMap.get(id),
    allAiTypes: () => Array.from(this.aiTypeMap.values()),
    enemyType: (id: number) => this.enemyTypeMap.get(id),
    allEnemyTypes: () => Array.from(this.enemyTypeMap.values()),
    skillType: (id: number) => this.skillTypeMap.get(id),
    skillTypeByName: (name: string) => this.skillTypesByName.get(name),
    allSkillTypes: () => Array.from(this.skillTypeMap.values()),
    itemCategory: (id: number) => this.itemCategoryMap.get(id),
    itemCategoryByName: (name: string) => this.itemCategoriesByName.get(name),
    allItemCategories: () => Array.from(this.itemCategoryMap.values()),
  }

  public readonly animations: IAnimationRepository = {
    getCharacterSpriteConfig: (character?: CharacterMasterData) => getCharacterSpriteConfig(character),
    getEnemySpriteConfig: (enemy: EnemyMasterData, enemyTypeName?: string) => getEnemySpriteConfig(enemy, enemyTypeName),
    getChestSpriteConfig: (chest?: ChestTypeMasterData) => getChestSpriteConfig(chest),
    getBulletSpriteConfig: (bulletAssetKey: string, isAnimated?: boolean) => getBulletSpriteConfig(bulletAssetKey, isAnimated),
  }

  // ==========================================
  // 🔄 Internal Fallback Aliases (for untouched code during refactoring)
  // ==========================================
  public getCharacterDetail(id: number) { return this.characters.get(id) }
  public getAllCharacterDetails() { return this.characters.getAll() }
  public getSkillDetail(id: number, level: number) { return this.skills.get(id, level) }
  public getAllSkillLevelDetails(id: number) { return this.skills.getAllLevels(id) }
  public getItemDetail(id: number) { return this.items.get(id) }
  public getAllItemDetails() { return this.items.getAll() }
  public getChestTypeDetail(id: number) { return this.chests.get(id) }
  public getAllChestTypeDetails() { return this.chests.getAll() }
  public getEnemyDetail(id: number) { return this.enemies.get(id) }
  public getAllEnemyDetails() { return this.enemies.getAll() }
  public getMapDetail(id: number) { return this.maps.get(id) }
  public getAllMapDetails() { return this.maps.getAll() }
  public getWaveDetail(id: number) { return this.waves.get(id) }
  public getAllWaveDetails() { return this.waves.getAll() }

  public getAllClasses() { return this.characters.getAllClasses() }
  public getAllCharacters() { return this.characters.getAllRaw() }
  public getAllMaps() { return this.maps.getAllRaw() }
  public getAllRarities() { return this.lookups.allRarities() }
  public getAllItems() { return this.items.getAllRaw() }
  public getAllChestTypes() { return this.chests.getAllRaw() }
  public getAllSkills() { return this.skills.getAllRaw() }
  public getAllEnemies() { return this.enemies.getAllRaw() }
  public getAllWaves() { return this.waves.getAllRaw() }

  public getClass(id: number) { return this.characters.getClass(id) }
  public getCharacter(id: number) { return this.characters.getRaw(id) }
  public getSkill(id: number) { return this.skills.getRaw(id) }
  public getEnemy(id: number) { return this.enemies.getRaw(id) }
  public getItem(id: number) { return this.items.getRaw(id) }
  public getChestType(id: number) { return this.chests.getRaw(id) }
  public getMap(id: number) { return this.maps.getRaw(id) }
  public getRarity(id: number) { return this.lookups.rarity(id) }
  public getStatType(id: number) { return this.lookups.statType(id) }
  public getAiType(id: number) { return this.lookups.aiType(id) }
  public getEnemyType(id: number) { return this.lookups.enemyType(id) }
  public getSkillType(id: number) { return this.lookups.skillType(id) }
  public getSkillTypeByName(name: string) { return this.lookups.skillTypeByName(name) }
  public getItemCategory(id: number) { return this.lookups.itemCategory(id) }
  public getItemCategoryByName(name: string) { return this.lookups.itemCategoryByName(name) }
  public getBullet(id: number) { return this.skills.getBullet(id) }
  public getSkillEffect(id: number) { return this.skills.getEffect(id) }
  public getWave(id: number) { return this.waves.getRaw(id) }
  public getSkillTypeMappingsBySkillId(id: number) { return this.skills.getTypeMappings(id) }
  public getSkillBranchesBySkillId(id: number) { return this.skills.getBranches(id) }
  public getDamageScalesBySkillId(id: number, level?: number) { return this.skills.getDamageScales(id, level) }
  public getSkillEffectScalesByEffectId(id: number, level?: number) { return this.skills.getEffectScales(id, level) }
  public getItemCategoryMappingsByItemId(id: number) { return this.items.getCategoryMappings(id) }
  public getItemEffectsByItemId(id: number) { return this.items.getEffects(id) }
  public getWaveEnemiesByWaveId(id: number) { return this.waves.getEnemies(id) }
}

export const MasterDataManager = new MasterDataManagerImpl()

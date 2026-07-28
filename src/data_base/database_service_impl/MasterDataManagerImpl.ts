import type {
  IMasterDataManager,
  ClassMasterData,
  CharacterMasterData,
  SkillMasterData,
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
  WaveEnemyDetail,
  DamageScaleDetail,
  SkillEffectScaleDetail,
  ItemEffectDetail,
} from '../database_services/IMasterDataManager'

export class MasterDataManagerImpl implements IMasterDataManager {
  private classes = new Map<number, ClassMasterData>()
  private characters = new Map<number, CharacterMasterData>()
  private skills = new Map<number, SkillMasterData>()
  private enemies = new Map<number, EnemyMasterData>()
  private items = new Map<number, ItemMasterData>()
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
  // ⭐ HIGH-LEVEL DETAILED DTO FUNCTIONS (ใช้ง่าย อยู่บนสุด)
  // ==========================================

  public getCharacterDetail(characterId: number): DetailedCharacterDTO | undefined {
    const character = this.getCharacter(characterId)
    if (!character) return undefined

    const classData = this.getClass(character.class_id)
    return {
      ...character,
      classData,
    }
  }

  public getAllCharacterDetails(): DetailedCharacterDTO[] {
    const characters = this.getAllCharacters()
    return characters
      .map((c) => this.getCharacterDetail(c.id))
      .filter((d): d is DetailedCharacterDTO => d !== undefined)
  }

  public getSkillDetail(skillId: number, level: number): DetailedSkillDTO | undefined {
    const skill = this.getSkill(skillId)
    if (!skill) return undefined

    const bullet = this.getBullet(skill.bullet_id)
    const typeMappings = this.getSkillTypeMappingsBySkillId(skillId)
    const types = typeMappings
      .map((m) => this.getSkillType(m.skill_type_id))
      .filter((t): t is NonNullable<typeof t> => t !== undefined)

    const rawDamageScales = this.getDamageScalesBySkillId(skillId, level)
    const damageScales: DamageScaleDetail[] = rawDamageScales.map((s) => {
      const statType = this.getStatType(s.stat_type_id)
      return {
        ...s,
        statName: statType ? statType.name : 'unknown',
      }
    })

    const effect = skill.skill_effect_id ? this.getSkillEffect(skill.skill_effect_id) : undefined
    const rawEffectScales = effect ? this.getSkillEffectScalesByEffectId(effect.id, level) : []
    const effectScales: SkillEffectScaleDetail[] = rawEffectScales.map((s) => {
      const statType = this.getStatType(s.stat_type_id)
      return {
        ...s,
        statName: statType ? statType.name : 'unknown',
      }
    })

    return {
      ...skill,
      level,
      bullet,
      types,
      damageScales,
      effect,
      effectScales,
    }
  }

  public getAllSkillLevelDetails(skillId: number): DetailedSkillDTO[] {
    const details: DetailedSkillDTO[] = []
    const MAX_LEVEL = 7

    for (let level = 1; level <= MAX_LEVEL; level++) {
      const detail = this.getSkillDetail(skillId, level)
      if (detail) {
        details.push(detail)
      }
    }

    return details
  }

  public getItemDetail(itemId: number): DetailedItemDTO | undefined {
    const item = this.getItem(itemId)
    if (!item) return undefined

    const rarity = this.getRarity(item.rarity_id)
    const categoryMappings = this.getItemCategoryMappingsByItemId(itemId)
    const categories = categoryMappings
      .map((m) => this.getItemCategory(m.category_id))
      .filter((c): c is NonNullable<typeof c> => c !== undefined)

    const rawEffects = this.getItemEffectsByItemId(itemId)
    const effects: ItemEffectDetail[] = rawEffects.map((e) => {
      const statType = this.getStatType(e.stat_type_id)
      return {
        ...e,
        statName: statType ? statType.name : 'unknown',
      }
    })

    return {
      ...item,
      rarity,
      categories,
      effects,
    }
  }

  public getAllItemDetails(): DetailedItemDTO[] {
    const items = this.getAllItems()
    return items
      .map((item) => this.getItemDetail(item.id))
      .filter((d): d is DetailedItemDTO => d !== undefined)
  }

  public getEnemyDetail(enemyId: number): DetailedEnemyDTO | undefined {
    const enemy = this.getEnemy(enemyId)
    if (!enemy) return undefined

    const enemyType = this.getEnemyType(enemy.enemy_type_id)
    const aiType = this.getAiType(enemy.ai_type_id)
    const skillEffect = enemy.skill_effect_id ? this.getSkillEffect(enemy.skill_effect_id) : undefined

    return {
      ...enemy,
      enemyType,
      aiType,
      skillEffect,
    }
  }

  public getAllEnemyDetails(): DetailedEnemyDTO[] {
    const enemies = this.getAllEnemies()
    return enemies
      .map((e) => this.getEnemyDetail(e.id))
      .filter((d): d is DetailedEnemyDTO => d !== undefined)
  }

  public getMapDetail(mapId: number): DetailedMapDTO | undefined {
    const map = this.getMap(mapId)
    if (!map) return undefined

    return {
      ...map,
    }
  }

  public getAllMapDetails(): DetailedMapDTO[] {
    const maps = this.getAllMaps()
    return maps
      .map((m) => this.getMapDetail(m.id))
      .filter((d): d is DetailedMapDTO => d !== undefined)
  }

  public getWaveDetail(waveId: number): DetailedWaveDTO | undefined {
    const wave = this.getWave(waveId)
    if (!wave) return undefined

    const rawWaveEnemies = this.getWaveEnemiesByWaveId(waveId)
    const enemies: WaveEnemyDetail[] = rawWaveEnemies.map((we) => {
      const enemy = this.getEnemyDetail(we.enemy_id)
      return {
        ...we,
        enemy,
      }
    })

    return {
      ...wave,
      enemies,
    }
  }

  public getAllWaveDetails(): DetailedWaveDTO[] {
    const waves = this.getAllWaves()
    return waves
      .map((w) => this.getWaveDetail(w.id))
      .filter((d): d is DetailedWaveDTO => d !== undefined)
  }

  // ==========================================
  // 📊 LIST ALL ARRAY FUNCTIONS (รายการทั้งหมด)
  // ==========================================

  public getAllClasses(): ClassMasterData[] { return Array.from(this.classes.values()) }
  public getAllCharacters(): CharacterMasterData[] { return Array.from(this.characters.values()) }
  public getAllMaps(): MapMasterData[] { return Array.from(this.maps.values()) }
  public getAllRarities(): RarityMasterData[] { return Array.from(this.rarities.values()) }
  public getAllItems(): ItemMasterData[] { return Array.from(this.items.values()) }
  public getAllSkills(): SkillMasterData[] { return Array.from(this.skills.values()) }
  public getAllEnemies(): EnemyMasterData[] { return Array.from(this.enemies.values()) }
  public getAllWaves(): WaveMasterData[] { return Array.from(this.waves.values()) }

  // ==========================================
  // 🔗 MAPPING & JUNCTION FUNCTIONS (คิวรี่ตารางเชื่อม)
  // ==========================================

  public getSkillTypeMappingsBySkillId(skillId: number): SkillTypeMappingMasterData[] {
    return this.skillTypeMappings.filter((m) => m.skill_id === skillId)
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
  // 🔍 LOW-LEVEL PRIMITIVE GETTERS (ดึงออบเจกต์ดิบ อยู่ล่างสุด)
  // ==========================================

  public getClass(id: number): ClassMasterData | undefined { return this.classes.get(id) }
  public getCharacter(id: number): CharacterMasterData | undefined { return this.characters.get(id) }
  public getSkill(id: number): SkillMasterData | undefined { return this.skills.get(id) }
  public getEnemy(id: number): EnemyMasterData | undefined { return this.enemies.get(id) }
  public getItem(id: number): ItemMasterData | undefined { return this.items.get(id) }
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

export * from '../../types'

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
  SpriteSheetConfig,
} from '../../types'

// ==========================================
// 🏛️ DOMAIN REPOSITORY CONTRACTS
// ==========================================

export interface ICharacterRepository {
  /**
   * Input: id - หมายเลข ID ของตัวละคร
   * Process: ค้นหาและประกอบข้อมูลตัวละครพร้อมคลาสประจำตัวและคอนฟิกสไปรต์ 128x128 px จาก Cache RAM
   * Output: DetailedCharacterDTO | undefined
   */
  get(id: number): DetailedCharacterDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงข้อมูลตัวละครทั้งหมดพร้อมคลาสและคอนฟิกสไปรต์ฉบับเต็มจาก Cache RAM
   * Output: DetailedCharacterDTO[]
   */
  getAll(): DetailedCharacterDTO[]

  /**
   * Input: id - หมายเลข ID ของตัวละคร
   * Process: ดึงข้อมูลดิบตัวละครจากตาราง JSON โดยตรง
   * Output: CharacterMasterData | undefined
   */
  getRaw(id: number): CharacterMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลตัวละครดิบทั้งหมดใน Map เป็น Array
   * Output: CharacterMasterData[]
   */
  getAllRaw(): CharacterMasterData[]

  /**
   * Input: id - หมายเลข ID ของคลาสตัวละคร
   * Process: ดึงข้อมูลสเตตัสพื้นฐานและค่าบุญ/บาปประจำคลาส
   * Output: ClassMasterData | undefined
   */
  getClass(id: number): ClassMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลคลาสตัวละครทั้งหมดใน Map เป็น Array
   * Output: ClassMasterData[]
   */
  getAllClasses(): ClassMasterData[]
}

export interface ISkillRepository {
  /**
   * Input: id - หมายเลข ID สกิล, level - เลเวลสกิล (1-7)
   * Process: ประกอบข้อมูลสกิล กระสุน ประเภท สูตรความเสียหาย และเอฟเฟกต์ เป็น DTO ฉบับเต็ม
   * Output: DetailedSkillDTO | undefined
   */
  get(id: number, level: number): DetailedSkillDTO | undefined

  /**
   * Input: id - หมายเลข ID สกิล
   * Process: วนลูปประกอบข้อมูลสกิลแบบละเอียดตั้งแต่เลเวล 1 ถึง 7
   * Output: DetailedSkillDTO[]
   */
  getAllLevels(id: number): DetailedSkillDTO[]

  /**
   * Input: ไม่มี
   * Process: ดึงสกิลทั้งหมดที่เลเวล 1 ในรูปแบบ DTO ฉบับเต็ม
   * Output: DetailedSkillDTO[]
   */
  getAll(): DetailedSkillDTO[]

  /**
   * Input: id - หมายเลข ID สกิล
   * Process: ดึงข้อมูลดิบสกิลจากตาราง JSON
   * Output: SkillMasterData | undefined
   */
  getRaw(id: number): SkillMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลสกิลดิบทั้งหมดใน Map เป็น Array
   * Output: SkillMasterData[]
   */
  getAllRaw(): SkillMasterData[]

  /**
   * Input: id - หมายเลข ID สกิลแม่ (เลเวล 5)
   * Process: ค้นหารายการสายย่อยที่สกิลนี้สามารถแตกกิ่งออกไปได้
   * Output: SkillBranchMasterData[]
   */
  getBranches(id: number): SkillBranchMasterData[]

  /**
   * Input: skillId - หมายเลข ID สกิล, level - เลเวลสกิล (optional)
   * Process: ค้นหาสูตรคูณความแรงสกิลตาม skillId และระดับเลเวล
   * Output: DamageScaleMasterData[]
   */
  getDamageScales(skillId: number, level?: number): DamageScaleMasterData[]

  /**
   * Input: effectId - หมายเลข ID เอฟเฟกต์, level - เลเวลสกิล (optional)
   * Process: ค้นหาสเกลตัวคูณเอฟเฟกต์สกิลตาม effectId และระดับเลเวล
   * Output: SkillEffectScaleMasterData[]
   */
  getEffectScales(effectId: number, level?: number): SkillEffectScaleMasterData[]

  /**
   * Input: skillId - หมายเลข ID สกิล
   * Process: ค้นหาความสัมพันธ์ประเภทสกิล (Melee, Ranged, Holy ฯลฯ)
   * Output: SkillTypeMappingMasterData[]
   */
  getTypeMappings(skillId: number): SkillTypeMappingMasterData[]

  /**
   * Input: id - หมายเลข ID กระสุน
   * Process: ดึงข้อมูลความเร็วกระสุน รัศมี และการเจาะทะลุ
   * Output: BulletMasterData | undefined
   */
  getBullet(id: number): BulletMasterData | undefined

  /**
   * Input: id - หมายเลข ID เอฟเฟกต์สกิล
   * Process: ดึงข้อมูลเอฟเฟกต์สถานะ (เช่น ติดไฟ, สโลว์, ดูดเลือด)
   * Output: SkillEffectMasterData | undefined
   */
  getEffect(id: number): SkillEffectMasterData | undefined
}

export interface IItemRepository {
  /**
   * Input: id - หมายเลข ID ไอเทม
   * Process: ประกอบข้อมูลไอเทม ระดับความหายาก หมวดหมู่ และเอฟเฟกต์/บัฟสเตตัส เป็น DTO ฉบับเต็ม
   * Output: DetailedItemDTO | undefined
   */
  get(id: number): DetailedItemDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงไอเทมทั้งหมดมาประกอบข้อมูลความหายาก หมวดหมู่ และเอฟเฟกต์บัฟ
   * Output: DetailedItemDTO[]
   */
  getAll(): DetailedItemDTO[]

  /**
   * Input: id - หมายเลข ID ไอเทม
   * Process: ดึงข้อมูลดิบไอเทมจากตาราง JSON
   * Output: ItemMasterData | undefined
   */
  getRaw(id: number): ItemMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลไอเทมดิบทั้งหมดใน Map เป็น Array
   * Output: ItemMasterData[]
   */
  getAllRaw(): ItemMasterData[]

  /**
   * Input: itemId - หมายเลข ID ไอเทม
   * Process: ค้นหาหมวดหมู่ที่ไอเทมนี้สังกัดอยู่
   * Output: ItemCategoryMappingMasterData[]
   */
  getCategoryMappings(itemId: number): ItemCategoryMappingMasterData[]

  /**
   * Input: itemId - หมายเลข ID ไอเทม
   * Process: ค้นหารายการบัฟสเตตัสและเอฟเฟกต์ติดตัวของไอเทม
   * Output: ItemEffectMasterData[]
   */
  getEffects(itemId: number): ItemEffectMasterData[]
}

export interface IChestRepository {
  /**
   * Input: id - หมายเลข ID ประเภทหีบสมบัติ
   * Process: ประกอบข้อมูลประเภทหีบสมบัติ ช่วงระดับความหายาก และคอนฟิกสไปรต์หีบ เป็น DTO ฉบับเต็ม
   * Output: DetailedChestTypeDTO | undefined
   */
  get(id: number): DetailedChestTypeDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงประเภทหีบสมบัติทั้งหมดมาประกอบข้อมูลช่วงความหายากและสไปรต์
   * Output: DetailedChestTypeDTO[]
   */
  getAll(): DetailedChestTypeDTO[]

  /**
   * Input: id - หมายเลข ID ประเภทหีบสมบัติ
   * Process: ดึงข้อมูลดิบของประเภทหีบสมบัติจากตาราง JSON
   * Output: ChestTypeMasterData | undefined
   */
  getRaw(id: number): ChestTypeMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลประเภทหีบสมบัติดิบทั้งหมดใน Map เป็น Array
   * Output: ChestTypeMasterData[]
   */
  getAllRaw(): ChestTypeMasterData[]
}

export interface IEnemyRepository {
  /**
   * Input: id - หมายเลข ID ศัตรู/ผี
   * Process: ประกอบข้อมูลผี สเตตัส HP/Atk ประเภทผี รูปแบบ AI เอฟเฟกต์ และคอนฟิกสไปรต์ชีต เป็น DTO ฉบับเต็ม
   * Output: DetailedEnemyDTO | undefined
   */
  get(id: number): DetailedEnemyDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงข้อมูลผีทั้งหมดพร้อมข้อมูลประเภท AI และคอนฟิกสไปรต์แอนิเมชัน
   * Output: DetailedEnemyDTO[]
   */
  getAll(): DetailedEnemyDTO[]

  /**
   * Input: id - หมายเลข ID ศัตรู/ผี
   * Process: ดึงข้อมูลดิบของศัตรู/ผีจากตาราง JSON
   * Output: EnemyMasterData | undefined
   */
  getRaw(id: number): EnemyMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลศัตรูดิบทั้งหมดใน Map เป็น Array
   * Output: EnemyMasterData[]
   */
  getAllRaw(): EnemyMasterData[]
}

export interface IWaveRepository {
  /**
   * Input: id - หมายเลข ID Wave
   * Process: ประกอบข้อมูล Wave ตัวคูณสเกลความยาก และรายการผีที่จะสปอนพร้อมอัตราเกิด เป็น DTO ฉบับเต็ม
   * Output: DetailedWaveDTO | undefined
   */
  get(id: number): DetailedWaveDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงข้อมูล Wave ทั้งหมดพร้อมรายการผีที่จะเกิดในแต่ละ Wave
   * Output: DetailedWaveDTO[]
   */
  getAll(): DetailedWaveDTO[]

  /**
   * Input: id - หมายเลข ID Wave
   * Process: ดึงข้อมูลดิบของ Wave จากตาราง JSON
   * Output: WaveMasterData | undefined
   */
  getRaw(id: number): WaveMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูล Wave ดิบทั้งหมดใน Map เป็น Array
   * Output: WaveMasterData[]
   */
  getAllRaw(): WaveMasterData[]

  /**
   * Input: waveId - หมายเลข ID Wave
   * Process: ค้นหารายการผีที่จะเกิดใน Wave ตาม waveId
   * Output: WaveEnemyMasterData[]
   */
  getEnemies(waveId: number): WaveEnemyMasterData[]

  /**
   * Input: mapId - หมายเลข ID แผนที่/ด่าน
   * Process: ค้นหารายการ Wave ทั้งหมดที่เป็นของแผนที่นั้น เรียงลำดับตาม time_start
   * Output: DetailedWaveDTO[]
   */
  getByMapId(mapId: number): DetailedWaveDTO[]
}

export interface IMapRepository {
  /**
   * Input: id - หมายเลข ID แผนที่
   * Process: ประกอบข้อมูลแผนที่ ขนาดความกว้างยาว และรูปภาพพื้นหลัง เป็น DTO ฉบับเต็ม
   * Output: DetailedMapDTO | undefined
   */
  get(id: number): DetailedMapDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงแผนที่ทั้งหมดมาประกอบเป็นรายการ DTO ฉบับเต็ม
   * Output: DetailedMapDTO[]
   */
  getAll(): DetailedMapDTO[]

  /**
   * Input: id - หมายเลข ID แผนที่
   * Process: ดึงข้อมูลดิบของแผนที่จากตาราง JSON
   * Output: MapMasterData | undefined
   */
  getRaw(id: number): MapMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลแผนที่ดิบทั้งหมดใน Map เป็น Array
   * Output: MapMasterData[]
   */
  getAllRaw(): MapMasterData[]
}

export interface ILookupRepository {
  /** Input: id - หมายเลข ID ความหายาก | Process: ดึงข้อมูลระดับความหายาก (ชื่อ, สี, ตัวคูณ) | Output: RarityMasterData | undefined */
  rarity(id: number): RarityMasterData | undefined

  /** Input: ไม่มี | Process: ดึงรายการระดับความหายากทั้งหมด | Output: RarityMasterData[] */
  allRarities(): RarityMasterData[]

  /** Input: id - หมายเลข ID ประเภทสเตตัส | Process: ดึงข้อมูลประเภทสเตตัส (เช่น max_hp, physical_attack) | Output: StatTypeMasterData | undefined */
  statType(id: number): StatTypeMasterData | undefined

  /** Input: ไม่มี | Process: ดึงรายการประเภทสเตตัสทั้งหมด | Output: StatTypeMasterData[] */
  allStatTypes(): StatTypeMasterData[]

  /** Input: id - หมายเลข ID ประเภท AI | Process: ดึงข้อมูลพฤติกรรม AI (เช่น chase_player, patrol) | Output: AiTypeMasterData | undefined */
  aiType(id: number): AiTypeMasterData | undefined

  /** Input: ไม่มี | Process: ดึงรายการประเภท AI ทั้งหมด | Output: AiTypeMasterData[] */
  allAiTypes(): AiTypeMasterData[]

  /** Input: id - หมายเลข ID ประเภทผี | Process: ดึงข้อมูลประเภทผี (เช่น minion, elite, boss) | Output: EnemyTypeMasterData | undefined */
  enemyType(id: number): EnemyTypeMasterData | undefined

  /** Input: ไม่มี | Process: ดึงรายการประเภทผีทั้งหมด | Output: EnemyTypeMasterData[] */
  allEnemyTypes(): EnemyTypeMasterData[]

  /** Input: id - หมายเลข ID ประเภทสกิล | Process: ดึงข้อมูลประเภทสกิลตาม ID | Output: SkillTypeMasterData | undefined */
  skillType(id: number): SkillTypeMasterData | undefined

  /** Input: name - ชื่อประเภทสกิล (เช่น 'melee', 'ranged') | Process: ดึงข้อมูลประเภทสกิลตามชื่อ | Output: SkillTypeMasterData | undefined */
  skillTypeByName(name: string): SkillTypeMasterData | undefined

  /** Input: ไม่มี | Process: ดึงรายการประเภทสกิลทั้งหมด | Output: SkillTypeMasterData[] */
  allSkillTypes(): SkillTypeMasterData[]

  /** Input: id - หมายเลข ID หมวดหมู่ไอเทม | Process: ดึงข้อมูลหมวดหมู่ไอเทมตาม ID | Output: ItemCategoryMasterData | undefined */
  itemCategory(id: number): ItemCategoryMasterData | undefined

  /** Input: name - ชื่อหมวดหมู่ไอเทม (เช่น 'amulet', 'weapon') | Process: ดึงข้อมูลหมวดหมู่ไอเทมตามชื่อ | Output: ItemCategoryMasterData | undefined */
  itemCategoryByName(name: string): ItemCategoryMasterData | undefined

  /** Input: ไม่มี | Process: ดึงรายการหมวดหมู่ไอเทมทั้งหมด | Output: ItemCategoryMasterData[] */
  allItemCategories(): ItemCategoryMasterData[]
}

export interface IAnimationRepository {
  /**
   * Input: character - ข้อมูลตัวละคร (optional)
   * Process: สร้างคอนฟิกสไปรต์ชีตตัวละครขนาด 128x128 px (18 เฟรม) ตาม DESIGN_RULES.md
   * Output: SpriteSheetConfig
   */
  getCharacterSpriteConfig(character?: CharacterMasterData): SpriteSheetConfig

  /**
   * Input: enemy - ข้อมูลมอนสเตอร์, enemyTypeName - ชื่อประเภทมอนสเตอร์ (optional)
   * Process: สร้างคอนฟิกสไปรต์ชีตมอนสเตอร์ (บอส 256x256 px 14 เฟรม, elite 128x128 px 11 เฟรม, minion 128x128 px 4 เฟรม) ตาม DESIGN_RULES.md
   * Output: SpriteSheetConfig
   */
  getEnemySpriteConfig(enemy: EnemyMasterData, enemyTypeName?: string): SpriteSheetConfig

  /**
   * Input: chest - ข้อมูลหีบสมบัติ (optional)
   * Process: สร้างคอนฟิกสไปรต์ชีตหีบสมบัติขนาด 128x128 px (2 เฟรม) ตาม DESIGN_RULES.md
   * Output: SpriteSheetConfig
   */
  getChestSpriteConfig(chest?: ChestTypeMasterData): SpriteSheetConfig

  /**
   * Input: bulletAssetKey - คีย์ชื่อ Texture กระสุน, isAnimated - เล่นแอนิเมชันลูปหรือไม่
   * Process: สร้างคอนฟิกสไปรต์กระสุนขนาด 128x128 px (1 หรือ 3 เฟรม) ตาม DESIGN_RULES.md
   * Output: SpriteSheetConfig
   */
  getBulletSpriteConfig(bulletAssetKey: string, isAnimated?: boolean): SpriteSheetConfig
}

/**
 * 📦 IMasterDataManager — สัญญาบริการจัดการข้อมูลหลักของเกม (Master Data Layer)
 */
export interface IMasterDataManager {
  /**
   * Input: scene - Phaser.Scene ที่โหลดไฟล์ JSON ใส่ Cache แล้ว
   * Process: อ่านไฟล์ JSON ทั้งหมดจาก Cache แล้วนำไปสร้างเป็น Map ใน RAM
   * Output: void
   */
  init(scene: Phaser.Scene): void

  readonly characters: ICharacterRepository
  readonly skills: ISkillRepository
  readonly items: IItemRepository
  readonly chests: IChestRepository
  readonly enemies: IEnemyRepository
  readonly waves: IWaveRepository
  readonly maps: IMapRepository
  readonly lookups: ILookupRepository
  readonly animations: IAnimationRepository
}

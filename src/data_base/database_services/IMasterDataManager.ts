import type {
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
  DetailedSkillDTO,
  DetailedItemDTO,
  DetailedCharacterDTO,
  DamageScaleDetail,
  SkillEffectScaleDetail,
  ItemEffectDetail,
} from '../../types'

export type {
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
  DetailedSkillDTO,
  DetailedItemDTO,
  DetailedCharacterDTO,
  DamageScaleDetail,
  SkillEffectScaleDetail,
  ItemEffectDetail,
}

/**
 * 📦 IMasterDataManager — Interface สัญญาบริการจัดการข้อมูลหลักแบบอ่านอย่างเดียว (Master Data Layer)
 */
export interface IMasterDataManager {
  /**
   * Input: scene - Phaser.Scene ที่โหลดไฟล์ JSON ใส่ Cache แล้ว
   * Process: อ่านไฟล์ JSON ทั้งหมดจาก Cache แล้วนำไปสร้างเป็น Map ใน RAM
   * Output: void
   */
  init(scene: Phaser.Scene): void

  getClass(id: number): ClassMasterData | undefined
  getCharacter(id: number): CharacterMasterData | undefined
  getSkill(id: number): SkillMasterData | undefined
  getEnemy(id: number): EnemyMasterData | undefined
  getItem(id: number): ItemMasterData | undefined
  getMap(id: number): MapMasterData | undefined
  getRarity(id: number): RarityMasterData | undefined

  getStatType(id: number): StatTypeMasterData | undefined
  getAiType(id: number): AiTypeMasterData | undefined
  getEnemyType(id: number): EnemyTypeMasterData | undefined
  getSkillType(id: number): SkillTypeMasterData | undefined
  getItemCategory(id: number): ItemCategoryMasterData | undefined
  getBullet(id: number): BulletMasterData | undefined
  getSkillEffect(id: number): SkillEffectMasterData | undefined
  getWave(id: number): WaveMasterData | undefined

  getAllClasses(): ClassMasterData[]
  getAllCharacters(): CharacterMasterData[]
  getAllMaps(): MapMasterData[]
  getAllRarities(): RarityMasterData[]
  getAllItems(): ItemMasterData[]
  getAllSkills(): SkillMasterData[]
  getAllEnemies(): EnemyMasterData[]
  getAllWaves(): WaveMasterData[]

  /** ค้นหาความสัมพันธ์ประเภทสกิลตาม skillId */
  getSkillTypeMappingsBySkillId(skillId: number): SkillTypeMappingMasterData[]
  /** ค้นหาสูตรคูณความแรงสกิลตาม skillId และเลเวล */
  getDamageScalesBySkillId(skillId: number, level?: number): DamageScaleMasterData[]
  /** ค้นหาสเกลเอฟเฟกต์สกิลตาม skillEffectId และเลเวล */
  getSkillEffectScalesByEffectId(effectId: number, level?: number): SkillEffectScaleMasterData[]
  /** ค้นหาหมวดหมู่ของไอเทมตาม itemId */
  getItemCategoryMappingsByItemId(itemId: number): ItemCategoryMappingMasterData[]
  /** ค้นหาบัฟ/เอฟเฟกต์ของไอเทมตาม itemId */
  getItemEffectsByItemId(itemId: number): ItemEffectMasterData[]

  /**
   * Input: characterId - หมายเลข ID ของตัวละคร
   * Process: ประกอบข้อมูลตัวละครและคลาสประจำตัวละคร ใน Data Layer เป็น DTO ฉบับเต็ม
   * Output: DetailedCharacterDTO | undefined
   */
  getCharacterDetail(characterId: number): DetailedCharacterDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงตัวละครทั้งหมดมาประกอบข้อมูลคลาสประจำตัวละคร
   * Output: DetailedCharacterDTO[]
   */
  getAllCharacterDetails(): DetailedCharacterDTO[]

  /**
   * Input: skillId - หมายเลข ID ของสกิล, level - เลเวลของสกิล (1-7)
   * Process: ประกอบข้อมูลสกิล กระสุน ประเภท สูตรความเสียหาย และเอฟเฟกต์ ใน Data Layer เป็น DTO ฉบับเต็ม
   * Output: DetailedSkillDTO | undefined
   */
  getSkillDetail(skillId: number, level: number): DetailedSkillDTO | undefined

  /**
   * Input: skillId - หมายเลข ID ของสกิล
   * Process: วนลูปประกอบข้อมูลสกิลแบบละเอียดตั้งแต่เลเวล 1 ถึง 7
   * Output: DetailedSkillDTO[]
   */
  getAllSkillLevelDetails(skillId: number): DetailedSkillDTO[]

  /**
   * Input: itemId - หมายเลข ID ของไอเทม
   * Process: ประกอบข้อมูลไอเทม ความหายาก หมวดหมู่ และเอฟเฟกต์/บัฟสเตตัส ใน Data Layer เป็น DTO ฉบับเต็ม
   * Output: DetailedItemDTO | undefined
   */
  getItemDetail(itemId: number): DetailedItemDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงไอเทมทั้งหมดมาประกอบข้อมูลความหายาก หมวดหมู่ และเอฟเฟกต์บัฟ
   * Output: DetailedItemDTO[]
   */
  getAllItemDetails(): DetailedItemDTO[]
}

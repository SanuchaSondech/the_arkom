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
  DetailedEnemyDTO,
  DetailedMapDTO,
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
  DetailedEnemyDTO,
  DetailedMapDTO,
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

  // ==========================================
  // ⭐ HIGH-LEVEL DETAILED DTO FUNCTIONS (ใช้ง่าย สรุปมาให้ครบ)
  // ==========================================

  getCharacterDetail(characterId: number): DetailedCharacterDTO | undefined
  getAllCharacterDetails(): DetailedCharacterDTO[]

  getSkillDetail(skillId: number, level: number): DetailedSkillDTO | undefined
  getAllSkillLevelDetails(skillId: number): DetailedSkillDTO[]

  getItemDetail(itemId: number): DetailedItemDTO | undefined
  getAllItemDetails(): DetailedItemDTO[]

  getEnemyDetail(enemyId: number): DetailedEnemyDTO | undefined
  getAllEnemyDetails(): DetailedEnemyDTO[]

  getMapDetail(mapId: number): DetailedMapDTO | undefined
  getAllMapDetails(): DetailedMapDTO[]

  // ==========================================
  // 📊 LIST ALL ARRAY FUNCTIONS (รายการทั้งหมด)
  // ==========================================

  getAllClasses(): ClassMasterData[]
  getAllCharacters(): CharacterMasterData[]
  getAllSkills(): SkillMasterData[]
  getAllEnemies(): EnemyMasterData[]
  getAllItems(): ItemMasterData[]
  getAllMaps(): MapMasterData[]
  getAllRarities(): RarityMasterData[]
  getAllWaves(): WaveMasterData[]

  // ==========================================
  // 🔗 MAPPING & JUNCTION FUNCTIONS (คิวรี่ตารางเชื่อม)
  // ==========================================

  getSkillTypeMappingsBySkillId(skillId: number): SkillTypeMappingMasterData[]
  getDamageScalesBySkillId(skillId: number, level?: number): DamageScaleMasterData[]
  getSkillEffectScalesByEffectId(effectId: number, level?: number): SkillEffectScaleMasterData[]
  getItemCategoryMappingsByItemId(itemId: number): ItemCategoryMappingMasterData[]
  getItemEffectsByItemId(itemId: number): ItemEffectMasterData[]

  // ==========================================
  // 🔍 LOW-LEVEL PRIMITIVE GETTERS (ดึงออบเจกต์ดิบรายตัว อยู่ล่างสุด)
  // ==========================================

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
}

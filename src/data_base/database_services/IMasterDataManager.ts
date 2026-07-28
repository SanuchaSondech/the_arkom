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
}

/**
 * 📦 IMasterDataManager — Interface สัญญาบริการจัดการข้อมูลหลักแบบอ่านอย่างเดียว (Master Data)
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
}

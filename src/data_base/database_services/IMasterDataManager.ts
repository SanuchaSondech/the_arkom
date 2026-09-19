import type {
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
  WaveEnemyDetail,
  DamageScaleDetail,
  SkillEffectScaleDetail,
  ItemEffectDetail,
  ChestTypeMasterData,
  DetailedChestTypeDTO,
} from '../../types'

export type {
  ChestTypeMasterData,
  DetailedChestTypeDTO,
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
  WaveEnemyDetail,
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

  /**
   * Input: characterId - หมายเลข ID ของตัวละคร
   * Process: ประกอบข้อมูลตัวละครและคลาสประจำตัวละคร (Base Stats, ค่าบุญ/บาป) ใน Data Layer เป็น DTO ฉบับเต็ม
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

  /**
   * Input: chestTypeId - หมายเลข ID ของประเภทหีบสมบัติ
   * Process: ประกอบข้อมูลหีบสมบัติและระดับความหายากต่ำสุด-สูงสุด เป็น DTO ฉบับเต็ม
   * Output: DetailedChestTypeDTO | undefined
   */
  getChestTypeDetail(chestTypeId: number): DetailedChestTypeDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงประเภทหีบสมบัติทั้งหมดมาประกอบข้อมูลความหายาก
   * Output: DetailedChestTypeDTO[]
   */
  getAllChestTypeDetails(): DetailedChestTypeDTO[]

  /**
   * Input: ไม่มี
   * Process: ดึงประเภทหีบสมบัติทั้งหมดในรูปแบบ Master Data ดั้งเดิม
   * Output: ChestTypeMasterData[]
   */
  getAllChestTypes(): ChestTypeMasterData[]

  /**
   * Input: id - หมายเลข ID ของประเภทหีบสมบัติ
   * Process: ดึงข้อมูลดิบของประเภทหีบสมบัติ
   * Output: ChestTypeMasterData | undefined
   */
  getChestType(id: number): ChestTypeMasterData | undefined

  /**
   * Input: enemyId - หมายเลข ID ของผี/มอนสเตอร์
   * Process: ประกอบข้อมูลผี สเตตัส HP/Atk ประเภทผี รูปแบบ AI และเอฟเฟกต์ติดผู้เล่น เป็น DTO ฉบับเต็ม
   * Output: DetailedEnemyDTO | undefined
   */
  getEnemyDetail(enemyId: number): DetailedEnemyDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงผีทั้งหมดมาประกอบข้อมูลประเภทผี รูปแบบ AI และเอฟเฟกต์ติดผู้เล่น
   * Output: DetailedEnemyDTO[]
   */
  getAllEnemyDetails(): DetailedEnemyDTO[]

  /**
   * Input: mapId - หมายเลข ID ของแผนที่
   * Process: ประกอบข้อมูลแผนที่ ขนาดความกว้างยาว และรูปภาพพื้นหลัง เป็น DTO ฉบับเต็ม
   * Output: DetailedMapDTO | undefined
   */
  getMapDetail(mapId: number): DetailedMapDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึงแผนที่ทั้งหมดมาประกอบเป็นรายการ DTO ฉบับเต็ม
   * Output: DetailedMapDTO[]
   */
  getAllMapDetails(): DetailedMapDTO[]

  /**
   * Input: waveId - หมายเลข ID ของ Wave
   * Process: ประกอบข้อมูล Wave ตัวคูณสเกลความยาก และรายการผีที่จะสปอนพร้อม spawn_rate เป็น DTO ฉบับเต็ม
   * Output: DetailedWaveDTO | undefined
   */
  getWaveDetail(waveId: number): DetailedWaveDTO | undefined

  /**
   * Input: ไม่มี
   * Process: ดึง Wave ทั้งหมดมาประกอบข้อมูลรายการผีที่จะสปอนพร้อม spawn_rate
   * Output: DetailedWaveDTO[]
   */
  getAllWaveDetails(): DetailedWaveDTO[]

  // ==========================================
  // 📊 LIST ALL ARRAY FUNCTIONS (รายการทั้งหมด)
  // ==========================================

  /** Input: ไม่มี | Process: แปลงข้อมูลคลาสทั้งหมดใน Map เป็น Array | Output: ClassMasterData[] */
  getAllClasses(): ClassMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูลตัวละครทั้งหมดใน Map เป็น Array | Output: CharacterMasterData[] */
  getAllCharacters(): CharacterMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูลสกิลทั้งหมดใน Map เป็น Array | Output: SkillMasterData[] */
  getAllSkills(): SkillMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูลผีทั้งหมดใน Map เป็น Array | Output: EnemyMasterData[] */
  getAllEnemies(): EnemyMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูลไอเทมทั้งหมดใน Map เป็น Array | Output: ItemMasterData[] */
  getAllItems(): ItemMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูลแผนที่ทั้งหมดใน Map เป็น Array | Output: MapMasterData[] */
  getAllMaps(): MapMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูลระดับความหายากทั้งหมดใน Map เป็น Array | Output: RarityMasterData[] */
  getAllRarities(): RarityMasterData[]

  /** Input: ไม่มี | Process: แปลงข้อมูล Wave ทั้งหมดใน Map เป็น Array | Output: WaveMasterData[] */
  getAllWaves(): WaveMasterData[]

  // ==========================================
  // 🔗 MAPPING & JUNCTION FUNCTIONS (คิวรี่ตารางเชื่อม)
  // ==========================================

  /** Input: skillId - หมายเลข ID สกิล | Process: ค้นหาความสัมพันธ์ประเภทสกิลตาม skillId | Output: SkillTypeMappingMasterData[] */
  getSkillTypeMappingsBySkillId(skillId: number): SkillTypeMappingMasterData[]

  /**
   * Input: skillId - หมายเลข ID สกิลแม่ (ที่เลเวล 5)
   * Process: ค้นหารายการสายย่อยที่สกิลนี้สามารถแตกออกไปได้
   * Output: SkillBranchMasterData[]
   */
  getSkillBranchesBySkillId(skillId: number): SkillBranchMasterData[]

  /** Input: skillId - หมายเลข ID สกิล, level - เลเวลสกิล (optional) | Process: ค้นหาสูตรคูณความแรงสกิลตาม skillId และเลเวล | Output: DamageScaleMasterData[] */
  getDamageScalesBySkillId(skillId: number, level?: number): DamageScaleMasterData[]

  /** Input: effectId - หมายเลข ID เอฟเฟกต์, level - เลเวลสกิล (optional) | Process: ค้นหาสเกลเอฟเฟกต์สกิลตาม skillEffectId และเลเวล | Output: SkillEffectScaleMasterData[] */
  getSkillEffectScalesByEffectId(effectId: number, level?: number): SkillEffectScaleMasterData[]

  /** Input: itemId - หมายเลข ID ไอเทม | Process: ค้นหาหมวดหมู่ของไอเทมตาม itemId | Output: ItemCategoryMappingMasterData[] */
  getItemCategoryMappingsByItemId(itemId: number): ItemCategoryMappingMasterData[]

  /** Input: itemId - หมายเลข ID ไอเทม | Process: ค้นหาบัฟ/เอฟเฟกต์ของไอเทมตาม itemId | Output: ItemEffectMasterData[] */
  getItemEffectsByItemId(itemId: number): ItemEffectMasterData[]

  /** Input: waveId - หมายเลข ID Wave | Process: ค้นหารายการผีที่จะเกิดใน Wave ตาม waveId | Output: WaveEnemyMasterData[] */
  getWaveEnemiesByWaveId(waveId: number): WaveEnemyMasterData[]

  // ==========================================
  // 🔍 LOW-LEVEL PRIMITIVE GETTERS (ดึงออบเจกต์ดิบรายตัว อยู่ล่างสุด)
  // ==========================================

  /** Input: id - หมายเลข ID คลาส | Process: ดึงข้อมูลคลาส | Output: ClassMasterData | undefined */
  getClass(id: number): ClassMasterData | undefined

  /** Input: id - หมายเลข ID ตัวละคร | Process: ดึงข้อมูลตัวละคร | Output: CharacterMasterData | undefined */
  getCharacter(id: number): CharacterMasterData | undefined

  /** Input: id - หมายเลข ID สกิล | Process: ดึงข้อมูลสกิล | Output: SkillMasterData | undefined */
  getSkill(id: number): SkillMasterData | undefined

  /** Input: id - หมายเลข ID ผี | Process: ดึงข้อมูลผี | Output: EnemyMasterData | undefined */
  getEnemy(id: number): EnemyMasterData | undefined

  /** Input: id - หมายเลข ID ไอเทม | Process: ดึงข้อมูลไอเทม | Output: ItemMasterData | undefined */
  getItem(id: number): ItemMasterData | undefined

  /** Input: id - หมายเลข ID แผนที่ | Process: ดึงข้อมูลแผนที่ | Output: MapMasterData | undefined */
  getMap(id: number): MapMasterData | undefined

  /** Input: id - หมายเลข ID ความหายาก | Process: ดึงข้อมูลความหายาก | Output: RarityMasterData | undefined */
  getRarity(id: number): RarityMasterData | undefined

  /** Input: id - หมายเลข ID ประเภทสเตตัส | Process: ดึงข้อมูลประเภทสเตตัส | Output: StatTypeMasterData | undefined */
  getStatType(id: number): StatTypeMasterData | undefined

  /** Input: id - หมายเลข ID ประเภท AI | Process: ดึงข้อมูลประเภท AI | Output: AiTypeMasterData | undefined */
  getAiType(id: number): AiTypeMasterData | undefined

  /** Input: id - หมายเลข ID ประเภทผี | Process: ดึงข้อมูลประเภทผี | Output: EnemyTypeMasterData | undefined */
  getEnemyType(id: number): EnemyTypeMasterData | undefined

  /** Input: id - หมายเลข ID ประเภทสกิล | Process: ดึงข้อมูลประเภทสกิล | Output: SkillTypeMasterData | undefined */
  getSkillType(id: number): SkillTypeMasterData | undefined

  /** Input: id - หมายเลข ID หมวดหมู่ไอเทม | Process: ดึงข้อมูลหมวดหมู่ไอเทม | Output: ItemCategoryMasterData | undefined */
  getItemCategory(id: number): ItemCategoryMasterData | undefined

  /** Input: id - หมายเลข ID กระสุน | Process: ดึงข้อมูลกระสุน | Output: BulletMasterData | undefined */
  getBullet(id: number): BulletMasterData | undefined

  /** Input: id - หมายเลข ID เอฟเฟกต์สกิล | Process: ดึงข้อมูลเอฟเฟกต์สกิล | Output: SkillEffectMasterData | undefined */
  getSkillEffect(id: number): SkillEffectMasterData | undefined

  /** Input: id - หมายเลข ID Wave | Process: ดึงข้อมูล Wave | Output: WaveMasterData | undefined */
  getWave(id: number): WaveMasterData | undefined
}

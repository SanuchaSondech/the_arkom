import type {
  ClassMasterData,
  CharacterMasterData,
  SkillMasterData,
  EnemyMasterData,
  ItemMasterData,
  MapMasterData,
  RarityMasterData,
} from '../../types'

export type {
  ClassMasterData,
  CharacterMasterData,
  SkillMasterData,
  EnemyMasterData,
  ItemMasterData,
  MapMasterData,
  RarityMasterData,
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

  /**
   * Input: id - หมายเลข ID ของคลาส
   * Process: ค้นหาข้อมูลคลาสใน Map ด้วย ID
   * Output: ClassMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getClass(id: number): ClassMasterData | undefined

  /**
   * Input: id - หมายเลข ID ของตัวละคร
   * Process: ค้นหาข้อมูลตัวละครใน Map ด้วย ID
   * Output: CharacterMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getCharacter(id: number): CharacterMasterData | undefined

  /**
   * Input: id - หมายเลข ID ของสกิล
   * Process: ค้นหาข้อมูลสกิลใน Map ด้วย ID
   * Output: SkillMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getSkill(id: number): SkillMasterData | undefined

  /**
   * Input: id - หมายเลข ID ของมอนสเตอร์
   * Process: ค้นหาข้อมูลมอนสเตอร์ใน Map ด้วย ID
   * Output: EnemyMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getEnemy(id: number): EnemyMasterData | undefined

  /**
   * Input: id - หมายเลข ID ของไอเทม
   * Process: ค้นหาข้อมูลไอเทมใน Map ด้วย ID
   * Output: ItemMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getItem(id: number): ItemMasterData | undefined

  /**
   * Input: id - หมายเลข ID ของแผนที่
   * Process: ค้นหาข้อมูลแผนที่ใน Map ด้วย ID
   * Output: MapMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getMap(id: number): MapMasterData | undefined

  /**
   * Input: id - หมายเลข ID ของระดับความหายาก
   * Process: ค้นหาข้อมูลความหายากใน Map ด้วย ID
   * Output: RarityMasterData หรือ undefined (ถ้าไม่พบ)
   */
  getRarity(id: number): RarityMasterData | undefined

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลคลาสทั้งหมดใน Map เป็น Array
   * Output: ClassMasterData[] (รายการคลาสทั้งหมด)
   */
  getAllClasses(): ClassMasterData[]

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลตัวละครทั้งหมดใน Map เป็น Array
   * Output: CharacterMasterData[] (รายการตัวละครทั้งหมด)
   */
  getAllCharacters(): CharacterMasterData[]

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลแผนที่ทั้งหมดใน Map เป็น Array
   * Output: MapMasterData[] (รายการแผนที่ทั้งหมด)
   */
  getAllMaps(): MapMasterData[]

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลความหายากทั้งหมดใน Map เป็น Array
   * Output: RarityMasterData[] (รายการความหายากทั้งหมด)
   */
  getAllRarities(): RarityMasterData[]

  /**
   * Input: ไม่มี
   * Process: แปลงข้อมูลไอเทมทั้งหมดใน Map เป็น Array
   * Output: ItemMasterData[] (รายการไอเทมทั้งหมด)
   */
  getAllItems(): ItemMasterData[]
}

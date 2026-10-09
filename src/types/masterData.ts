/**
 * 🏰 ClassMasterData — โครงสร้างข้อมูลหลักของคลาสตัวละคร
 * ความหมาย: ค่าพลังพื้นฐานประจำคลาส (เช่น นักมวย) ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ Back-End นำไปใช้คำนวณสเตตัสเริ่มต้น
 */
export interface ClassMasterData {
  id: number
  name: string
  description: string
  merit: number
  demerit: number
  hp: number
  defense: number
  recovery: number
  physical_attack: number
  arkom_attack: number
  range: number
  cooldown: number
  speed: number
  /** โอกาสติดคริติคอล (% จำนวนเต็ม เช่น 5 = 5%) */
  critical_chance: number
  /** ตัวคูณความเสียหายคริติคอล (% จำนวนเต็ม เช่น 150 = 150% หรือ 1.5 เท่า) */
  critical_damage: number
  luck: number
  pickup_radius: number
}

/**
 * 👤 CharacterMasterData — โครงสร้างข้อมูลหลักของตัวละคร
 * ความหมาย: ข้อมูลตัวละคร (เช่น ชื่อ, รูปภาพ, คลาสประจำตัว) ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ หน้าเมนูเลือกตัวละครใช้วาดปุ่มขึ้นหน้าจอ
 */
export interface CharacterMasterData {
  id: number
  name: string
  class_id: number
  description: string
  image_path?: string
  background?: string
}

/**
 * ⚔️ SkillMasterData — โครงสร้างข้อมูลหลักของสกิล/คาถา
 * ความหมาย: ค่าสถานะพื้นฐานของสกิล (เช่น จำนวนกระสุน, Cooldown, รัศมี) ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ ระบบต่อสู้/กระสุนนำไปใช้สร้างออบเจกต์สกิล
 */
export interface SkillMasterData {
  id: number
  name: string
  description: string
  level_descriptions?: Record<string, string>
  image_path?: string
  bullet_id: number
  skill_effect_id?: number
  amount: number
  cooldown: number
  range: number
  skill_types?: string[]
}

/**
 * 👻 EnemyMasterData — โครงสร้างข้อมูลหลักของศัตรู/ผี
 * ความหมาย: สเตตัสและพฤติกรรมพื้นฐานของมอนสเตอร์ (เช่น HP, ความเร็ว, ค่าตอบแทน XP) ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ ระบบสปอนมอนสเตอร์ (`spawnHelper`) นำไปสร้างศัตรูในด่าน
 */
export interface EnemyMasterData {
  id: number
  name: string
  description: string
  image_path?: string
  enemy_type_id: number
  ai_type_id: number
  hp: number
  defense: number
  speed: number
  attack: number
  attack_cooldown: number
  xp_reward: number
  knockback_resist: number
  skill_effect_id?: number
}

/**
 * 🎒 ItemMasterData — โครงสร้างข้อมูลหลักของไอเทม/เครื่องราง
 * ความหมาย: ข้อมูลไอเทมสะสมในด่านและระดับความหายาก ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ ระบบสุ่มไอเทม/หีบบอสใช้อ่านไปแสดงผลให้ผู้เล่นเลือก
 */
export interface ItemMasterData {
  id: number
  name: string
  description: string
  image_path?: string
  rarity_id: number
  item_categories?: string[]
  special_tags?: string[]
}

/**
 * 🗺️ MapMasterData — โครงสร้างข้อมูลหลักของแผนที่/ฉากต่อสู้
 * ความหมาย: ข้อมูลขนาดความกว้างยาวและรูปภาพพื้นหลังของด่าน ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ Phaser GameScene นำไปใช้วาดขอบเขตแผนที่และไทล์ฉาก
 */
export interface MapMasterData {
  id: number
  name: string
  description: string
  image_path?: string
  width: number
  height: number
}

/**
 * 💎 RarityMasterData — โครงสร้างข้อมูลระดับความหายาก
 * ความหมาย: น้ำหนักดรอปพื้นฐานของไอเทมแต่ละระดับ (F ถึง S) ที่โหลดมาจาก JSON
 * การนำไปใช้: MasterDataManager อ่านจาก JSON และ `dropHelper` นำไปคำนวณอัตราสุ่มดรอปไอเทมร่วมกับค่า Luck
 */
export interface RarityMasterData {
  id: number
  name: string
  drop_weight: number
}

/**
 * 🔖 StatTypeMasterData — ประเภทชื่อสเตตัสอ้างอิง
 */
export interface StatTypeMasterData {
  id: number
  name: string
  description?: string
}

/**
 * 🤖 AiTypeMasterData — พฤติกรรม AI ของผี
 */
export interface AiTypeMasterData {
  id: number
  name: string
  description: string
}

/**
 * ☠️ EnemyTypeMasterData — ระดับความอันตรายของผี (ธรรมดา, elite, boss)
 */
export interface EnemyTypeMasterData {
  id: number
  name: string
  description: string
}

/**
 * 🏷️ SkillTypeMasterData — ประเภทของทักษะ (ระยะประชิด, ระยะไกล, กลุ่ม ฯลฯ)
 */
export interface SkillTypeMasterData {
  id: number
  name: string
  description: string
}

/**
 * 🗂️ ItemCategoryMasterData — หมวดหมู่ของไอเทม (เครื่องราง, อาวุธ, ของใช้)
 */
export interface ItemCategoryMasterData {
  id: number
  name: string
  description: string
}

/**
 * 🔗 SkillTypeMappingMasterData — ความสัมพันธ์ทักษะ ↔ ประเภททักษะ
 */
export interface SkillTypeMappingMasterData {
  id: number
  skill_id: number
  skill_type_id: number
}

/**
 * 📈 DamageScaleMasterData — สูตรคูณความแรงทักษะตามสเตตัสและเลเวล
 */
export interface DamageScaleMasterData {
  id: number
  skill_id: number
  stat_type_id: number
  percentage: number
  /** เลเวลสกิลที่ใช้ (1-5 ตันที่เลเวล 5) */
  skill_level: number
}

/**
 * ✨ SkillEffectMasterData — ข้อมูลเอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด)
 */
export interface SkillEffectMasterData {
  id: number
  name: string
  effect_type: string
  target: string
  chance: number
  base_value: number
  duration: number
}

/**
 * 📊 SkillEffectScaleMasterData — ข้อมูลสเกลเอฟเฟกต์พิเศษตามสเตตัสและเลเวล
 */
export interface SkillEffectScaleMasterData {
  id: number
  skill_effect_id: number
  stat_type_id: number
  percentage: number
  /** เลเวลสกิลที่ใช้ (1-5 ตันที่เลเวล 5) */
  skill_level: number
}

/**
 * 🔫 BulletMasterData — ข้อมูลกระสุนที่สกิลใช้
 */
export interface BulletMasterData {
  id: number
  name: string
  image_path?: string
  base_speed: number
  base_size: number
  pierce: number
  bounce: number
  lifetime: number
  shape: string
}

/**
 * 🌿 SkillBranchMasterData — โครงสร้างข้อมูลการแตกสายย่อยของสกิล (เลเวล 5)
 */
export interface SkillBranchMasterData {
  id: number
  parent_skill_id: number
  branch_skill_id: number
  description?: string
}

/**
 * 🏷️ ItemCategoryMappingMasterData — ความสัมพันธ์ไอเทม ↔ หมวดหมู่ไอเทม
 */
export interface ItemCategoryMappingMasterData {
  id: number
  item_id: number
  category_id: number
}

/**
 * ⚡ ItemEffectMasterData — บัฟ/สเตตัสที่ไอเทมเพิ่มให้ผู้เล่น
 */
export interface ItemEffectMasterData {
  id: number
  item_id: number
  stat_type_id: number
  value: number
  is_percent: boolean
}

/**
 * 🎁 ChestTypeMasterData — ข้อมูลประเภทหีบสมบัติสำหรับสุ่มไอเทม
 */
export interface ChestTypeMasterData {
  id: number
  name: string
  display_name: string
  choice_count: number
  min_rarity_id: number
  max_rarity_id: number
  description?: string
  image_path?: string
}

/**
 * 🌊 WaveMasterData — ข้อมูล Wave เวลา และตัวคูณสเกลความยาก
 */
export interface WaveMasterData {
  id: number
  /** หมายเลข ID แผนที่/ด่านที่ Wave นี้สังกัด */
  map_id: number
  name: string
  time_start: number
  time_end?: number
  hp_multiplier: number
  attack_multiplier: number
}

/**
 * 🌊 WaveEnemyMasterData — ความสัมพันธ์ Wave ↔ ศัตรู (อัตราการสปอนมอนสเตอร์)
 */
export interface WaveEnemyMasterData {
  id: number
  wave_id: number
  enemy_id: number
  spawn_rate: number
  max_on_screen?: number
}

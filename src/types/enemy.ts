import type {
  EnemyMasterData,
  EnemyTypeMasterData,
  AiTypeMasterData,
  SkillEffectMasterData,
} from './masterData'
import type { SpriteSheetConfig } from './sprite'

/**
 * 👻 DetailedEnemyDTO — ข้อมูลศัตรู/ผีแบบรายละเอียดครบถ้วนทุกความสัมพันธ์
 * 
 * ความหมาย: รวบรวมข้อมูลผี (สเตตัส HP/Atk, รูปแบบ AI, ประเภทผี ธรรมดา/Elite/Boss, เอฟเฟกต์ติดผู้เล่น)
 * การนำไปใช้: Back-End (`spawnHelper`, `CombatService`) และ Front-End นำไปใช้วาดตัวผี สเกลความยาก และประมวลผลการชน
 */
export interface DetailedEnemyDTO extends EnemyMasterData {
  /** ประเภทความอันตรายของผี (ธรรมดา, elite, boss) */
  enemyType?: EnemyTypeMasterData
  /** รูปแบบพฤติกรรม AI ของผี (rush, surround, patrol, ranged) */
  aiType?: AiTypeMasterData
  /** เอฟเฟกต์ที่ติดตัวผู้เล่นเมื่อโดนผีตัวนี้โจมตี (ถ้ามี) */
  skillEffect?: SkillEffectMasterData
  /** คอนฟิกสเกลภาพและแอนิเมชัน (ลูกน้อง/หัวหน้า 128x128, บอส 256x256) */
  spriteConfig?: SpriteSheetConfig
}

/**
 * 👹 EnemyConfig — คอนฟิกตั้งต้นสำหรับการสปอนศัตรูเข้าสู่ฉาก
 * 
 * ความหมาย: ค่าสเกลภาพ สเตตัส และพฤติกรรมของ Entity มอนสเตอร์ในฉากต่อสู้
 * การนำไปใช้: ส่งเข้า EnemyEntity / EnemyPool ตอน spawn
 */
export interface EnemyConfig {
  scale?: number
  speed?: number
  maxHp?: number
  defense?: number
  attack?: number
  attackCooldown?: number
  knockbackResist?: number
  xpReward?: number
}


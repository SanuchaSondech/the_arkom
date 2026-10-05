import type { CharacterMasterData, ClassMasterData } from './masterData'
import type { SpriteSheetConfig } from './sprite'

/**
 * 📊 CharacterStats — ค่าสเตตัสสุทธิของผู้เล่น
 * 
 * ความหมาย: ค่าพลังของตัวละครหลังคำนวณโบนัสจากคลาส และไอเทมเรียบร้อยแล้ว
 * การนำไปใช้: 
 * - Back-End (`spawnHelper`, `stats.ts`) ใช้คำนวณความแรงโจมตี, การคริติคอล, ความเร็วเดิน
 * - Front-End (`HUD.ts`, `GameScene.ts`) ใช้อ่านไปแสดงผลหลอดเลือด และสเตตัสบนหน้าจอ
 */
export interface CharacterStats {
  maxHp: number
  defense: number
  recovery: number
  physical_attack: number
  arkom_attack: number
  merit: number
  demerit: number
  range: number
  cooldown: number
  speed: number
  critical_chance: number
  critical_damage: number
  luck: number
  pickup_radius: number
}

/**
 * 💥 HitInfo — ข้อมูลผลลัพธ์การโจมตีแต่ละครั้ง
 * 
 * ความหมาย: รายละเอียดของความเสียหายที่เกิดขึ้นเมื่อกระสุน/สกิลชนเป้าหมาย
 * การนำไปใช้: Back-End (`damageHelper`, `CombatService`) ใช้คำนวณหักลบล้าง HP ของศัตรู/ผู้เล่น และแสดงตัวเลขคริติคอล
 */
export interface HitInfo {
  damage: number
  isCritical: boolean
  weaponType?: string
}

/**
 * 👤 DetailedCharacterDTO — ข้อมูลตัวละครแบบรายละเอียดครบถ้วนพร้อมคลาสประจำตัว
 * 
 * ความหมาย: รวบรวมข้อมูลตัวละครร่วมกับข้อมูลคลาสประจำตัวละคร ( base stats, บุญ/บาป)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดหน้าเลือกตัวละคร คำนวณสเตตัสเริ่มต้น และแสดงผลประวัติพื้นหลัง
 */
export interface DetailedCharacterDTO extends CharacterMasterData {
  /** ข้อมูลคลาสประจำตัวละคร (ClassMasterData) */
  classData?: ClassMasterData
  /** คอนฟิกสเกลภาพและแอนิเมชัน (มาตรฐาน 128x128 px, 18 เฟรม) */
  spriteConfig?: SpriteSheetConfig
}

/**
 * 🎮 PlayerConfig — พารามิเตอร์เริ่มต้นสำหรับการเกิดของ Player Entity
 * 
 * ความหมาย: พิกัดเริ่มต้น และ ID ของตัวละครฮีโร่
 * การนำไปใช้: PlayerEntity และ RunScene ใช้สร้างตัวละครลงในฉาก
 */
export interface PlayerConfig {
  x?: number
  y?: number
  heroId?: number
  speed?: number
  scale?: number
}



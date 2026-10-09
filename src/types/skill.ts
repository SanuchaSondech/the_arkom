import type Phaser from 'phaser'
import type {
  SkillMasterData,
  SkillBranchMasterData,
  BulletMasterData,
  SkillTypeMasterData,
  DamageScaleMasterData,
  SkillEffectMasterData,
  SkillEffectScaleMasterData,
} from './masterData'

export type { SkillBranchMasterData }


/**
 * 🎯 EquippedSkillEntry — โครงสร้างข้อมูลสกิลที่ผู้เล่นถือครองพร้อมเลเวลในรอบการเล่น
 */
export interface EquippedSkillEntry {
  /** หมายเลข ID ของสกิล */
  skillId: number
  /** เลเวลปัจจุบันของสกิลที่ถือครอง (1-5 ตันที่เลเวล 5) */
  level: number
}

/**
 * 📈 DamageScaleDetail — สูตรคูณความแรงสกิล พร้อมชื่อ Stat ที่ถอดรหัสแล้ว
 */
export interface DamageScaleDetail extends DamageScaleMasterData {
  /** ชื่อของ Stat ที่นำมาคำนวณ (เช่น "physical_attack", "arkom_attack", "merit", "demerit") */
  statName: string
}

/**
 * 📊 SkillEffectScaleDetail — สเกลเอฟเฟกต์พิเศษ พร้อมชื่อ Stat ที่ถอดรหัสแล้ว
 */
export interface SkillEffectScaleDetail extends SkillEffectScaleMasterData {
  /** ชื่อของ Stat ที่นำมาคำนวณ (เช่น "physical_attack", "arkom_attack", "merit", "demerit") */
  statName: string
}

/**
 * ⚔️ DetailedSkillDTO — ข้อมูลทักษะแบบรายละเอียดครบถ้วนทุกความสัมพันธ์ ณ เลเวลใดเลเวลหนึ่ง
 * 
 * ความหมาย: รวบรวมข้อมูลทุกมิติของสกิล (ข้อมูลพื้นฐาน, เลเวล, กระสุน, ประเภท, สูตรความแรง, เอฟเฟกต์พิเศษ)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดการ์ดอัปเลเวล คำนวณความเสียหายสด และสร้างออบเจกต์กระสุนยิงในด่าน
 */
export interface DetailedSkillDTO extends SkillMasterData {
  /** เลเวลของสกิลชุดนี้ (เช่น เลเวล 1 ถึง 5) */
  level: number
  /** ข้อมูลกระสุนฉบับเต็ม (BulletMasterData) */
  bullet?: BulletMasterData
  /** รายการประเภทของสกิลนี้พร้อมคำอธิบาย (เช่น ระยะประชิด, ดอท, กลุ่ม) */
  types: SkillTypeMasterData[]
  /** รหัสประเภทสกิลทั้งหมด สำหรับคำนวณเร็วโดยไม่ต้อง map ทุกเฟรม */
  typeIds: number[]
  /** รายการสูตรคูณความแรงตามสเตตัสประจำเลเวลนี้ (พร้อมชื่อ statName) */
  damageScales: DamageScaleDetail[]
  /** ข้อมูลเอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด ฯลฯ) */
  effect?: SkillEffectMasterData
  /** รายการสเกลเอฟเฟกต์พิเศษตามสเตตัสประจำเลเวลนี้ (พร้อมชื่อ statName) */
  effectScales: SkillEffectScaleDetail[]
}

/**
 * 🥊 SocketWeapon — โครงสร้างอาวุธลอยตัวประจำตำแหน่ง Socket
 * 
 * ความหมาย: อาวุธ/สกิลที่ลอยประกบตัวละคร เช่น หมัดพันยันต์ข้างซ้าย/ขวา
 * การนำไปใช้: SkillSystem ใช้อัปเดตพิกัดตาม Hitbox และคำนวณ Bobbing / Punch Tween
 */
export interface SocketWeapon {
  leftFist: Phaser.GameObjects.Sprite
  rightFist: Phaser.GameObjects.Sprite
  bobTimer: number
}


/**
 * ⚡ ProjectileConfig — ข้อมูลกำหนดค่าเริ่มต้นสำหรับกระสุน/โปรเจกไทล์
 * 
 * ความหมาย: พารามิเตอร์ความเร็ว ทิศทาง ความเสียหาย และระยะเวลาของกระสุน
 * การนำไปใช้: ProjectilePool และ ProjectileEntity นำไปสร้างและเคลื่อนที่กระสุน
 */
export interface ProjectileConfig {
  speed: number
  lifespanMs: number
  damage: number
  scale?: number
  x?: number
  y?: number
  targetX?: number
  targetY?: number
  piercing?: number
  duration?: number
  alpha?: number
  isCrit?: boolean
  damageMultiplier?: number
}

/**
 * 🎯 SkillExecutionContext — ข้อมูลบริบทที่ส่งให้สกิลนำไปใช้ร่าย (Execute)
 */
export interface SkillExecutionContext {
  targetX?: number
  targetY?: number
  level: number
}

/**
 * 🥋 ISkillHandler — อินเทอร์เฟซมาตรฐานสำหรับสกิลทุกตัว (1 สกิล = 1 คลาส)
 * ควบคุมทั้งพฤติกรรมการปล่อย การแสดงผล และแอนิเมชันของตัวเองอย่างเบ็ดเสร็จ
 */
export interface ISkillHandler {
  readonly skillId: number
  /** อัปเดตพิกัด/ตำแหน่งของอาวุธประจำตัวหรือเอฟเฟกต์ตามตัวละครในแต่ละเฟรม (Zero-GC) */
  update(deltaMs: number): void
  /** คำสั่งปล่อยสกิลตามบริบทและเลเวล */
  cast(context: SkillExecutionContext): void
  /** ทำลายหรือทำความสะอาดวัตถุเมื่อจบฉาก */
  destroy(): void
}




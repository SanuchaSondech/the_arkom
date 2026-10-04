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

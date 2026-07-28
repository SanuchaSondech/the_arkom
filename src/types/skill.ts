import type {
  SkillMasterData,
  BulletMasterData,
  SkillTypeMasterData,
  DamageScaleMasterData,
  SkillEffectMasterData,
  SkillEffectScaleMasterData,
} from './masterData'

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
 * ⚔️ DetailedSkillDTO — ข้อมูลทักษะแบบละเอียดครบถ้วนทุกความสัมพันธ์ ณ เลเวลใดเลเวลหนึ่ง
 * 
 * ความหมาย: รวบรวมข้อมูลทุกมิติของสกิล (ชื่อ, รูปภาพ, Cooldown, กระสุน, ประเภท, สูตรความแรง, เอฟเฟกต์พิเศษ)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดการ์ดอัปเลเวล คำนวณความเสียหายสด และสร้างออบเจกต์กระสุนยิงในด่าน
 */
export interface DetailedSkillDTO extends SkillMasterData {
  /** เลเวลของสกิลชุดนี้ (เช่น เลเวล 1 ถึง 7) */
  level: number

  /** ความเร็วเคลื่อนที่ของกระสุน (ความไว) */
  speed: number
  /** ขนาด Hitbox ของกระสุน (base_size) */
  size: number
  /** รูปทรง Hitbox ของกระสุน (circle, line, area) */
  shape: string
  /** จำนวนครั้งที่กระสุนทะลุศัตรูได้ */
  pierce: number
  /** จำนวนครั้งที่กระสุนเด้งได้ */
  bounce: number
  /** อายุกระสุนเป็นวินาที (lifetime) */
  lifetime: number
  /** Path รูปภาพของกระสุน (ถ้ามี) */
  bulletImagePath?: string

  /** ข้อมูลกระสุนฉบับเต็ม (BulletMasterData) */
  bullet: BulletMasterData | null
  /** รายการประเภทของสกิลนี้พร้อมคำอธิบาย (เช่น ระยะประชิด, ดอท, กลุ่ม) */
  types: SkillTypeMasterData[]
  /** รายการสูตรคูณความแรงตามสเตตัสประจำเลเวลนี้ (พร้อมชื่อ statName) */
  damageScales: DamageScaleDetail[]
  /** ข้อมูลเอฟเฟกต์พิเศษของสกิล (ติดไฟ, สโลว์, ดูดเลือด ฯลฯ) */
  effect: SkillEffectMasterData | null
  /** รายการสเกลเอฟเฟกต์พิเศษตามสเตตัสประจำเลเวลนี้ (พร้อมชื่อ statName) */
  effectScales: SkillEffectScaleDetail[]
}

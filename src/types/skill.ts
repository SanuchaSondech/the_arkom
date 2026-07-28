import type {
  SkillMasterData,
  BulletMasterData,
  SkillTypeMasterData,
  DamageScaleMasterData,
  SkillEffectMasterData,
  SkillEffectScaleMasterData,
} from './masterData'

/**
 * ⚔️ DetailedSkillDTO — ข้อมูลทักษะแบบละเอียดครบถ้วน ณ เลเวลใดเลเวลหนึ่ง
 * 
 * ความหมาย: รวบรวมข้อมูลทุกมิติของสกิล (ชื่อ, รูปภาพ, Cooldown, ความเร็วกระสุน, รัศมี, สูตรความแรง, เอฟเฟกต์)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดการ์ดอัปเลเวล คำนวณความเสียหายสด และสร้างออบเจกต์กระสุนยิงในด่าน
 */
export interface DetailedSkillDTO extends SkillMasterData {
  /** เลเวลของสกิลชุดนี้ (เช่น เลเวล 1 ถึง 7) */
  level: number

  /** ความเร็วเคลื่อนที่ของกระสุน (ความไว) */
  speed: number
  /** รูปทรง Hitbox ของกระสุน (circle, line, area) */
  shape: string
  /** จำนวนครั้งที่กระสุนทะลุศัตรูได้ */
  pierce: number
  /** จำนวนครั้งที่กระสุนเด้งได้ */
  bounce: number
  /** Path รูปภาพของกระสุน (ถ้ามี) */
  bulletImagePath?: string

  /** ข้อมูลกระสุนฉบับเต็ม */
  bullet: BulletMasterData | null
  /** รายการประเภทของสกิลนี้ (เช่น ระยะประชิด, ดอท, กลุ่ม) */
  types: SkillTypeMasterData[]
  /** รายการสูตรคูณความแรงตามสเตตัสประจำเลเวลนี้ */
  damageScales: DamageScaleMasterData[]
  /** ข้อมูลเอฟเฟกต์พิเศษของสกิล (ถ้ามี) */
  effect: SkillEffectMasterData | null
  /** รายการสเกลเอฟเฟกต์พิเศษตามสเตตัสประจำเลเวลนี้ */
  effectScales: SkillEffectScaleMasterData[]
}

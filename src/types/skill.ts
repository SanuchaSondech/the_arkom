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
 * ความหมาย: รวบรวมข้อมูลทุกมิติของสกิล (ข้อมูลพื้นฐาน, กระสุน, หมวดประเภท, สูตรความแรง, เอฟเฟกต์พิเศษ)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดการ์ดอัปเลเวล คำนวณความเสียหายสด และสร้างกระสุน
 */
export interface DetailedSkillDTO extends SkillMasterData {
  /** เลเวลของสกิลชุดนี้ (เช่น เลเวล 1 ถึง 7) */
  level: number
  /** ข้อมูลกระสุนที่สกิลนี้ใช้งาน */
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

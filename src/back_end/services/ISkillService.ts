import type { CharacterStats } from '../../types'
import type { DetailedSkillDTO } from '../../data_base/database_services'
import type { OwnedSkill } from '../formulas'
import type { SkillCardDTO } from '../helpers'

export type { OwnedSkill, SkillCardDTO }

/**
 * ISkillService — บริการจัดการสกิลและหน้าจอเลือกการ์ดตอนเลเวลอัป
 */
export interface ISkillService {
  /**
   * Input: ไม่มี
   * Process: อ่านสกิลที่ผู้เล่นถืออยู่จาก GameSessionManager
   *
   * REQUEST (data_base): session เก็บเป็น `equippedSkillIds: number[]` ซึ่งไม่มีที่เก็บเลเวล
   * ทำให้ตอนนี้ทุกสกิลที่อ่านกลับมาถูกตีเป็นเลเวล 1 เสมอ และความคืบหน้าหายเมื่อเซฟ/โหลด
   * → ขอเปลี่ยนเป็น `equippedSkills: { skillId, level }[]` พร้อม getter/setter
   *   และเพิ่มฟิลด์เดียวกันใน ActiveRunSnapshot
   *
   * Output: OwnedSkill[]
   */
  getOwnedSkills(): OwnedSkill[]

  /**
   * Input: owned - สกิลที่ถืออยู่ชุดใหม่
   * Process: เขียนกลับเข้า GameSessionManager
   * Output: void
   */
  saveOwnedSkills(owned: readonly OwnedSkill[]): void

  /**
   * Input: owned - สกิลที่ถืออยู่ (ไม่ส่ง = อ่านจาก session)
   * Process: สุ่มการ์ดตามกติกาถ่วงน้ำหนัก พร้อมข้อมูลสกิลที่เลเวลหลังอัป
   * Output: SkillCardDTO[]
   */
  drawCards(owned?: readonly OwnedSkill[]): SkillCardDTO[]

  /**
   * Input: skillId - สกิลที่ผู้เล่นเลือกจากการ์ด
   * Process: อัปเลเวลหรือเพิ่มสกิลใหม่ แล้วเขียนกลับเข้า session ให้เลย
   * Output: OwnedSkill[] (ชุดสกิลใหลังอัป)
   */
  chooseCard(skillId: number): OwnedSkill[]

  /**
   * Input: characterId - ตัวละคร, skillId, level - สกิล, stats - สเตตัสผู้เล่น
   * Process: คำนวณคูลดาวน์จริงของสกิล รวมโบนัสเฉพาะประเภทจากความสามารถเฉพาะตัว
   * Output: คูลดาวน์ของสกิล
   */
  getInterval(params: {
    characterId: number
    skillId: number
    level: number
    stats: CharacterStats
  }): number

  /**
   * Input: skillId - สกิล, level - เลเวล
   * Process: ดึงข้อมูลสกิลฉบับเต็มสำหรับวาด HUD หรือสร้างกระสุน
   * Output: DetailedSkillDTO | null
   */
  getSkill(skillId: number, level: number): DetailedSkillDTO | null
}

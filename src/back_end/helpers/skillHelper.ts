import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedSkillDTO } from '../../data_base/database_services'
import { SKILL_CONFIG } from '../config/gameConfig'
import {
  applySkillChoice,
  canUpgrade,
  defaultRng,
  drawSkillCards,
  needsBranchChoice,
  type OwnedSkill,
  type RandomFn,
  type SkillCandidate,
} from '../formulas'

/**
 * skillHelper — เตรียมข้อมูลสกิลสำหรับหน้าจอเลือกการ์ดตอนเลเวลอัป
 *
 * รับหน้าที่ดึง skill_type_mapping มาทำเป็น "category" ให้สูตรถ่วงน้ำหนัก
 * แล้วแปลง skillId ที่สุ่มได้กลับเป็น DTO ฉบับเต็มพร้อมวาดการ์ด
 */

/** การ์ดสกิล 1 ใบที่พร้อมส่งให้ UI วาด */
export interface SkillCardDTO {
  /** ข้อมูลสกิลที่เลเวล "หลังอัป" เพื่อให้ผู้เล่นเห็นค่าที่จะได้จริง */
  skill: DetailedSkillDTO
  /** เลเวลที่สกิลจะกลายเป็นถ้าเลือกใบนี้ */
  nextLevel: number
  /** true = ยังไม่เคยมีสกิลนี้ (การ์ดใหม่), false = การ์ดอัปเกรด */
  isNew: boolean
  /** true = การเลือกใบนี้จะพาไปหน้าจอเลือกสายย่อย */
  triggersBranch: boolean
}

/**
 * Input: ไม่มี
 * Process: รวบรวมสกิลทั้งหมดพร้อม category (skill_type) เพื่อใช้ถ่วงน้ำหนักการสุ่ม
 * Output: SkillCandidate[]
 */
export function buildSkillCandidates(): SkillCandidate[] {
  return MasterDataManager.getAllSkills().map((skill) => {
    const categoryIds = (skill.skill_types && skill.skill_types.length > 0)
      ? skill.skill_types
          .map((name) => MasterDataManager.getSkillTypeByName(name)?.id)
          .filter((id): id is number => id !== undefined)
      : MasterDataManager
          .getSkillTypeMappingsBySkillId(skill.id)
          .map((m) => m.skill_type_id)
    return {
      skillId: skill.id,
      categoryIds,
    }
  })
}

/**
 * Input: owned - สกิลที่ผู้เล่นถืออยู่พร้อมเลเวล, count - จำนวนการ์ด, rng - ตัวสุ่ม
 * Process: สุ่มการ์ดตามกติกาถ่วงน้ำหนัก แล้วดึงข้อมูลสกิลที่ "เลเวลหลังอัป" มาประกอบเป็นการ์ด
 *          การ์ดที่หาข้อมูลสกิลไม่เจอจะถูกตัดทิ้งแทนการส่งการ์ดเปล่าไปให้ UI
 * Output: SkillCardDTO[]
 */
export function drawLevelUpCards(params: {
  owned: readonly OwnedSkill[]
  count?: number
  rng?: RandomFn
}): SkillCardDTO[] {
  const { owned, count = SKILL_CONFIG.CARD_CHOICES, rng = defaultRng } = params

  const levelBySkillId = new Map(owned.map((o) => [o.skillId, o.level]))
  const drawnIds = drawSkillCards({
    candidates: buildSkillCandidates(),
    owned,
    count,
    rng,
  })

  const cards: SkillCardDTO[] = []

  for (const skillId of drawnIds) {
    const currentLevel = levelBySkillId.get(skillId)
    const nextLevel = currentLevel === undefined ? 1 : currentLevel + 1

    const skill = MasterDataManager.getSkillDetail(skillId, nextLevel)
    if (!skill) continue

    cards.push({
      skill,
      nextLevel,
      isNew: currentLevel === undefined,
      triggersBranch: needsBranchChoice(nextLevel),
    })
  }

  return cards
}

/**
 * Input: owned - สกิลที่ถืออยู่, chosenSkillId - สกิลที่ผู้เล่นเลือก
 * Process: อัปเลเวลสกิลเดิม หรือเพิ่มสกิลใหม่ที่เลเวล 1
 *          ผลลัพธ์เป็นชุดใหม่ ผู้เรียกต้องเอาไปเขียนกลับเข้า GameSessionManager เอง
 *
 * REQUEST (data_base): GameSessionManager เก็บสกิลเป็น `equippedSkillIds: number[]`
 * ซึ่งไม่มีที่เก็บเลเวล ทำให้ระบบสกิล 6 เลเวลบันทึกความคืบหน้าไม่ได้
 * → ขอเปลี่ยนเป็น `equippedSkills: { skillId: number; level: number }[]`
 *   พร้อม getter/setter คู่กัน และเพิ่มฟิลด์เดียวกันใน ActiveRunSnapshot
 *
 * Output: OwnedSkill[]
 */
export function chooseSkillCard(
  owned: readonly OwnedSkill[],
  chosenSkillId: number
): OwnedSkill[] {
  return applySkillChoice(owned, chosenSkillId)
}

/**
 * Input: owned - สกิลที่ถืออยู่
 * Process: ตรวจว่ายังมีสกิลที่อัปต่อได้เหลืออยู่หรือไม่ (ใช้ตัดสินใจว่าจะเปิดหน้าการ์ดไหม)
 * Output: boolean
 */
export function hasUpgradableSkill(owned: readonly OwnedSkill[]): boolean {
  return owned.some((o) => canUpgrade(o.level))
}

/**
 * Input: skillId - สกิลที่ต้องการดู, maxLevel - เลเวลสูงสุดที่จะไล่ (ค่าเริ่มต้นจาก config)
 * Process: ไล่ดึงข้อมูลสกิลทุกเลเวลสำหรับหน้าจอดูรายละเอียด/เทียบค่า
 * Output: DetailedSkillDTO[]
 */
export function getSkillLevelTable(
  skillId: number,
  maxLevel: number = SKILL_CONFIG.MAX_LEVEL
): DetailedSkillDTO[] {
  const table: DetailedSkillDTO[] = []

  for (let level = 1; level <= maxLevel; level++) {
    const detail = MasterDataManager.getSkillDetail(skillId, level)
    if (detail) table.push(detail)
  }

  return table
}

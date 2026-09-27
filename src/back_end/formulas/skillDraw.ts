import { SKILL_CONFIG } from '../config/gameConfig'
import { pickWeightedDistinct, type RandomFn, type Weighted, defaultRng } from './rng'

/**
 * skillDraw — สูตรสุ่มการ์ดสกิลตอนเลเวลอัป 
 *
 * กติกาตาม requirement.md:
 * - ยื่นการ์ดให้เลือก 1 จาก 5 ใบ เลือกซ้ำสกิลเดิม = อัปเลเวลสกิลนั้น
 * - ตอนเริ่ม ทุกสกิลมีโอกาสออกเท่ากัน
 * - สกิลที่ถืออยู่แล้วและยังไม่ถึงเลเวลสูงสุด จะมีโอกาสออกมากขึ้น
 * - สกิลที่อยู่ category เดียวกับที่ถืออยู่ จะปรากฏบ่อยขึ้น
 */

/** สกิลที่มีสิทธิ์ถูกยื่นเป็นการ์ด (helper แปลงมาจาก skill + skill_type_mapping) */
export interface SkillCandidate {
  skillId: number
  /** รายการ skill_type_id ทั้งหมดของสกิลนี้ — ใช้เป็น "category" ในการถ่วงน้ำหนัก */
  categoryIds: readonly number[]
}

/** สกิลที่ผู้เล่นถืออยู่ในรอบการเล่นปัจจุบัน */
export interface OwnedSkill {
  skillId: number
  level: number
}

/**
 * Input: level - เลเวลปัจจุบันของสกิล
 * Process: ตรวจว่าสกิลนี้อัปต่อได้อีกหรือตันแล้ว
 * Output: การ์อัะเกรดต่อได้ไหม (boolean)
 */
export function canUpgrade(level: number): boolean {
  return level < SKILL_CONFIG.MAX_LEVEL
}

/**
 * Input: levelAfterUpgrade - เลเวลหลังอัป
 * Process: ตรวจว่าการอัปครั้งนี้พาสกิลมาถึงจุดแตกสายย่อยพอดีหรือไม่
 *
 * REQUEST (data_base) — ✅ ทำแล้ว: requirement.md ระบุว่าเลเวล 5 สกิลจะแตกเป็นสายย่อย 1-3 สาย
 * เคยขอตาราง `skill_branch { id, parent_skill_id, branch_skill_id }` และ method ดึงสายย่อย
 * → data_base เพิ่มตาราง skill_branch และ `MasterDataManager.skills.getBranches(skillId)` ให้แล้ว
 *   ฟังก์ชันนี้บอกว่า "ถึงจุดแตกสายแล้ว" ส่วนตัวเลือกสาย SkillService.chooseCard() คืนเป็น branchOptions
 *
 * Output: ถึงจุดที่ต้องให้เลือกสายแล้ว (boolean)
 */
export function needsBranchChoice(levelAfterUpgrade: number): boolean {
  return levelAfterUpgrade === SKILL_CONFIG.BRANCH_LEVEL
}

/**
 * Input: owned - สกิลที่ถืออยู่, candidates - สกิลทั้งหมดในระบบ
 * Process: รวบรวม category ทั้งหมดที่ผู้เล่นถืออยู่ เพื่อใช้ถ่วงน้ำหนักสกิลแนวเดียวกัน
 * Output: ส่งค่าออกมาเป็นประเภทสกิลทั้งหมดที่ผู้เล่นมี (skill_type_id ที่ผู้เล่นมีอยู่)
 */
export function collectOwnedCategories(
  owned: readonly OwnedSkill[],
  candidates: readonly SkillCandidate[]
): Set<number> {
  const ownedIds = new Set(owned.map((o) => o.skillId))
  const categories = new Set<number>()

  for (const candidate of candidates) {
    if (!ownedIds.has(candidate.skillId)) continue
    for (const categoryId of candidate.categoryIds) {
      categories.add(categoryId)
    }
  }

  return categories
}

/**
 * Input: candidate - สกิลที่กำลังพิจารณา, ownedLevel - เลเวลที่ถืออยู่ (undefined = ยังไม่มี),
 *        ownedCategories - category ที่ผู้เล่นถืออยู่
 * Process: คำนวณน้ำหนักของสกิลนี้ตามกติกาทั้ง 3 ข้อ
 *          - สกิลที่ตันแล้วได้น้ำหนัก 0 (ถูกคัดออกจากกอง)
 *          - สกิลที่ถืออยู่และยังอัปได้ คูณโบนัสอัปเกรด
 *          - สกิลที่ category ตรงกับของที่ถืออยู่ คูณโบนัสต่อ category ที่ตรง (จำกัดจำนวนชั้นโบนัสที่แสต็คได้)
 * Output: number (น้ำหนัก)
 */
export function calcSkillWeight(
  candidate: SkillCandidate,
  ownedLevel: number | undefined,
  ownedCategories: ReadonlySet<number>
): number {
  const isOwned = ownedLevel !== undefined

  if (isOwned && !canUpgrade(ownedLevel)) return 0

  let weight = SKILL_CONFIG.BASE_WEIGHT

  if (isOwned) {
    weight *= SKILL_CONFIG.OWNED_UPGRADE_MULTIPLIER
  }

  const matches = candidate.categoryIds.filter((c) => ownedCategories.has(c)).length
  const stacks = Math.min(matches, SKILL_CONFIG.MAX_CATEGORY_STACK)
  weight *= Math.pow(SKILL_CONFIG.SAME_CATEGORY_MULTIPLIER, stacks)

  return weight
}

/**
 * Input: candidates - สกิลทั้งหมดในระบบ, owned - สกิลที่ผู้เล่นถืออยู่
 * Process: สร้างกองสุ่มพร้อมน้ำหนักของทุกสกิลที่ยังมีสิทธิ์ออก
 * Output: สกิลที่ยังมีสิทธิ์ออก (value คือ skillId)
 */
export function buildSkillDrawPool(
  candidates: readonly SkillCandidate[],
  owned: readonly OwnedSkill[]
): Weighted<number>[] {
  const levelBySkillId = new Map(owned.map((o) => [o.skillId, o.level]))
  const ownedCategories = collectOwnedCategories(owned, candidates)

  return candidates
    .map((candidate) => ({
      value: candidate.skillId,
      weight: calcSkillWeight(candidate, levelBySkillId.get(candidate.skillId), ownedCategories),
    }))
    .filter((entry) => entry.weight > 0)
}

/**
 * Input: candidates - สกิลทั้งหมด, owned - สกิลที่ถืออยู่, count - จำนวนการ์ด (ค่าเริ่มต้นจาก config), rng - ตัวสุ่ม
 * Process: สร้างกองแล้วสุ่มการ์ดออกมาแบบไม่ซ้ำใบ
 * Output: รายการสกิล-skillId, อาจได้น้อยกว่า count ถ้าสกิลในระบบมีไม่พอ
 */
export function drawSkillCards(params: {
  candidates: readonly SkillCandidate[]
  owned: readonly OwnedSkill[]
  count?: number
  rng?: RandomFn
}): number[] {
  const { candidates, owned, count = SKILL_CONFIG.CARD_CHOICES, rng = defaultRng } = params
  const pool = buildSkillDrawPool(candidates, owned)
  return pickWeightedDistinct(pool, count, rng)
}

/**
 * Input: owned - สกิลที่ถืออยู่, chosenSkillId - สกิลที่ผู้เล่นเลือกจากการ์ด
 * Process: ถ้ามีอยู่แล้วให้อัปเลเวล (ไม่เกินเพดาน limit) ถ้ายังไม่มีให้เพิ่มเข้าที่เลเวล 1
 * Output: บันทึกสกิลที่ผู้เล่นเลือก (OwnedSkill[] ชุดใหม่)
 */
export function applySkillChoice(
  owned: readonly OwnedSkill[],
  chosenSkillId: number
): OwnedSkill[] {
  const existing = owned.find((o) => o.skillId === chosenSkillId)

  if (!existing) {
    return [...owned, { skillId: chosenSkillId, level: 1 }]
  }

  return owned.map((o) =>
    o.skillId === chosenSkillId
      ? { ...o, level: Math.min(SKILL_CONFIG.MAX_LEVEL, o.level + 1) }
      : o
  )
}

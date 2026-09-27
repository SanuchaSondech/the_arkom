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
  kind: 'skill'
  /** ข้อมูลสกิลที่เลเวล "หลังอัป" เพื่อให้ผู้เล่นเห็นค่าที่จะได้จริง */
  skill: DetailedSkillDTO
  /** เลเวลที่สกิลจะกลายเป็นถ้าเลือกใบนี้ */
  nextLevel: number
  /** true = ยังไม่เคยมีสกิลนี้ (การ์ดใหม่), false = การ์ดอัปเกรด */
  isNew: boolean
  /** true = การเลือกใบนี้จะพาไปหน้าจอเลือกสายย่อย */
  triggersBranch: boolean
}

/** ความสัมพันธ์สกิลแม่ ↔ สกิลสายย่อย จากตาราง skill_branch */
export interface BranchIndex {
  /** สกิลทุกตัวที่เป็น "สายย่อย" ของสกิลอื่น */
  branchIds: ReadonlySet<number>
  /** สกิลสายย่อย → สกิลแม่ */
  parentOf: ReadonlyMap<number, number>
}

/**
 * Input: ไม่มี
 * Process: ไล่ดึงสายย่อยของสกิลทุกตัวจาก master data มาทำเป็นดัชนี (เรียกตอนเปิดการ์ดเท่านั้น ไม่ใช่ทุกเฟรม)
 * Output: BranchIndex
 */
export function buildBranchIndex(): BranchIndex {
  const branchIds = new Set<number>()
  const parentOf = new Map<number, number>()
  for (const skill of MasterDataManager.skills.getAllRaw()) {
    for (const b of MasterDataManager.skills.getBranches(skill.id)) {
      branchIds.add(b.branch_skill_id)
      parentOf.set(b.branch_skill_id, b.parent_skill_id)
    }
  }
  return { branchIds, parentOf }
}

/**
 * Input: owned - สกิลที่ผู้เล่นถืออยู่
 * Process: รวบรวมสกิลที่มีสิทธิ์โผล่เป็นการ์ด พร้อม category (skill_type) สำหรับถ่วงน้ำหนัก
 *          ตัดออก 2 แบบ: (1) สกิลสายย่อยที่ยังไม่ได้ถือ — ได้มาจากการแตกสายเท่านั้น
 *          (2) สกิลแม่ที่ผู้เล่นแตกสายไปแล้ว — กลายร่างไปแล้ว ไม่ควรกลับมาเป็นการ์ดใหม่
 * Output: SkillCandidate[]
 */
export function buildSkillCandidates(owned: readonly OwnedSkill[] = []): SkillCandidate[] {
  const ownedIds = new Set(owned.map((o) => o.skillId))
  const { branchIds, parentOf } = buildBranchIndex()

  const branchedParents = new Set<number>()
  for (const id of ownedIds) {
    const parent = parentOf.get(id)
    if (parent !== undefined) branchedParents.add(parent)
  }

  return MasterDataManager.skills
    .getAllRaw()
    .filter((skill) => {
      if (branchIds.has(skill.id) && !ownedIds.has(skill.id)) return false
      if (branchedParents.has(skill.id)) return false
      return true
    })
    .map((skill) => {
      const categoryIds = (skill.skill_types && skill.skill_types.length > 0)
        ? skill.skill_types
            .map((name) => MasterDataManager.lookups.skillTypeByName(name)?.id)
            .filter((id): id is number => id !== undefined)
        : MasterDataManager.skills.getTypeMappings(skill.id)
            .map((m) => m.skill_type_id)
      return {
        skillId: skill.id,
        categoryIds,
      }
    })
}

/**
 * Input: owned - สกิลที่ผู้เล่นถืออยู่พร้อมเลเวล, count - จำนวนการ์ด, exclude - skillId ที่ห้ามโผล่, rng - ตัวสุ่ม
 * Process: สุ่มการ์ดตามกติกาถ่วงน้ำหนัก แล้วดึงข้อมูลสกิลที่ "เลเวลหลังอัป" มาประกอบเป็นการ์ด
 *          การ์ดที่หาข้อมูลสกิลไม่เจอจะถูกตัดทิ้งแทนการส่งการ์ดเปล่าไปให้ UI
 * Output: SkillCardDTO[]
 */
export function drawLevelUpCards(params: {
  owned: readonly OwnedSkill[]
  count?: number
  /** skillId ที่ไม่ต้องการให้โผล่ (เช่น การ์ดชุดก่อนตอนสุ่มใหม่) */
  exclude?: ReadonlySet<number>
  rng?: RandomFn
}): SkillCardDTO[] {
  const { owned, count = SKILL_CONFIG.CARD_CHOICES, exclude, rng = defaultRng } = params

  const levelBySkillId = new Map(owned.map((o) => [o.skillId, o.level]))
  const candidates = buildSkillCandidates(owned)
  const drawnIds = drawSkillCards({
    candidates: exclude && exclude.size > 0 ? candidates.filter((c) => !exclude.has(c.skillId)) : candidates,
    owned,
    count,
    rng,
  })

  const cards: SkillCardDTO[] = []

  for (const skillId of drawnIds) {
    const currentLevel = levelBySkillId.get(skillId)
    const nextLevel = currentLevel === undefined ? 1 : currentLevel + 1

    const skill = MasterDataManager.skills.get(skillId, nextLevel)
    if (!skill) continue

    cards.push({
      kind: 'skill',
      skill,
      nextLevel,
      isNew: currentLevel === undefined,
      triggersBranch: needsBranchChoice(nextLevel),
    })
  }

  return cards
}

/** ประเภทการ์ดสำรอง */
export type FallbackCardKind = 'heal' | 'gold'

/** การ์ดสำรองที่โผล่เมื่อสกิลไม่พอให้เลือก */
export interface FallbackCardDTO {
  kind: FallbackCardKind
  /** heal = เลือดที่จะได้คืน, gold = เงินที่จะได้ */
  amount: number
}

/** การ์ด 1 ใบในหน้าจอเลือกการ์ดตอนเลเวลอัป — เช็ก kind ก่อนใช้ */
export type LevelUpCardDTO = SkillCardDTO | FallbackCardDTO

/**
 * Input: maxHp - เลือดสูงสุดของผู้เล่น
 * Process: สร้างการ์ดสำรอง 2 ใบ: ฮีล FALLBACK_HEAL_PCT% ของเลือดสูงสุด และเงิน FALLBACK_GOLD
 *          (แบบเดียวกับ Vampire Survivors ที่ให้ไก่/เงินเมื่อไม่มีอะไรให้อัปแล้ว)
 * Output: FallbackCardDTO[]
 */
export function buildFallbackCards(maxHp: number): FallbackCardDTO[] {
  return [
    { kind: 'heal', amount: Math.max(1, Math.round((maxHp * SKILL_CONFIG.FALLBACK_HEAL_PCT) / 100)) },
    { kind: 'gold', amount: SKILL_CONFIG.FALLBACK_GOLD },
  ]
}

/**
 * Input: owned - สกิลที่ถืออยู่, chosenSkillId - สกิลที่ผู้เล่นเลือก
 * Process: อัปเลเวลสกิลเดิม หรือเพิ่มสกิลใหม่ที่เลเวล 1
 *          ผลลัพธ์เป็นชุดใหม่ ผู้เรียกต้องเอาไปเขียนกลับเข้า GameSessionManager เอง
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
    const detail = MasterDataManager.skills.get(skillId, level)
    if (detail) table.push(detail)
  }

  return table
}

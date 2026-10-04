import type { DetailedSkillDTO, SkillBranchMasterData } from '../../data_base/database_services'
import type { OwnedSkill, XpProgress } from '../formulas'
import type { FallbackCardDTO, FallbackCardKind, LevelUpCardDTO, SkillCardDTO } from '../helpers'

export type { OwnedSkill, SkillCardDTO, FallbackCardDTO, FallbackCardKind, LevelUpCardDTO }

/** ผลลัพธ์จากการเลือกการ์ดสกิล พร้อมตัวเลือกสายแยก (ถ้ามี) */
export interface ChooseCardResult {
  owned: OwnedSkill[]
  /** เลเวลของสกิลนี้หลังเลือก (เท่าเดิมถ้าตันแล้ว) */
  level: number
  /** ถ้าไม่ null = สกิลนี้ถึงจุดแตกสาย ให้ front_end แสดงหน้าเลือกสาย */
  branchOptions: SkillBranchMasterData[] | null
}

/** ผลลัพธ์จากการเลือกสายย่อย */
export interface ChooseBranchResult {
  owned: OwnedSkill[]
  /** สกิลใหม่ที่ถืออยู่แทนสกิลแม่ */
  skillId: number
  /** เลเวลของสกิลสายย่อย (เท่ากับเลเวลของสกิลแม่ตอนแตกสาย) */
  level: number
}

/** ผลลัพธ์จากการสุ่มการ์ดใหม่ */
export interface RerollResult {
  cards: LevelUpCardDTO[]
  /** สุ่มใหม่ฟรีได้อีกกี่ครั้งในรอบนี้ */
  rerollsLeft: number
}

/** ผลลัพธ์จากการไม่รับสกิล */
export interface SkipResult {
  /** EXP ที่ถูกหักครั้งนี้ */
  penalty: number
  /** ข้ามไปแล้วกี่ครั้งในรอบนี้ (รวมครั้งนี้) */
  skipsUsed: number
  /** EXP ที่ยังติดหนี้ (หักจากหลอดไม่พอ ส่วนที่เหลือต้องเก็บคืนก่อน) */
  xpDebt: number
  /** EXP ที่จะถูกหักถ้าข้ามอีกครั้ง (ไว้แสดงบนปุ่ม) */
  nextPenalty: number
  progress: XpProgress
}

/** ผลลัพธ์จากการเลือกการ์ดสำรอง */
export interface ChooseFallbackResult {
  kind: FallbackCardKind
  /** เลือดหรือเงินที่ได้ (ฮีล = ตัวเลขที่ขึ้นบนจอ จำนวนเต็ม ไม่เกินเลือดสูงสุด) */
  amount: number
  /** เลือดปัจจุบันหลังเลือก (จำนวนเต็มสำหรับแสดงผล) */
  hp: number
  /** เงินที่เก็บได้ในรอบนี้หลังเลือก */
  runGold: number
}

/**
 * ISkillService — บริการจัดการสกิลและหน้าจอเลือกการ์ดตอนเลเวลอัป
 *
 * ตัวละคร เลเวลสกิล และสเตตัสผู้เล่น back_end อ่านจาก GameSessionManager เอง
 */
export interface ISkillService {
  /**
   * Input: ไม่มี
   * Process: อ่านสกิลที่ผู้เล่นถืออยู่จาก GameSessionManager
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
   * Input: ไม่มี
   * Process: สุ่มการ์ดสกิลจากสกิลที่ถืออยู่ใน session ตามกติกาถ่วงน้ำหนัก พร้อมข้อมูลเลเวลหลังอัป
   *          ถ้าได้การ์ดสกิลไม่ครบ 5 ใบ (เช่น ทุกสกิลเต็มแล้ว) เติมการ์ดสำรองในช่องที่เหลือ: "ฮีล" ก่อน แล้ว "เงิน"
   *          (สกิล 4 ใบ → +ฮีล, สกิล 3 ใบหรือน้อยกว่า → +ฮีล +เงิน) ไม่เกิน 5 ใบ และไม่มีทางได้หน้าจอการ์ดว่าง
   *          ชุดนี้ถูกจำไว้จนกว่าผู้เล่นจะเลือก/ข้าม — เรียกซ้ำระหว่างนั้นได้ชุดเดิม (ไม่นับเป็นการสุ่มใหม่)
   * Output: LevelUpCardDTO[] — เช็ก card.kind: 'skill' → chooseCard(), 'heal' / 'gold' → chooseFallback()
   */
  drawCards(): LevelUpCardDTO[]

  /**
   * Input: ไม่มี
   * Process: จำนวนครั้งที่ยังสุ่มการ์ดใหม่ได้ฟรีในรอบนี้ (ฟรี 2 ครั้งต่อรอบ)
   * Output: number
   */
  getRerollsLeft(): number

  /**
   * Input: ไม่มี
   * Process: ใช้สิทธิ์สุ่มใหม่ 1 ครั้ง แล้วสุ่มการ์ดชุดใหม่ที่ไม่ซ้ำชุดก่อน
   *          (ถ้าสกิลที่เหลือไม่พอ จะเติมจากชุดเดิม แล้วค่อยเติมการ์ดสำรอง)
   * Output: RerollResult | null (null = สิทธิ์สุ่มใหม่หมดแล้ว หรือไม่มีหน้าการ์ดค้างอยู่ — ชุดการ์ดเดิมยังใช้ได้)
   */
  rerollCards(): RerollResult | null

  /**
   * Input: ไม่มี
   * Process: EXP ที่จะถูกหักถ้ากดไม่รับสกิลตอนนี้ (ไว้แสดงบนปุ่มก่อนกด)
   * Output: number
   */
  getSkipPenalty(): number

  /**
   * Input: ไม่มี
   * Process: ไม่รับสกิลรอบนี้ — ครั้งที่ n หัก EXP need(L) × 20% × n (สูงสุด 100%)
   *          หักจากหลอดปัจจุบันก่อน ถ้าไม่พอ ส่วนที่เหลือกลายเป็นหนี้ที่ต้องเก็บคืนก่อน EXP ใหม่จะเข้าหลอด
   *          ไม่มีการลดเลเวล
   * Output: SkipResult | null (null = ไม่มีหน้าการ์ดค้างอยู่ เช่น กดซ้ำ)
   */
  skipCards(): SkipResult | null

  /**
   * Input: kind - การ์ดสำรองที่เลือก ('heal' | 'gold')
   * Process: heal → ฮีลเลือดให้เลย (ไม่เกินเลือดสูงสุด), gold → บวกเงินระหว่างรอบ
   *          ใช้ได้เฉพาะการ์ดสำรองที่อยู่ในชุดที่ยื่นให้ เลือกแล้วชุดนั้นปิดทันที
   * Output: ChooseFallbackResult | null (null = ไม่ได้ยื่นการ์ดนี้ให้ หรือเลือกไปแล้ว)
   */
  chooseFallback(kind: FallbackCardKind): ChooseFallbackResult | null

  /**
   * Input: skillId - สกิลที่ผู้เล่นเลือกจากการ์ด
   * Process: อัปเลเวลหรือเพิ่มสกิลใหม่ (ไม่เกินเลเวลสูงสุด) แล้วเขียนกลับเข้า session
   *          ถ้าเลเวลใหม่ถึงจุดแตกสายและสกิลมีสายย่อย จะคืนตัวเลือกสายมาด้วย
   *          ใช้ได้เฉพาะสกิลที่อยู่ในชุดการ์ดที่ยื่นให้ เลือกแล้วชุดนั้นปิดทันที
   * Output: ChooseCardResult | null (null = ไม่ได้ยื่นการ์ดนี้ให้ หรือเลือกไปแล้ว เช่น ดับเบิลคลิก)
   */
  chooseCard(skillId: number): ChooseCardResult | null

  /**
   * Input: parentSkillId - สกิลที่เพิ่งถึงเลเวลแตกสาย, branchSkillId - สายย่อยที่ผู้เล่นเลือก (จาก branchOptions)
   * Process: สกิลแม่ "กลายร่าง" เป็นสกิลสายย่อยที่เลเวลเดิม แล้วอัปต่อได้ถึงเลเวลสูงสุดตามปกติ
   *          เช่น มีดหมอ Lv.5 → มีดหมอเพลิง Lv.5 → เลเวลอัปครั้งต่อไป Lv.6
   *          หลังแตกสาย สกิลแม่และสายย่อยอื่นจะไม่โผล่เป็นการ์ดอีก
   * Output: ChooseBranchResult | null (null = สกิลแม่ยังไม่ถึงเลเวลแตกสาย หรือสายนี้ไม่ใช่ของสกิลแม่)
   */
  chooseBranch(parentSkillId: number, branchSkillId: number): ChooseBranchResult | null

  /**
   * Input: skillId - สกิลที่ถืออยู่
   * Process: คำนวณคูลดาวน์จริงจากเลเวลสกิลและสเตตัสใน session รวมโบนัสจากความสามารถเฉพาะตัว
   * Output: คูลดาวน์ของสกิล (0 เมื่อยังไม่มีสกิลนี้)
   */
  getInterval(skillId: number): number

  /**
   * Input: deltaSec - เวลาตั้งแต่เฟรมก่อน (วินาที) — เรียกทุกเฟรมตอนเกมกำลังเล่น (ไม่ต้องเรียกตอนหยุดเกม)
   * Process: นับคูลดาวน์ของทุกสกิลที่ถืออยู่ สกิลที่หมดคูลดาวน์แล้วถูกคืนมาให้ยิง และเริ่มนับรอบใหม่ทันที
   *          สกิลที่เพิ่งได้มาพร้อมยิงทันที เวลาที่เหลือถูกบันทึกไปกับ checkpoint
   * Output: readonly number[] — skillId ที่ต้องยิงในเฟรมนี้ (array ใช้ซ้ำทุกเฟรม อ่านให้เสร็จในเฟรมนั้น)
   */
  tickCooldowns(deltaSec: number): readonly number[]

  /**
   * Input: skillId - สกิลที่ถืออยู่
   * Process: เวลาที่เหลือก่อนสกิลนี้ยิงครั้งถัดไป สำหรับวาดวงคูลดาวน์บน HUD
   * Output: วินาที (0 = พร้อมยิง หรือยังไม่เคยนับ)
   */
  getCooldownRemaining(skillId: number): number

  /**
   * Input: skillId - สกิล, level - เลเวล (ไม่ส่ง = เลเวลที่ถืออยู่ใน session)
   * Process: ดึงข้อมูลสกิลฉบับเต็มสำหรับวาด HUD หรือสร้างกระสุน
   * Output: DetailedSkillDTO | null
   */
  getSkill(skillId: number, level?: number): DetailedSkillDTO | null

  /**
   * Input: skillId - หมายเลขสกิล
   * Process: ดึงข้อมูลสกิลทุกเลเวล (1 ถึงเลเวลสูงสุด) สำหรับหน้าดูรายละเอียด/เทียบค่าแต่ละเลเวล
   * Output: DetailedSkillDTO[] (เฉพาะเลเวลที่มีข้อมูล)
   */
  getSkillLevels(skillId: number): DetailedSkillDTO[]

  /**
   * Input: skillId - หมายเลขสกิล
   * Process: ดึงตัวเลือกสายแยก (branches) ของสกิลนี้
   * Output: SkillBranchMasterData[] (คืน [] ถ้าไม่มีสายแยก)
   */
  getBranchOptions(skillId: number): SkillBranchMasterData[]
}

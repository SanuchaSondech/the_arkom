import type { DetailedItemDTO } from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'
import type { FallbackCardDTO, FallbackCardKind, LevelUpCardDTO } from '../helpers'

/**
 * PendingChoices — ตัวเลือกที่ back_end ยื่นให้ผู้เล่นแล้ว และกำลังรอให้ผู้เล่นเลือก
 *
 * ใช้ตรวจว่าสิ่งที่ front_end ส่งกลับมา "เป็นของที่ยื่นให้จริง" และ "ยังไม่ได้เลือกไปแล้ว"
 * กันกดซ้ำ (ดับเบิลคลิกการ์ด = อัป 2 เลเวล) และกันเลือกของที่ไม่ได้อยู่ในตัวเลือก
 * เลือกเสร็จแล้วตัวเลือกชุดนั้นถูกล้างทันที เรียกซ้ำจึงได้ null
 *
 * ไม่ได้บันทึกลงเซฟ: โหลดเซฟกลับมาตอนอยู่หน้าเลือก ระบบจะสุ่มชุดใหม่ให้เมื่อเปิดหน้านั้นอีกครั้ง
 */

let levelUpCards: LevelUpCardDTO[] | null = null
let chestType: ChestType | null = null
let chestItems: DetailedItemDTO[] | null = null

export const PendingChoices = {
  /**
   * Input: cards - การ์ดชุดที่เพิ่งยื่นให้ผู้เล่น
   * Process: จำไว้เป็นชุดที่รอเลือก (แทนชุดเดิม ถ้ามี)
   * Output: void
   */
  setLevelUpCards(cards: LevelUpCardDTO[]): void {
    levelUpCards = cards
  },

  /**
   * Input: ไม่มี
   * Process: คืนการ์ดชุดที่ยังรอเลือกอยู่
   * Output: readonly LevelUpCardDTO[] | null (null = ไม่มีหน้าการ์ดค้างอยู่)
   */
  getLevelUpCards(): readonly LevelUpCardDTO[] | null {
    return levelUpCards
  },

  /**
   * Input: skillId - สกิลที่ผู้เล่นกดเลือก
   * Process: ตรวจว่าชุดที่รอเลือกมีการ์ดสกิลนี้อยู่จริง
   * Output: boolean
   */
  hasSkillCard(skillId: number): boolean {
    return levelUpCards?.some((c) => c.kind === 'skill' && c.skill.id === skillId) ?? false
  },

  /**
   * Input: kind - การ์ดสำรองที่ผู้เล่นกดเลือก
   * Process: หาการ์ดสำรองชนิดนี้ในชุดที่รอเลือก (ใช้จำนวนตามที่ผู้เล่นเห็นบนการ์ด)
   * Output: FallbackCardDTO | undefined (undefined = ไม่ได้ยื่นการ์ดนี้ให้)
   */
  findFallback(kind: FallbackCardKind): FallbackCardDTO | undefined {
    return levelUpCards?.find((c): c is FallbackCardDTO => c.kind === kind)
  },

  /**
   * Input: ไม่มี
   * Process: ล้างการ์ดชุดที่รอเลือก (เรียกหลังผู้เล่นเลือกหรือข้ามแล้ว)
   * Output: void
   */
  clearLevelUp(): void {
    levelUpCards = null
  },

  /**
   * Input: type - ประเภทหีบ, items - ไอเทมที่ยื่นให้เลือก
   * Process: จำไว้เป็นหีบที่รอเลือก
   * Output: void
   */
  setChest(type: ChestType, items: DetailedItemDTO[]): void {
    chestType = type
    chestItems = items
  },

  /**
   * Input: type - ประเภทหีบที่กำลังจะเปิด
   * Process: คืนไอเทมของหีบประเภทนี้ที่ยังรอเลือกอยู่ (เปิดซ้ำก่อนเลือก = ได้ชุดเดิม ไม่สุ่มใหม่)
   * Output: readonly DetailedItemDTO[] | null
   */
  getChest(type: ChestType): readonly DetailedItemDTO[] | null {
    return chestType === type ? chestItems : null
  },

  /**
   * Input: itemId - ไอเทมที่ผู้เล่นกดเลือก
   * Process: ตรวจว่าหีบที่รอเลือกมีไอเทมนี้อยู่จริง
   * Output: boolean
   */
  hasChestItem(itemId: number): boolean {
    return chestItems?.some((i) => i.id === itemId) ?? false
  },

  /**
   * Input: ไม่มี
   * Process: ล้างหีบที่รอเลือก (เรียกหลังผู้เล่นเลือกไอเทมแล้ว)
   * Output: void
   */
  clearChest(): void {
    chestType = null
    chestItems = null
  },

  /**
   * Input: ไม่มี
   * Process: ล้างทุกตัวเลือกที่ค้าง (เริ่มรอบใหม่ / จบรอบ / โหลดเซฟ)
   * Output: void
   */
  clear(): void {
    PendingChoices.clearLevelUp()
    PendingChoices.clearChest()
  },
}

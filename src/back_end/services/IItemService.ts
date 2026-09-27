import type { CharacterStats } from '../../types'
import type { DetailedItemDTO } from '../../data_base/database_services'
import { ChestType } from '../config/gameConfig'

/** ส่งออกเป็นค่า เพื่อให้ front_end ใช้ ChestType.BOSS ได้โดยไม่ต้อง import config */
export { ChestType }

/** ผลลัพธ์หลังผู้เล่นเก็บไอเทม */
export interface TakeItemResult {
  /** ไอเทมทั้งหมดในกระเป๋าหลังเก็บ */
  itemIds: number[]
  /** สเตตัสใหม่หลังรวมไอเทมชิ้นนี้แล้ว พร้อมอัปเดต UI (null = ยังไม่มี session) */
  stats: CharacterStats | null
}

/**
 * IItemService — บริการหีบสมบัติและไอเทมที่ถืออยู่
 */
export interface IItemService {
  /**
   * Input: chestType - ประเภทหีบ
   * Process: สุ่มตัวเลือกไอเทมตามช่วงความหายากของหีบ โดยใช้ luck ของผู้เล่นใน session
   *          (หีบธรรมดา 5 ใบ F-C, หีบหัวหน้า 5 ใบ D-A, หีบบอส 3 ใบ S)
   *          หีบถูกจำไว้จนกว่าผู้เล่นจะเลือก — เปิดหีบประเภทเดิมซ้ำระหว่างนั้นได้ชุดเดิม
   * Output: DetailedItemDTO[] — ผู้เล่นเลือก 1 ชิ้นจากรายการนี้
   */
  openChest(chestType: ChestType): DetailedItemDTO[]

  /**
   * Input: itemId - ไอเทมที่ผู้เล่นเลือก
   * Process: เพิ่มเข้ากระเป๋าใน session → คำนวณสเตตัสใหม่ทันที
   *          → ถ้าเลือดสูงสุดลดลงต่ำกว่าเลือดปัจจุบัน จะบีบเลือดลงตาม
   *          ใช้ได้เฉพาะไอเทมในหีบที่เปิดให้ เลือกแล้วหีบนั้นปิดทันที
   * Output: TakeItemResult | null (null = ไอเทมนี้ไม่อยู่ในหีบ หรือเลือกไปแล้ว เช่น ดับเบิลคลิก)
   */
  takeItem(itemId: number): TakeItemResult | null

  /**
   * Input: ไม่มี
   * Process: อ่านไอเทมที่ถืออยู่ในรอบการเล่นปัจจุบัน
   * Output: number[]
   */
  getInventory(): number[]

  /**
   * Input: ไม่มี
   * Process: ดึงไอเทมที่ถืออยู่แบบข้อมูลสำหรับวาดหน้ากระเป๋า
   * Output: DetailedItemDTO[]
   */
  getInventoryDetails(): DetailedItemDTO[]
}

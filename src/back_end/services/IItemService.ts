import type { DetailedItemDTO } from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'

export type { ChestType }

/**
 * IItemService — บริการหีบสมบัติและไอเทมที่ถืออยู่
 */
export interface IItemService {
  /**
   * Input: chestType - ประเภทหีบ, luck - ค่าโชคของผู้เล่น
   * Process: สุ่มตัวเลือกไอเทมตามช่วงความหายากของหีบประเภทนั้น
   *          (หีบธรรมดา 5 ใบ F-C, หีบหัวหน้า 5 ใบ D-A, หีบบอส 3 ใบ S)
   * Output: DetailedItemDTO[] — ผู้เล่นเลือก 1 ชิ้นจากรายการนี้
   */
  openChest(chestType: ChestType, luck: number): DetailedItemDTO[]

  /**
   * Input: itemId - ไอเทมที่ผู้เล่นเลือก
   * Process: เพิ่มเข้ากระเป๋าใน GameSessionManager
   * Output: number[] (รายการไอเทมหลังเพิ่ม)
   */
  takeItem(itemId: number): number[]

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

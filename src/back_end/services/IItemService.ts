import type { DetailedItemDTO } from '../../types'

/**
 * 🎒 IItemService — Interface สัญญาบริการจัดการและประกอบข้อมูลไอเทมแบบละเอียด (Spring Boot Style Contract)
 */
export interface IItemService {
  /**
   * Input: itemId - หมายเลข ID ของไอเทม
   * Process: อ่าน Master Data ของไอเทม ความหายาก หมวดหมู่ และเอฟเฟกต์/บัฟสเตตัส มาประกอบเป็น DTO ชุดเดียวครบวงจร
   * Output: DetailedItemDTO | null (ข้อมูลไอเทมครบถ้วน หรือ null ถ้าไม่พบไอเทม)
   */
  getItemDetail(itemId: number): DetailedItemDTO | null

  /**
   * Input: ไม่มี
   * Process: ดึงไอเทมทั้งหมดในเกมมาประกอบข้อมูลความหายาก หมวดหมู่ และเอฟเฟกต์บัฟ
   * Output: DetailedItemDTO[] (รายการไอเทมทั้งหมดในเกมแบบละเอียด)
   */
  getAllItemDetails(): DetailedItemDTO[]
}

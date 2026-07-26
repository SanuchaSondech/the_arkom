import type { MapMasterData } from '../../data_base/database_services'

export interface MapSelectableDTO extends MapMasterData {
  isUnlocked: boolean
  canEnter: boolean
}

/**
 * 🗺️ IMapService — Interface สัญญาบริการจัดการแมพ/แผนที่ (Spring Boot Style Contract)
 */
export interface IMapService {
  /**
   * Input: ไม่มี
   * Process: อ่าน Master Data ของแผนที่ทั้งหมด และตรวจสอบสถานะการปลดล็อกจาก LocalStorage Save
   * Output: MapSelectableDTO[] (รายการแผนที่พร้อมสถานะปลดล็อกและสิทธิ์เข้าเล่น)
   */
  getSelectableMaps(): MapSelectableDTO[]

  /**
   * Input: mapId - หมายเลข ID ของแผนที่ที่ต้องการตรวจสอบ
   * Process: ตรวจสอบว่า mapId นี้ถูกปลดล็อกใน Save Data ของผู้เล่นแล้วหรือไม่
   * Output: boolean (true = เข้าเล่นได้, false = ยังไม่ปลดล็อก)
   */
  canEnterMap(mapId: number): boolean
}

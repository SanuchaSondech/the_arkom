import type { MapMasterData } from '../../data_base/database_services'

export interface MapSelectableDTO extends MapMasterData {
  isUnlocked: boolean
  canEnter: boolean
}

/**
 * 🗺️ IMapService — Interface สัญญาบริการจัดการแมพ (Spring Boot Style Contract)
 */
export interface IMapService {
  /** ดึงรายชื่อแมพทั้งหมดพร้อมข้อมูลการปลดล็อกสำหรับแสดงผลหน้าเลือกแมพ */
  getSelectableMaps(): MapSelectableDTO[]
  /** ตรวจสอบว่าผู้เล่นสามารถเข้าเล่นแมพนี้ได้หรือไม่ */
  canEnterMap(mapId: number): boolean
}

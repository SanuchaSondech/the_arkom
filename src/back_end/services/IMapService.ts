import type { MapMasterData } from '../../data_base/database_services'

/**
 * แผนที่พร้อมสถานะสิทธิ์เข้าเล่น
 *
 * REQUEST (data_base): quest.md ต้องการข้อมูลพรีวิวด่านในหน้าเลือกแมพ (จำนวน wave, บอส, ผีที่จะเจอ)
 * แต่ตาราง wave ยังไม่มีช่องบอกว่าเป็นของแมพไหน ทุกแมพจึงใช้ wave ชุดเดียวกัน
 * → ขอเพิ่ม `map_id int [ref: > map.id]` ในตาราง wave (และใน waves.json)
 *   แล้ว back_end จะเพิ่ม preview ลงใน MapSelectableDTO ได้โดยไม่ต้องเปลี่ยนชื่อเมธอด
 */
export interface MapSelectableDTO extends MapMasterData {
  isUnlocked: boolean
  canEnter: boolean
}

/**
 * IMapService — บริการจัดการแผนที่และขอบเขตฉาก
 */
export interface IMapService {
  /**
   * Input: ไม่มี
   * Process: รวมแผนที่ทั้งหมดกับสถานะปลดล็อกจากเซฟถาวร
   * Output: MapSelectableDTO[]
   */
  getSelectableMaps(): MapSelectableDTO[]

  /**
   * Input: mapId - แผนที่ที่ต้องการตรวจ
   * Process: ตรวจสิทธิ์เข้าเล่นจากเซฟถาวร
   * Output: boolean
   */
  canEnterMap(mapId: number): boolean

  /**
   * Input: mapId - แผนที่ (ไม่ส่ง = แผนที่ของรอบที่กำลังเล่น)
   * Process: ดึงขนาดขอบเขตของแผนที่สำหรับตั้งค่า world bounds และกรอบกล้อง
   * Output: { width, height } (คืนค่าเริ่มต้นถ้าหาแผนที่ไม่เจอ เพื่อให้ฉากยังเปิดได้)
   */
  getMapBounds(mapId?: number): { width: number; height: number }

  /**
   * Input: x, y - พิกัดที่ต้องการ
   * Process: บีบพิกัดให้อยู่ในขอบเขตแผนที่ของรอบที่กำลังเล่น ตาม requirement ที่ผู้เล่นออกนอกขอบไม่ได้
   * Output: { x, y } ที่อยู่ในขอบเขตแน่นอน
   */
  clampToMap(x: number, y: number): { x: number; y: number }
}

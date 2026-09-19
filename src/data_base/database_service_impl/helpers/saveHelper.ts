/**
 * 💾 saveHelper — ฟังก์ชันช่วยเหลือสำหรับจัดการข้อมูลเซฟถาวร (ป้องกันข้อมูลซ้ำซ้อน)
 */

/**
 * Input: list - รายการ ID ที่มีอยู่, id - หมายเลข ID ที่ต้องการเพิ่ม
 * Process: ตรวจสอบว่ามี id อยู่ใน list หรือไม่ หากยังไม่มีจะ push เข้า list
 * Output: boolean (true = เพิ่มสำเร็จ, false = มี id นี้อยู่แล้ว)
 */
export function addUniqueId(list: number[], id: number): boolean {
  if (list.includes(id)) {
    return false
  }
  list.push(id)
  return true
}

/**
 * Input: list - รายการ ID ที่มีอยู่, id - หมายเลข ID ที่ต้องการตรวจ
 * Process: ตรวจสอบความมีอยู่ของ id ใน list
 * Output: boolean (true = มีอยู่, false = ไม่มี)
 */
export function hasId(list: number[], id: number): boolean {
  return list.includes(id)
}

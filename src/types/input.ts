/**
 * 🎮 InputState — โครงสร้างสถานะ Input รวมของเกม (Zero-GC Reused Object)
 * 
 * ความหมาย: ค่าการควบคุมที่ถูกประมวลผลให้เหลือ Action กลาง ไม่ขึ้นกับอุปกรณ์ (Keyboard, Gamepad, Touch)
 * การนำไปใช้: InputManager คืนค่าออบเจกต์เดิมทุกเฟรมเพื่อให้ Scene/Player นำไปใช้อัปเดตการเคลื่อนที่และคำสั่ง
 */
export interface InputState {
  /** ทิศทางแนวนอน (-1 = ซ้าย, 1 = ขวา, 0 = หยุด) */
  moveX: number
  /** ทิศทางแนวตั้ง (-1 = ขึ้น, 1 = ลง, 0 = หยุด) */
  moveY: number
  /** กดโจมตีด้วยตนเองในเฟรมนี้หรือไม่ (เช่น ปุ่ม J, Space) */
  isAttackPressed: boolean
  /** กดเปิด/ปิด Auto Attack หรือไม่ (ปุ่ม T) */
  isToggleAutoAttackPressed: boolean
  /** กดพักเกมหรือไม่ (Esc, P) */
  isPausePressed: boolean
  /** กดสลับ Debug Hitbox หรือไม่ (ปุ่ม B) */
  isDebugHitboxPressed: boolean
  /** กดทดสอบโดนดาเมจปกติหรือไม่ (ปุ่ม H) */
  isDebugNormalHitPressed: boolean
  /** กดทดสอบโดนดาเมจคริติคอลหรือไม่ (ปุ่ม C) */
  isDebugCritHitPressed: boolean
  /** กดสปอนศัตรูทดสอบหรือไม่ (ปุ่ม N) */
  isSpawnEnemyPressed?: boolean
  /** กดเปิด/ปิดเวฟสปอนหรือไม่ (ปุ่ม K) */
  isToggleWavePressed?: boolean
  /** พิกัด Pointer ใน World พิกเซล (ถ้ามีการคลิก/แตะ) */
  pointerWorldX?: number
  pointerWorldY?: number
  /** มีการคลิก/แตะหน้าจอเพื่อโจมตีในเฟรมนี้หรือไม่ */
  isPointerDown: boolean
}


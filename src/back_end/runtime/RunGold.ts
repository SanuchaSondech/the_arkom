import { SaveManager } from '../../data_base/database_services'

/**
 * RunGold — เงินที่เก็บได้ระหว่างรอบ
 *
 * ไม่เขียนดิสก์ทุกครั้งที่ผีตาย (localStorage ช้า) — สะสมไว้แล้วบันทึกทีเดียวตอนเซฟหรือจบรอบ
 *
 * session ยังไม่มีช่องเก็บเงินระหว่างรอบ (ขอ data_base ไว้ใน DB_REQUESTS.md ข้อ 4)
 * เงินไม่หาย เพราะทุกครั้งที่เซฟจะบันทึก pending ลงเซฟถาวรไปด้วย
 * แต่กด "เล่นต่อ" แล้วยอดรวมเริ่มจาก 0 (HUD และโบนัสชนะคิดจากเงินหลังโหลดเซฟเท่านั้น)
 */

/** เงินที่เก็บได้ในรอบนี้ แต่ยังไม่ได้บันทึกลงเซฟถาวร */
let pending = 0
/** เงินที่เก็บได้ทั้งหมดในรอบนี้ (ใช้แสดงบน HUD และคิดโบนัสตอนจบรอบ) */
let total = 0

export const RunGold = {
  /**
   * Input: amount - เงินที่เพิ่งได้
   * Process: สะสมไว้ก่อน จะถูกบันทึกจริงตอน flush()
   * Output: void
   */
  add(amount: number): void {
    if (amount <= 0) return
    pending += amount
    total += amount
  },

  /**
   * Input: ไม่มี
   * Process: คืนเงินทั้งหมดที่เก็บได้ในรอบนี้ (รวมส่วนที่บันทึกไปแล้ว)
   * Output: number
   */
  getTotal(): number {
    return total
  },

  /**
   * Input: extra - เงินโบนัสที่จะบันทึกไปพร้อมกัน (ค่าเริ่มต้น 0)
   * Process: บันทึกเงินที่ค้างอยู่ + โบนัส ลงเซฟถาวรครั้งเดียว
   * Output: number (จำนวนที่เพิ่งบันทึก)
   */
  flush(extra: number = 0): number {
    const amount = pending + Math.max(0, extra)
    pending = 0
    if (amount > 0) SaveManager.addGold(amount)
    return amount
  },

  /**
   * Input: ไม่มี
   * Process: รีเซ็ตยอดเงินของรอบ (เงินที่ยังไม่ flush จะหายไป — ผู้เรียกต้อง flush ก่อนถ้าต้องการเก็บ)
   * Output: void
   */
  clear(): void {
    pending = 0
    total = 0
  },

  /**
   * Input: amount - ยอดเงินสะสมในรอบ
   * Process: คืนค่ายอดเงินรอบจาก Session / Snapshot
   * Output: void
   */
  restore(amount: number): void {
    pending = 0
    total = Math.max(0, amount)
  },
}

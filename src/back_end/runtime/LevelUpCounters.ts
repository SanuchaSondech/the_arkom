/**
 * LevelUpCounters — ตัวนับของหน้าจอเลเวลอัปในรอบนี้: สุ่มใหม่ (Reroll), ไม่รับสกิล (Skip), หนี้ EXP
 *
 * session ยังไม่มีช่องเก็บ (ขอ data_base ไว้ใน DB_REQUESTS.md ข้อ 4)
 * จึงเก็บไว้ฝั่งนี้ก่อน: ปิดเกมแล้วกด "เล่นต่อ" จำนวนครั้งและหนี้ EXP จะรีเซ็ต
 */

let rerollsUsed = 0
let skipsUsed = 0
/** EXP ที่ติดหนี้จากการข้าม (session บีบ XP ต่ำสุด 0 จึงเก็บส่วนที่ติดลบไว้ที่นี่) */
let xpDebt = 0

export const LevelUpCounters = {
  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนครั้งที่สุ่มการ์ดใหม่ไปแล้วในรอบนี้
   * Output: number
   */
  getRerollsUsed(): number {
    return rerollsUsed
  },

  /**
   * Input: ไม่มี
   * Process: นับการสุ่มการ์ดใหม่เพิ่ม 1 ครั้ง
   * Output: void
   */
  addReroll(): void {
    rerollsUsed++
  },

  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนครั้งที่ไม่รับสกิลไปแล้วในรอบนี้
   * Output: number
   */
  getSkipsUsed(): number {
    return skipsUsed
  },

  /**
   * Input: ไม่มี
   * Process: นับการไม่รับสกิลเพิ่ม 1 ครั้ง
   * Output: void
   */
  addSkip(): void {
    skipsUsed++
  },

  /**
   * Input: ไม่มี
   * Process: อ่าน EXP ที่ยังติดหนี้จากการไม่รับสกิล (ต้องเก็บคืนก่อน EXP ใหม่จะเข้าหลอด)
   * Output: number (0 = ไม่มีหนี้)
   */
  getXpDebt(): number {
    return xpDebt
  },

  /**
   * Input: amount - EXP ที่จะเพิ่มเป็นหนี้ (บวก) หรือจ่ายคืน (ลบ)
   * Process: ปรับยอดหนี้ ไม่ให้ต่ำกว่า 0
   * Output: void
   */
  addXpDebt(amount: number): void {
    xpDebt = Math.max(0, xpDebt + amount)
  },

  /**
   * Input: ไม่มี
   * Process: รีเซ็ตตัวนับทั้งหมด
   * Output: void
   */
  clear(): void {
    rerollsUsed = 0
    skipsUsed = 0
    xpDebt = 0
  },

  /**
   * Input: rerolls - จำนวนครั้งสุ่มใหม่, skips - จำนวนครั้งกดข้าม, debt - หนี้ EXP (ถ้ามี)
   * Process: คืนค่าตัวนับจาก Session / Snapshot
   * Output: void
   */
  restore(rerolls: number, skips: number, debt: number = 0): void {
    rerollsUsed = Math.max(0, rerolls)
    skipsUsed = Math.max(0, skips)
    xpDebt = Math.max(0, debt)
  },
}

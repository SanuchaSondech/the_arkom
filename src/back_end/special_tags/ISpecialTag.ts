import {
  SpecialTagTrigger,
  type SpecialTagContext,
  type SpecialTagExecutionSummary,
} from '../../types'

export { SpecialTagTrigger }
export type { SpecialTagContext, SpecialTagExecutionSummary }

/**
 * ผลสรุปของ tag ฝั่ง back_end — ต่อยอดจาก SpecialTagExecutionSummary ใน types/
 * (types/ แก้ไม่ได้ จึงเพิ่มช่องที่สูตรดาเมจต้องใช้ไว้ตรงนี้แทน)
 */
export interface TagSummary extends SpecialTagExecutionSummary {
  /**
   * ON_HIT: % ที่ tag เพิ่มเข้ากลุ่ม "เราตีแรงขึ้น" ของสูตรดาเมจ (20 = +20%)
   * tag ตอนตีโดนต้องเพิ่มดาเมจผ่านช่องนี้ ไม่ใช่แก้ finalDamage ตรงๆ
   * เพื่อให้ผ่านคริและ defense เหมือนดาเมจปกติ
   */
  bonusDamagePct: number
}

/** สัญญาการทำงานของความสามารถพิเศษไอเทมแต่ละชิ้น (1 tag ต่อ 1 ไฟล์) */
export interface ISpecialTagHandler {
  readonly tag: string
  readonly name: string
  readonly supportedTriggers: readonly SpecialTagTrigger[]

  /**
   * Input: trigger - เหตุการณ์, context - บริบท, currentSummary - สถานะผลลัพธ์สะสม
   * Process: ตรวจสอบและดัดแปลงค่าสรุป (Pipeline)
   *          ON_HIT  → เพิ่ม bonusDamagePct (context.damage ยังเป็น 0 เพราะดาเมจคิดหลัง tag)
   *          ON_HURT → แก้ finalDamage ที่กำลังจะเข้าตัวผู้เล่นได้โดยตรง
   * Output: void (แก้ค่าใน currentSummary โดยตรง)
   */
  execute(
    trigger: SpecialTagTrigger,
    context: SpecialTagContext,
    currentSummary: TagSummary
  ): void
}

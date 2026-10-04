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
  /** เลือดที่ tag ให้ผู้เล่นคืน (back_end ฮีลให้เอง ไม่เกินเลือดสูงสุด) — ใช้ได้ทุกจังหวะ */
  heal: number
  /** เงินที่ tag ให้เพิ่ม (นับเป็นเงินระหว่างรอบ) — ใช้ได้ทุกจังหวะ */
  bonusGold: number
}

/** สัญญาการทำงานของความสามารถพิเศษไอเทมแต่ละชิ้น (1 tag ต่อ 1 ไฟล์) */
export interface ISpecialTagHandler {
  readonly tag: string
  readonly name: string
  readonly supportedTriggers: readonly SpecialTagTrigger[]

  /**
   * Input: trigger - เหตุการณ์, context - บริบท, currentSummary - สถานะผลลัพธ์สะสม
   * Process: ตรวจสอบและดัดแปลงค่าสรุป (Pipeline) — back_end เรียกตามจังหวะนี้:
   *          ON_HIT        ผู้เล่นตีโดน     → เพิ่ม bonusDamagePct (context.damage เป็น 0 เพราะดาเมจคิดหลัง tag)
   *          ON_HURT       ผู้เล่นโดนตี     → แก้ finalDamage ที่กำลังเข้าตัวผู้เล่น / ตั้ง preventDeath
   *          ON_LETHAL     กำลังจะตาย       → ตั้ง preventDeath = true เพื่อรอด (เลือดเหลือ max(1, heal))
   *          ON_KILL       ฆ่าผีได้         → context.target.id = ศัตรูที่ตาย
   *          ON_WAVE_START เริ่ม wave ใหม่
   *          ON_INTERVAL   ทุก SPECIAL_TAG_CONFIG.INTERVAL_SEC วินาที
   *          ทุกจังหวะใส่ heal / bonusGold ได้ back_end จัดการให้
   * Output: void (แก้ค่าใน currentSummary โดยตรง)
   */
  execute(
    trigger: SpecialTagTrigger,
    context: SpecialTagContext,
    currentSummary: TagSummary
  ): void
}

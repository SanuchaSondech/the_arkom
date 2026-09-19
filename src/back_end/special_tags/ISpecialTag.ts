import {
  SpecialTagTrigger,
  type SpecialTagContext,
  type SpecialTagExecutionSummary,
} from '../../types'

export { SpecialTagTrigger }
export type { SpecialTagContext, SpecialTagExecutionSummary }

/** สัญญาการทำงานของความสามารถพิเศษไอเทมแต่ละชิ้น (1 tag ต่อ 1 ไฟล์) */
export interface ISpecialTagHandler {
  readonly tag: string
  readonly name: string
  readonly supportedTriggers: readonly SpecialTagTrigger[]

  /**
   * Input: trigger - เหตุการณ์, context - บริบท, currentSummary - สถานะผลลัพธ์สะสม
   * Process: ตรวจสอบและดัดแปลงค่าสรุป (Pipeline)
   * Output: void (แก้ค่าใน currentSummary โดยตรง)
   */
  execute(
    trigger: SpecialTagTrigger,
    context: SpecialTagContext,
    currentSummary: SpecialTagExecutionSummary
  ): void
}

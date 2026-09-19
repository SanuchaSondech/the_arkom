import {
  SpecialTagTrigger,
  type ISpecialTagHandler,
  type SpecialTagContext,
  type SpecialTagExecutionSummary,
} from './ISpecialTag'

/**
 * ghost_repel — ปัดเป่าวิญญาณและลดทอนความเสียหายเมื่อถูกโจมตี (ON_HURT)
 */
export const ghostRepelTag: ISpecialTagHandler = {
  tag: 'ghost_repel',
  name: 'ยันต์ปัดเป่าวิญญาณ',
  supportedTriggers: [SpecialTagTrigger.ON_HURT],

  execute(
    trigger: SpecialTagTrigger,
    _context: SpecialTagContext,
    currentSummary: SpecialTagExecutionSummary
  ): void {
    if (trigger !== SpecialTagTrigger.ON_HURT) return

    // ลดทอนความเสียหายที่กำลังจะได้รับลง 20%
    currentSummary.finalDamage = Math.max(1, Math.round(currentSummary.finalDamage * 0.8))
    currentSummary.statusEffects.push('knockback')
    currentSummary.triggeredTags.push('ghost_repel')
  },
}

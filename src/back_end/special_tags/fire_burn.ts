import {
  SpecialTagTrigger,
  type ISpecialTagHandler,
  type SpecialTagContext,
  type SpecialTagExecutionSummary,
} from './ISpecialTag'

/**
 * fire_burn — เผาไหม้เป้าหมายเมื่อโจมตีโดน (ON_HIT)
 */
export const fireBurnTag: ISpecialTagHandler = {
  tag: 'fire_burn',
  name: 'เผาไหม้ไฟอาคม',
  supportedTriggers: [SpecialTagTrigger.ON_HIT],

  execute(
    trigger: SpecialTagTrigger,
    context: SpecialTagContext,
    currentSummary: SpecialTagExecutionSummary
  ): void {
    if (trigger !== SpecialTagTrigger.ON_HIT) return

    // คิดโบนัสดาเมจไฟเผาตาม arkom_attack ของผู้เล่น 25%
    const burnDamage = Math.max(1, Math.round(context.playerStats.arkom_attack * 0.25))

    currentSummary.finalDamage += burnDamage
    currentSummary.statusEffects.push('burn')
    currentSummary.triggeredTags.push('fire_burn')
  },
}

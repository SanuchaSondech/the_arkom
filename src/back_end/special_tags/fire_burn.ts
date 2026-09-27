import {
  SpecialTagTrigger,
  type ISpecialTagHandler,
  type SpecialTagContext,
  type TagSummary,
} from './ISpecialTag'
import { SPECIAL_TAG_CONFIG } from '../config/gameConfig'

/**
 * fire_burn — ไฟอาคมเผาไหม้เมื่อโจมตีโดน (ON_HIT)
 * เพิ่มดาเมจเป็น % จึงผ่านคริและ defense ของเป้าหมายเหมือนดาเมจปกติ
 */
export const fireBurnTag: ISpecialTagHandler = {
  tag: 'fire_burn',
  name: 'เผาไหม้ไฟอาคม',
  supportedTriggers: [SpecialTagTrigger.ON_HIT],

  execute(
    trigger: SpecialTagTrigger,
    _context: SpecialTagContext,
    currentSummary: TagSummary
  ): void {
    if (trigger !== SpecialTagTrigger.ON_HIT) return

    currentSummary.bonusDamagePct += SPECIAL_TAG_CONFIG.FIRE_BURN_BONUS_PCT
    currentSummary.statusEffects.push('burn')
    currentSummary.triggeredTags.push('fire_burn')
  },
}

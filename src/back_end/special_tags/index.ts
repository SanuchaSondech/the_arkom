import type {
  ISpecialTagHandler,
  SpecialTagTrigger,
  SpecialTagContext,
  TagSummary,
} from './ISpecialTag'

import { fireBurnTag } from './fire_burn'
import { ghostRepelTag } from './ghost_repel'

export * from './ISpecialTag'
export { fireBurnTag } from './fire_burn'
export { ghostRepelTag } from './ghost_repel'

const SPECIAL_TAG_REGISTRY = new Map<string, ISpecialTagHandler>([
  [fireBurnTag.tag, fireBurnTag],
  [ghostRepelTag.tag, ghostRepelTag],
])

export function registerSpecialTag(handler: ISpecialTagHandler): void {
  SPECIAL_TAG_REGISTRY.set(handler.tag, handler)
}

export function getSpecialTagHandler(tag: string): ISpecialTagHandler | undefined {
  return SPECIAL_TAG_REGISTRY.get(tag)
}

/**
 * Input: activeTags - รายการ tags ของไอเทมที่ถืออยู่, trigger - เหตุการณ์ขณะนั้น, context - บริบทของเกม
 * Process: ทอยผ่านทุก Special Tag ที่ตรงเงื่อนไขเพื่อดัดแปลงผลลัพธ์สุดท้าย (Pipeline)
 * Output: TagSummary - ผลลัพธ์สรุป (finalDamage, bonusDamagePct, statusEffects, triggeredTags, preventDeath)
 */
export function active_special_tags(
  activeTags: readonly string[],
  trigger: SpecialTagTrigger,
  context: SpecialTagContext
): TagSummary {
  const summary: TagSummary = {
    finalDamage: context.damage,
    bonusDamagePct: 0,
    heal: 0,
    bonusGold: 0,
    statusEffects: [],
    triggeredTags: [],
    preventDeath: false,
  }

  if (!activeTags || activeTags.length === 0) {
    return summary
  }

  const uniqueTags = new Set(activeTags)

  for (const tag of uniqueTags) {
    const handler = SPECIAL_TAG_REGISTRY.get(tag)
    if (!handler || !handler.supportedTriggers.includes(trigger)) continue

    handler.execute(trigger, context, summary)
  }

  return summary
}

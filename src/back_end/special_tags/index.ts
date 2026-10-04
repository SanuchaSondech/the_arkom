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

/**
 * Input: handler - ความสามารถพิเศษใหม่ที่ทำตามสัญญา ISpecialTagHandler
 * Process: ลงทะเบียน tag เพิ่มตอนรันไทม์ (ชื่อซ้ำ = เขียนทับ) ปกติให้เพิ่มใน SPECIAL_TAG_REGISTRY ข้างบน ฟังก์ชันนี้ไว้สำหรับเทสต์หรือ tag ที่สร้างทีหลัง
 * Output: void
 */
export function registerSpecialTag(handler: ISpecialTagHandler): void {
  SPECIAL_TAG_REGISTRY.set(handler.tag, handler)
}

/**
 * Input: tag - ชื่อ tag ตามที่เขียนใน items.json
 * Process: ค้นตัวจัดการของ tag นั้นจากทะเบียน (O(1))
 * Output: ISpecialTagHandler | undefined (undefined = ไม่รู้จักชื่อนี้)
 */
export function getSpecialTagHandler(tag: string): ISpecialTagHandler | undefined {
  return SPECIAL_TAG_REGISTRY.get(tag)
}

/**
 * Input: damage - ดาเมจตั้งต้นของจังหวะนั้น (ไม่ส่ง = 0)
 * Process: สร้างผลสรุปของ tag ที่ยังไม่มี tag ไหนแก้
 * Output: TagSummary
 */
export function createTagSummary(damage: number = 0): TagSummary {
  return {
    finalDamage: damage,
    bonusDamagePct: 0,
    heal: 0,
    bonusGold: 0,
    statusEffects: [],
    triggeredTags: [],
    preventDeath: false,
  }
}

/**
 * Input: activeTags - tag ของไอเทมที่ถืออยู่ (ต้องไม่ซ้ำกัน), trigger - เหตุการณ์ขณะนั้น,
 *        context - บริบทของเกม, summary - object ผลสรุปที่จะใช้ซ้ำ
 * Process: ล้าง summary ให้เป็นค่าตั้งต้น แล้วส่งให้ทุก tag ที่รองรับจังหวะนี้แก้ต่อกัน (Pipeline)
 *          ไม่สร้าง object ใหม่ — ใช้ในจังหวะที่เกิดถี่ เช่น ทุกครั้งที่ตีโดน
 * Output: TagSummary (object เดียวกับ summary ที่ส่งเข้ามา)
 */
export function runSpecialTagsInto(
  activeTags: readonly string[],
  trigger: SpecialTagTrigger,
  context: SpecialTagContext,
  summary: TagSummary
): TagSummary {
  summary.finalDamage = context.damage
  summary.bonusDamagePct = 0
  summary.heal = 0
  summary.bonusGold = 0
  // array ว่างอยู่แล้วใช้ต่อได้เลย ถ้ามีของค้างให้เปลี่ยนเป็น array ใหม่ (เร็วกว่าตั้ง length = 0 ใน V8)
  if (summary.statusEffects.length > 0) summary.statusEffects = []
  if (summary.triggeredTags.length > 0) summary.triggeredTags = []
  summary.preventDeath = false

  for (let i = 0; i < activeTags.length; i++) {
    const handler = SPECIAL_TAG_REGISTRY.get(activeTags[i])
    if (!handler || !handler.supportedTriggers.includes(trigger)) continue
    handler.execute(trigger, context, summary)
  }

  return summary
}

/**
 * Input: activeTags - รายการ tags ของไอเทมที่ถืออยู่ (ซ้ำกันได้), trigger - เหตุการณ์ขณะนั้น, context - บริบทของเกม
 * Process: ตัด tag ซ้ำ แล้วทอยผ่านทุก Special Tag ที่ตรงเงื่อนไขเพื่อดัดแปลงผลลัพธ์สุดท้าย (Pipeline)
 *          สร้างผลสรุปใหม่ทุกครั้ง — ในเกมจริง back_end ใช้ runTags() ที่ใช้ object ซ้ำแทน
 * Output: TagSummary - ผลลัพธ์สรุป (finalDamage, bonusDamagePct, heal, bonusGold, statusEffects, triggeredTags, preventDeath)
 */
export function active_special_tags(
  activeTags: readonly string[],
  trigger: SpecialTagTrigger,
  context: SpecialTagContext
): TagSummary {
  return runSpecialTagsInto([...new Set(activeTags)], trigger, context, createTagSummary(context.damage))
}

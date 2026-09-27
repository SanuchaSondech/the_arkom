import type { SpecialTagContext } from '../../types'
import { GameSessionManager } from '../../data_base/database_services'
import { createTagSummary, runSpecialTagsInto, type SpecialTagTrigger, type TagSummary } from '../special_tags'
import { PlayerCache } from './PlayerCache'
import { RunGold } from './RunGold'

/**
 * tagRuntime — เรียก special tag ของไอเทมที่ถืออยู่ แล้วจัดการผลข้างเคียง (ฮีล / เงิน) ให้ครบในที่เดียว
 * ทุก service ที่มีจังหวะของ tag (ตีโดน, โดนตี, ฆ่าผี, เริ่ม wave, ทุกวินาที) เรียกผ่านไฟล์นี้
 */

/** ผลสรุป 1 object ต่อ 1 จังหวะ ใช้ซ้ำทุกครั้ง (แยกตามจังหวะ เพื่อให้ ON_KILL ไม่ทับผลของ ON_HIT ที่ยังอ่านอยู่) */
const summaryByTrigger = new Map<SpecialTagTrigger, TagSummary>()

/**
 * Input: trigger - จังหวะที่เกิดขึ้น, context - บริบท (ดาเมจ, สเตตัสผู้เล่น, เป้าหมาย)
 * Process: ส่งให้ทุก tag ของไอเทมที่ถืออยู่ (แคชไว้ใน PlayerCache) ทำงานตามจังหวะนั้น
 *          ไม่สร้าง object ใหม่ทุกครั้งที่ตีโดน — จังหวะเดียวกันใช้ผลสรุป object เดิม
 * Output: TagSummary (ผลรวมของทุก tag — ถูกเขียนทับเมื่อจังหวะเดียวกันเกิดอีกครั้ง อ่านให้เสร็จก่อน)
 */
export function runTags(trigger: SpecialTagTrigger, context: SpecialTagContext): TagSummary {
  let summary = summaryByTrigger.get(trigger)
  if (!summary) {
    summary = createTagSummary()
    summaryByTrigger.set(trigger, summary)
  }
  return runSpecialTagsInto(PlayerCache.getActiveTags(), trigger, context, summary)
}

/**
 * Input: summary - ผลจาก runTags, maxHp - เลือดสูงสุดของผู้เล่น
 * Process: ฮีลผู้เล่นตาม summary.heal (เฉพาะตอนยังไม่ตาย ไม่เกินเลือดสูงสุด)
 *          และบวก summary.bonusGold เข้าเงินระหว่างรอบ
 * Output: void
 */
export function applyTagRewards(summary: TagSummary, maxHp: number): void {
  if (summary.bonusGold > 0) RunGold.add(summary.bonusGold)
  if (summary.heal > 0) {
    const hp = GameSessionManager.getPlayerHp()
    if (hp > 0) GameSessionManager.setPlayerHp(Math.min(maxHp, hp + summary.heal))
  }
}

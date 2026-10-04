import { EnemyCache } from './EnemyCache'
import { LevelUpCounters } from './LevelUpCounters'
import { PendingChoices } from './PendingChoices'
import { PlayerCache } from './PlayerCache'
import { RunClock } from './RunClock'
import { RunGold } from './RunGold'
import { SkillCooldowns } from './SkillCooldowns'
import { WaveLoop } from './WaveLoop'

/**
 * runtime/ — ข้อมูลระหว่างรอบที่ back_end ต้องจำเอง เพราะ GameSessionManager (data_base) ไม่มีช่องเก็บ
 * และ back_end แก้ data_base ไม่ได้ แบ่งเป็น 2 แบบ:
 *
 * 1. แคช — คำนวณซ้ำได้เสมอจาก session + master data ล้างทิ้งได้ทุกเมื่อ
 *    PlayerCache (สเตตัส/tag ผู้เล่น), EnemyCache (สเตตัสศัตรูของ wave นี้)
 *
 * 2. state ของรอบ — ถ้าล้างจะหายจริง (session ยังไม่มีช่อง ดู DB_REQUESTS.md ข้อ 4)
 *    RunGold (เงินระหว่างรอบ), LevelUpCounters (reroll/skip/หนี้ EXP), PendingChoices (การ์ด/หีบที่รอเลือก),
 *    RunClock (นาฬิกา: ช่วงอมตะ ดูดเลือด tag ทุกวินาที), WaveLoop (เฟสละเอียดของ wave),
 *    SkillCooldowns (เวลาคูลดาวน์ — บันทึกลง session ตอนเซฟ)
 *
 * RunCache.clear() ล้างทั้งหมดในที่เดียว เรียกตอนเริ่มรอบใหม่ จบรอบ หรือโหลดเซฟ
 */
export const RunCache = {
  /**
   * Input: ไม่มี
   * Process: ล้างข้อมูลระหว่างรอบทุกชุด (เงินที่ยังไม่บันทึกจะหาย — เรียก RunGold.flush() ก่อนถ้าต้องการเก็บ)
   * Output: void
   */
  clear(): void {
    PlayerCache.clear()
    EnemyCache.clear()
    RunGold.clear()
    LevelUpCounters.clear()
    PendingChoices.clear()
    RunClock.clear()
    WaveLoop.clear()
    SkillCooldowns.clear()
  },
}

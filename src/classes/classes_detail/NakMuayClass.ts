/**
 * NakMuayClass.ts
 * Class: นักมวย (id: 1)
 *
 * ความสามารถพิเศษ:
 *   - physical_attack +30% (เสมอ)
 *   - arkom_attack +10% (เสมอ)
 *   - demerit = 0 (เสมอ)
 *   - cooldown -50% เมื่อใช้อาวุธมือเปล่า (เงื่อนไข: weapon_type = bare_hand)
 */

import type { CharacterStats, HitInfo } from '../IClass'
import { BaseClass } from '../BaseClass'

export class NakMuayClass extends BaseClass {
  readonly classId = 1
  readonly className = 'นักมวย'

  /** ตรวจสอบว่าอาวุธที่ใช้อยู่เป็น มือเปล่า หรือไม่ */
  private isBareHanded = true  // TODO: รับค่าจาก player inventory system

  // ── Stat Modification ──────────────────────────────────────────────────────

  modifyStats(baseStats: CharacterStats): CharacterStats {
    const stats = { ...baseStats }

    stats.physical_attack = Math.floor(stats.physical_attack * 1.30)
    stats.arkom_attack    = Math.floor(stats.arkom_attack    * 1.10)
    stats.demerit         = 0

    if (this.isBareHanded) {
      stats.cooldown = Math.floor(stats.cooldown * 0.50)
    }

    return stats
  }

  // ── Special Ability ────────────────────────────────────────────────────────

  canActivateSpecial(): boolean {
    // นักมวยไม่มีความสามารถพิเศษแบบ active
    return false
  }

  // ── Hooks (นักมวยไม่มี on-hit effect พิเศษ) ──────────────────────────────
  // ไม่ต้อง override เพราะ BaseClass จัดการ default ให้แล้ว
}

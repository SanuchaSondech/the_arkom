/**
 * IClass.ts
 * Interface หลักของ Class ระบบ — กำหนด "สัญญา" ว่าทุก class ต้องทำอะไรได้บ้าง
 * ภายนอกรู้จักแค่ interface นี้ → ไม่ต้องรู้ว่าข้างในทำอะไร
 *
 * ประโยชน์:
 *   - Mock ไว้ก่อนได้ โดยไม่ต้อง implement จริง
 *   - เปลี่ยน logic ข้างในได้อิสระ โดยภายนอกไม่ต้องแก้
 *   - ทีมแบ่งงานกันได้ — คนหนึ่งเขียน interface คนหนึ่งเขียน logic
 */

import type Phaser from 'phaser'

// ─── Type ที่ใช้ใน Interface ──────────────────────────────────────────────────

export interface CharacterStats {
  hp: number
  maxHp: number
  defense: number
  recovery: number
  physical_attack: number
  arkom_attack: number
  merit: number
  demerit: number
  range: number
  cooldown: number
  speed: number
  critical_chance: number
  critical_damage: number
  luck: number
  pickup_radius: number
}

export interface HitInfo {
  damage: number
  isCritical: boolean
  skillId: number | null
}

// ─── Interface หลัก ───────────────────────────────────────────────────────────

export interface IClass {
  /** ID ตรงกับ id ใน classes.json */
  readonly classId: number
  /** ชื่อ class */
  readonly className: string

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  /** เรียกครั้งเดียวตอน player เลือก class นี้ */
  initialize(scene: Phaser.Scene, baseStats: CharacterStats): void

  /** เรียกทุก frame (delta = ms ที่ผ่านไปตั้งแต่ frame ล่าสุด) */
  onUpdate(delta: number): void

  /** เรียกเมื่อ player ตาย — cleanup resources */
  destroy(): void

  // ── Stat Modification ──────────────────────────────────────────────────────

  /**
   * รับ base stats จาก JSON แล้วคืน stats หลังผ่าน class modifier
   * เช่น นักมวย: physical_attack × 1.30
   * ภายนอกแค่เรียก modifyStats() ไม่ต้องรู้ว่าข้างในคำนวณยังไง
   */
  modifyStats(baseStats: CharacterStats): CharacterStats

  // ── Event Hooks ────────────────────────────────────────────────────────────

  /** เรียกทุกครั้งที่ player ตีโดนศัตรู */
  onHit(targetId: number, hitInfo: HitInfo): void

  /** เรียกเมื่อ player ฆ่าศัตรูได้ */
  onKill(targetId: number): void

  /** เรียกเมื่อ player โดนโจมตี */
  onTakeDamage(damage: number): void

  /** เรียกเมื่อ player level up */
  onLevelUp(newLevel: number): void

  // ── Special Ability ────────────────────────────────────────────────────────

  /** ตรวจสอบว่าสามารถใช้ความสามารถพิเศษได้ไหม (cooldown, condition ต่าง ๆ) */
  canActivateSpecial(): boolean

  /** เรียกใช้ความสามารถพิเศษ (แปลงร่าง, dash ฯลฯ) */
  activateSpecial(): void
}

/**
 * BaseClass.ts
 * Abstract base — implement พฤติกรรม default ที่ทุก class ใช้ร่วมกัน
 * Class จริง ๆ extend BaseClass แล้ว override เฉพาะที่ต่างออกไปเท่านั้น
 */

import type Phaser from 'phaser'
import type { IClass, CharacterStats, HitInfo } from './IClass'

export abstract class BaseClass implements IClass {
  abstract readonly classId: number
  abstract readonly className: string

  protected scene!: Phaser.Scene
  protected stats!: CharacterStats

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  initialize(scene: Phaser.Scene, baseStats: CharacterStats): void {
    this.scene = scene
    this.stats = this.modifyStats({ ...baseStats })
  }

  onUpdate(_delta: number): void {
    // default: ไม่ทำอะไร — override ใน class ที่ต้องการ logic ทุก frame
  }

  destroy(): void {
    // default: ไม่ทำอะไร — override ถ้ามี resource ที่ต้อง cleanup
  }

  // ── Stat Modification ──────────────────────────────────────────────────────

  /** default: คืน stats ตรง ๆ ไม่มีการแก้ไข — class ที่มี passive ต้อง override */
  modifyStats(baseStats: CharacterStats): CharacterStats {
    return { ...baseStats }
  }

  // ── Event Hooks ────────────────────────────────────────────────────────────

  onHit(_targetId: number, _hitInfo: HitInfo): void {
    // default: ไม่มี on-hit effect
  }

  onKill(_targetId: number): void {
    // default: ไม่มี on-kill effect
  }

  onTakeDamage(_damage: number): void {
    // default: ไม่มี on-damage reaction
  }

  onLevelUp(_newLevel: number): void {
    // default: ไม่มี on-level-up effect
  }

  // ── Special Ability ────────────────────────────────────────────────────────

  canActivateSpecial(): boolean {
    // default: ไม่มีความสามารถพิเศษ
    return false
  }

  activateSpecial(): void {
    // default: ไม่ทำอะไร
  }
}

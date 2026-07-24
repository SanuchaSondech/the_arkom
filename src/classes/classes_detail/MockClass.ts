/**
 * MockClass.ts
 * Class จำลองสำหรับ test และ prototype
 * ใช้ตอนที่ยังไม่มี class จริง หรือต้องการ isolate ระบบอื่น
 *
 * วิธีใช้:
 *   const playerClass: IClass = new MockClass()
 *   // ทุก method คืนค่า default / log เฉย ๆ ไม่ crash
 */

import type Phaser from 'phaser'
import type { CharacterStats, HitInfo } from '../IClass'
import { BaseClass } from '../BaseClass'

export class MockClass extends BaseClass {
  readonly classId = 0
  readonly className = '[MOCK]'

  private _canUseSpecial: boolean
  private _logCalls: boolean

  constructor(options: { canUseSpecial?: boolean; logCalls?: boolean } = {}) {
    super()
    this._canUseSpecial = options.canUseSpecial ?? false
    this._logCalls      = options.logCalls      ?? true
  }

  private log(msg: string) {
    if (this._logCalls) console.log(`[MockClass] ${msg}`)
  }

  initialize(scene: Phaser.Scene, baseStats: CharacterStats) {
    super.initialize(scene, baseStats)
    this.log('initialize()')
  }

  modifyStats(baseStats: CharacterStats): CharacterStats {
    this.log('modifyStats() → คืน stats ไม่เปลี่ยนแปลง')
    return { ...baseStats }
  }

  onHit(targetId: number, hitInfo: HitInfo) {
    this.log(`onHit(target=${targetId}, dmg=${hitInfo.damage}, crit=${hitInfo.isCritical})`)
  }

  onKill(targetId: number) {
    this.log(`onKill(target=${targetId})`)
  }

  onTakeDamage(damage: number) {
    this.log(`onTakeDamage(${damage})`)
  }

  onLevelUp(newLevel: number) {
    this.log(`onLevelUp(${newLevel})`)
  }

  canActivateSpecial(): boolean {
    return this._canUseSpecial
  }

  activateSpecial() {
    this.log('activateSpecial()')
  }
}

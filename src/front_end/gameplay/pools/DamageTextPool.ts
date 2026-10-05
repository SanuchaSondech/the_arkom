import Phaser from 'phaser'
import type { DamageTextConfig } from '../../../types'
import { COMBAT_PARAMS } from '../../core/parameters'
import { DamageTextEntity } from '../entities/DamageTextEntity'

/**
 * DamageTextPool — Zero-GC Pool สำหรับตัวเลขดาเมจลอยในฉาก
 */
export class DamageTextPool {
  private pool: DamageTextEntity[] = []
  private scene: Phaser.Scene

  constructor(
    scene: Phaser.Scene,
    initialSize: number = COMBAT_PARAMS.DAMAGE_TEXT.POOL_INITIAL_SIZE
  ) {
    this.scene = scene
    this.preallocate(initialSize)
  }

  private preallocate(count: number): void {
    for (let i = 0; i < count; i++) {
      const entity = new DamageTextEntity(this.scene)
      this.pool.push(entity)
    }
  }

  /**
   * แสดงตัวเลขดาเมจลอย ณ ตำแหน่ง (x, y)
   * Zero Allocation
   */
  public spawn(
    x: number,
    y: number,
    damage: number,
    isCritical: boolean = false,
    customConfig?: DamageTextConfig
  ): DamageTextEntity | null {
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (!entity.active) {
        entity.spawn(x, y, damage, isCritical, customConfig)
        return entity
      }
    }

    if (this.pool.length < COMBAT_PARAMS.DAMAGE_TEXT.POOL_MAX_SIZE) {
      const entity = new DamageTextEntity(this.scene)
      this.pool.push(entity)
      entity.spawn(x, y, damage, isCritical, customConfig)
      return entity
    }

    return null
  }

  /**
   * อัปเดตตัวเลขดาเมจทั้งหมดที่กำลังลอย
   */
  public update(deltaMs: number): void {
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (entity.active) {
        entity.updateStep(deltaMs)
      }
    }
  }

  /**
   * ล้างตัวเลขดาเมจทั้งหมดกลับเข้า Pool
   */
  public clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].deactivate()
    }
  }
}

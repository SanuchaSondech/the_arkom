import Phaser from 'phaser'
import type { ExpGemConfig } from '../../../types'
import { COMBAT_PARAMS } from '../../core/parameters'
import { ExpGemEntity } from '../entities/ExpGemEntity'

/**
 * ExpGemPool — Zero-GC Pool สำหรับดวงวิญญาณ EXP บนพื้น
 */
export class ExpGemPool {
  private pool: ExpGemEntity[] = []
  private scene: Phaser.Scene

  constructor(
    scene: Phaser.Scene,
    initialSize: number = COMBAT_PARAMS.EXP_GEM.POOL_INITIAL_SIZE
  ) {
    this.scene = scene
    this.preallocate(initialSize)
  }

  private preallocate(count: number): void {
    for (let i = 0; i < count; i++) {
      const entity = new ExpGemEntity(this.scene, 0, 0)
      this.pool.push(entity)
    }
  }

  /**
   * ปล่อยดวงวิญญาณ EXP ณ จุดที่ศัตรูตาย
   * Zero Allocation
   */
  public spawn(
    x: number,
    y: number,
    value: number = 1,
    customConfig?: ExpGemConfig
  ): ExpGemEntity | null {
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (!entity.active) {
        entity.spawn(x, y, value, customConfig)
        return entity
      }
    }

    if (this.pool.length < COMBAT_PARAMS.EXP_GEM.POOL_MAX_SIZE) {
      const entity = new ExpGemEntity(this.scene, 0, 0)
      this.pool.push(entity)
      entity.spawn(x, y, value, customConfig)
      return entity
    }

    return null
  }

  /**
   * อัปเดตดวงวิญญาณ EXP ทั้งหมดในฉาก และตรวจจับการเก็บ
   * Zero Allocation
   */
  public update(
    deltaMs: number,
    playerX: number,
    playerY: number,
    onCollect: (xpValue: number) => void
  ): void {
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (entity.active) {
        const isCollected = entity.updateStep(deltaMs, playerX, playerY)
        if (isCollected) {
          onCollect(entity.xpValue)
        }
      }
    }
  }

  /**
   * ล้างดวงวิญญาณ EXP ทั้งหมด
   */
  public clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].deactivate()
    }
  }
}

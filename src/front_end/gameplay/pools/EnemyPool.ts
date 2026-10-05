import Phaser from 'phaser'
import type { EnemyConfig } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { ENEMY_PARAMS } from '../../core/parameters'
import { CombatService } from '../../../back_end/services'
import { EnemyEntity } from '../entities/EnemyEntity'

/**
 * EnemyPool — Zero-GC Pool สำหรับจัดการ Entity ศัตรู/ผีทั้งหมดในฉาก
 * 
 * ยึดมั่นตามกฎ Zero-GC และ 120 FPS:
 * - จัดสรรล่วงหน้า (Pre-allocation) ในช่วงสร้างฉาก
 * - นำ Entity เดิมกลับมาหมุนเวียนใช้ใหม่ ไม่มีการ new หรือ destroy() ระหว่างเล่น
 * - ดึงสเตตัสที่ผ่านการคำนวณตาม Wave จาก CombatService.getEnemyStats()
 */
export class EnemyPool {
  private pool: EnemyEntity[] = []
  private scene: Phaser.Scene

  constructor(
    scene: Phaser.Scene,
    initialSize: number = ENEMY_PARAMS.SPAWN.POOL_INITIAL_SIZE
  ) {
    this.scene = scene
    this.preallocate(initialSize)
  }

  /**
   * สร้าง Entity เตรียมไว้ในหน่วยความจำล่วงหน้า
   */
  private preallocate(count: number): void {
    for (let i = 0; i < count; i++) {
      const entity = new EnemyEntity(this.scene, 0, 0, TEXTURE_KEYS.ENEMY_PHRAI)
      this.pool.push(entity)
    }
  }

  /**
   * สปอนศัตรูตาม enemyId โดยดึงสเตตัสสดจาก CombatService
   * Zero Allocation
   */
  public spawn(
    x: number,
    y: number,
    enemyId: number,
    customConfig?: EnemyConfig
  ): EnemyEntity | null {
    // 1. ดึงสเตตัสที่ปรับสเกลตาม Wave จาก Back-End
    const stats = CombatService.getEnemyStats(enemyId)
    if (!stats) {
      console.warn(`[EnemyPool] No runtime stats found for enemyId: ${enemyId}`)
      return null
    }

    // 2. จับคู่ Texture Key และชื่อแอนิเมชัน
    const { textureKey, animPrefix } = this.resolveAssetInfo(enemyId)

    // 3. หา Entity ที่ว่างอยู่จาก Pool
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (!entity.active) {
        entity.spawn(x, y, textureKey, animPrefix, stats, customConfig)
        return entity
      }
    }

    // 4. หาก Pool เต็ม แต่ยังไม่เกินเพดานสูงสุด ขยายเพิ่มชั่วคราว
    if (this.pool.length < ENEMY_PARAMS.SPAWN.POOL_MAX_SIZE) {
      const entity = new EnemyEntity(this.scene, 0, 0, textureKey)
      this.pool.push(entity)
      entity.spawn(x, y, textureKey, animPrefix, stats, customConfig)
      return entity
    }

    return null
  }

  /**
   * แปลง enemyId เป็น Texture Key และ Animation Prefix
   */
  private resolveAssetInfo(enemyId: number): { textureKey: string; animPrefix: string } {
    switch (enemyId) {
      case 1:
        return { textureKey: TEXTURE_KEYS.ENEMY_PHRAI, animPrefix: 'phrai' }
      case 2:
        return { textureKey: TEXTURE_KEYS.ENEMY_KRAHANG, animPrefix: 'krahang' }
      case 3:
        return { textureKey: TEXTURE_KEYS.ENEMY_POB, animPrefix: 'pob' }
      case 4:
        return { textureKey: TEXTURE_KEYS.ENEMY_BAMBOO_BULL, animPrefix: 'bamboo_bull' }
      case 5:
        return { textureKey: TEXTURE_KEYS.ENEMY_KRASUE, animPrefix: 'krasue' }
      case 6:
        return { textureKey: TEXTURE_KEYS.ENEMY_PRET, animPrefix: 'pret' }
      default:
        return { textureKey: TEXTURE_KEYS.ENEMY_PHRAI, animPrefix: 'phrai' }
    }
  }

  /**
   * อัปเดตศัตรูทั้งหมดที่กำลังเคลื่อนไหว
   * Zero Allocation
   */
  public update(deltaMs: number, playerX: number, playerY: number): void {
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (entity.active) {
        entity.updateStep(deltaMs, playerX, playerY)
      }
    }
  }

  /**
   * อ่านอาเรย์ Entity ทั้งหมดเพื่อใช้ในการตรวจจับการชน (Overlap)
   */
  public getEntities(): readonly EnemyEntity[] {
    return this.pool
  }

  /**
   * คืนจำนวนศัตรูที่ยังมีชีวิตและกำลังรุกคืบ (ไม่นับตัวที่กำลังสลายวิญญาณ)
   */
  public getAliveCount(): number {
    let count = 0
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (entity.active && !entity.isDying) {
        count++
      }
    }
    return count
  }

  /**
   * คืนจำนวนศัตรูชนิดที่ระบุที่ยังมีชีวิตอยู่บนจอ
   */
  public getAliveCountByEnemyId(enemyId: number): number {
    let count = 0
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (entity.active && !entity.isDying && entity.enemyId === enemyId) {
        count++
      }
    }
    return count
  }

  /**
   * ล้างศัตรูทั้งหมดกลับเข้า Pool (เช่น เมื่อจบ Wave หรือ Game Over)
   */
  public clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].deactivate()
    }
  }
}

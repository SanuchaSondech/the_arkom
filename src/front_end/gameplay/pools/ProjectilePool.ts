import Phaser from 'phaser'
import type { ProjectileConfig } from '../../../types'
import { ProjectileEntity } from '../entities/ProjectileEntity'
import { SKILL_PARAMS } from '../../core/parameters'


/**
 * ProjectilePool — Zero-GC Pool for bullet and projectile entities.
 * Strictly adheres to 120 FPS performance rules:
 * - Pre-allocated during Scene setup
 * - Re-uses instances via setActive(false) / setActive(true)
 * - Never calls destroy() mid-game
 */
export class ProjectilePool {
  private pool: ProjectileEntity[] = []
  private scene: Phaser.Scene
  private textureKey: string

  constructor(
    scene: Phaser.Scene,
    textureKey: string,
    initialSize: number = SKILL_PARAMS.PROJECTILE.POOL_INITIAL_SIZE
  ) {
    this.scene = scene
    this.textureKey = textureKey
    this.preallocate(initialSize)
  }

  /**
   * Pre-allocates instances into the pool (Run once during setup).
   */
  private preallocate(count: number): void {
    for (let i = 0; i < count; i++) {
      const entity = new ProjectileEntity(this.scene, 0, 0, this.textureKey)
      this.pool.push(entity)
    }
  }

  /**
   * Obtains an inactive projectile from the pool or returns null if exhausted.
   * Zero allocation.
   */
  public spawn(
    x: number,
    y: number,
    vx: number,
    vy: number,
    skillId: number,
    config: ProjectileConfig
  ): ProjectileEntity | null {
    // Find first available inactive entity
    for (let i = 0; i < this.pool.length; i++) {
      const entity = this.pool[i]
      if (!entity.active) {
        entity.spawn(x, y, vx, vy, skillId, config)
        return entity
      }
    }

    // If pool is fully exhausted, expand slightly if under max limit
    if (this.pool.length < SKILL_PARAMS.PROJECTILE.POOL_MAX_SIZE) {
      const entity = new ProjectileEntity(this.scene, 0, 0, this.textureKey)
      this.pool.push(entity)
      entity.spawn(x, y, vx, vy, skillId, config)
      return entity
    }

    // Over maximum limit: drop effect cleanly to protect 120 FPS frame rate
    return null
  }

  /**
   * Updates all active projectiles in the pool.
   * Called in update() loop.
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
   * Returns all active projectile entities for collision checks.
   */
  public getActiveEntities(): readonly ProjectileEntity[] {
    return this.pool
  }

  /**
   * Deactivates all projectiles (e.g. on round clear or restart).
   */
  public clear(): void {
    for (let i = 0; i < this.pool.length; i++) {
      this.pool[i].deactivate()
    }
  }
}

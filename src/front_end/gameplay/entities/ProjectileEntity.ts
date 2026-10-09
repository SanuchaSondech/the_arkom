import Phaser from 'phaser'
import type { ProjectileConfig } from '../../../types'
import { getTextureSilhouetteBounds } from '../../core/layout/silhouetteBounds'

/**
 * ProjectileEntity — Visual entity for melee strikes, bullets, and floating talismans.
 * Conforms to Zero-GC and Object Pooling rules (re-used via activate/deactivate).
 */
export class ProjectileEntity extends Phaser.Physics.Arcade.Sprite {
  public skillId: number = 0
  public currentDamage: number = 0
  public damageMultiplier: number = 1.0
  public readonly hitTargets: Set<number> = new Set()
  private lifespanTimer: number = 0
  private maxLifespan: number = 0

  constructor(scene: Phaser.Scene, x: number, y: number, textureKey: string) {
    super(scene, x, y, textureKey)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setActive(false)
    this.setVisible(false)

    if (this.body) {
      this.body.enable = false
      this.body.reset(-9999, -9999)
    }

    // ตั้งค่า Hitbox จริงตาม Silhouette ของภาพ
    this.setupAccurateHitbox(textureKey)
  }

  private setupAccurateHitbox(textureKey: string): void {
    if (!this.body) return
    const bounds = getTextureSilhouetteBounds(this.scene.textures, textureKey, 0)
    const bodyWidth = bounds.width * 0.8
    const bodyHeight = bounds.height * 0.8
    const offsetX = bounds.x + (bounds.width - bodyWidth) / 2
    const offsetY = bounds.y + (bounds.height - bodyHeight) / 2
    this.body.setSize(bodyWidth, bodyHeight)
    this.body.setOffset(offsetX, offsetY)
  }

  /**
   * Activates this projectile from the pool.
   * Zero allocation.
   */
  public spawn(
    x: number,
    y: number,
    vx: number,
    vy: number,
    skillId: number,
    config: ProjectileConfig
  ): void {
    this.setPosition(x, y)
    this.setActive(true)
    this.setVisible(true)
    this.setAlpha(1)
    this.hitTargets.clear()

    if (config.scale !== undefined) {
      this.setScale(config.scale)
    }

    this.skillId = skillId
    this.currentDamage = config.damage
    this.damageMultiplier = config.damageMultiplier ?? 1.0
    this.maxLifespan = config.lifespanMs
    this.lifespanTimer = 0

    if (this.body) {
      this.body.enable = true
      this.setVelocity(vx, vy)
    }
  }

  /**
   * Updates projectile lifespan and position.
   * Called by ProjectilePool during the 120 FPS game loop.
   */
  public updateStep(deltaMs: number): void {
    if (!this.active) return

    this.lifespanTimer += deltaMs
    if (this.lifespanTimer >= this.maxLifespan) {
      this.deactivate()
    }
  }

  /**
   * Deactivates the projectile back into the pool.
   * Never calls destroy() to prevent GC pauses.
   */
  public deactivate(): void {
    this.setActive(false)
    this.setVisible(false)
    this.hitTargets.clear()
    if (this.body) {
      this.body.enable = false
      this.setVelocity(0, 0)
      this.body.reset(-9999, -9999)
    }
  }
}



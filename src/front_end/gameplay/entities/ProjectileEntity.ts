import Phaser from 'phaser'

export interface ProjectileConfig {
  speed: number
  lifespanMs: number
  damage: number
  scale?: number
}

/**
 * ProjectileEntity — Visual entity for melee strikes, bullets, and floating talismans.
 * Conforms to Zero-GC and Object Pooling rules (re-used via activate/deactivate).
 */
export class ProjectileEntity extends Phaser.Physics.Arcade.Sprite {
  public skillId: number = 0
  private lifespanTimer: number = 0
  private maxLifespan: number = 0
  private currentDamage: number = 0

  constructor(scene: Phaser.Scene, x: number, y: number, textureKey: string) {
    super(scene, x, y, textureKey)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setActive(false)
    this.setVisible(false)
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

    if (config.scale !== undefined) {
      this.setScale(config.scale)
    }

    this.skillId = skillId
    this.currentDamage = config.damage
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
    if (this.body) {
      this.body.enable = false
      this.setVelocity(0, 0)
    }
  }

  public getDamage(): number {
    return this.currentDamage
  }
}

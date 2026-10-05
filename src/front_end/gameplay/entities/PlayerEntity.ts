import Phaser from 'phaser'
import { ANIMATION_KEYS, TEXTURE_KEYS } from '../../core/assetPaths'

export interface PlayerConfig {
  speed?: number
  scale?: number
}

/**
 * มาตรฐานค่าเริ่มต้นตัวละครฮีโร่ (Single Source of Truth)
 * ค่า SCALE เป็นตัวควบคุมทั้งขนาดตัวสไปรต์และขนาด Hitbox ร่วมกันในค่าเดียว
 */
export const HERO_DEFAULTS = {
  // สเกลขนาดตัวละครและ Hitbox ร่วมกัน (ปรับค่าเดียวเปลี่ยนทั้งขนาดตัวและกล่องชน)
  SCALE: 0.16,
  SPEED: 280,

  // ขนาดกล่องชนจริงบนภาพ Master 1080p (สัดส่วนเนื้อตัวจริง 380x760 px กึ่งกลางสมมาตร)
  HITBOX: {
    WIDTH: 380,
    HEIGHT: 760,
    OFFSET_X: 350,
    OFFSET_Y: 260,
  },
} as const

/**
 * PlayerEntity: The playable exorcist hero (Klahan)
 * 
 * Complies with DESIGN_RULES:
 * - 1080p Master Sprite rendered with proper scaling
 * - Accurate Visual Hitbox (calculated from real character drawing, not full 1080x1080 canvas)
 * - Zero-GC movement update loop
 * - Universal Red Tint Flash (Normal & Critical hit feedback)
 */
export class PlayerEntity extends Phaser.Physics.Arcade.Sprite {
  private moveSpeed: number
  private isFlashing: boolean = false
  private flashTimer?: Phaser.Time.TimerEvent

  constructor(scene: Phaser.Scene, x: number, y: number, config?: PlayerConfig) {
    super(scene, x, y, TEXTURE_KEYS.CHAR_KLAHAN)

    this.moveSpeed = config?.speed ?? HERO_DEFAULTS.SPEED
    const spriteScale = config?.scale ?? HERO_DEFAULTS.SCALE

    // Add to Scene and enable Arcade Physics
    scene.add.existing(this)
    scene.physics.add.existing(this)

    // Visual setup (สเกลควบคุมทั้งตัวและกล่องชนไปพร้อมกัน)
    this.setScale(spriteScale)
    this.setOrigin(0.5, 0.5)
    this.setDepth(10)

    // Accurate Visual Hitbox setup (covers actual character body, not 1080x1080 empty space)
    this.setupAccurateHitbox()

    // Start with Idle Animation
    this.play(ANIMATION_KEYS.KLAHAN_IDLE)
  }

  /**
   * Sets up physics body matching the drawn character silhouette.
   */
  private setupAccurateHitbox(): void {
    if (!this.body) return

    // Set body size to real character bounds
    this.body.setSize(HERO_DEFAULTS.HITBOX.WIDTH, HERO_DEFAULTS.HITBOX.HEIGHT)
    this.body.setOffset(HERO_DEFAULTS.HITBOX.OFFSET_X, HERO_DEFAULTS.HITBOX.OFFSET_Y)

    // Prevent player from moving outside world bounds
    this.setCollideWorldBounds(true)
  }

  /**
   * Updates player movement and animation state based on directional input.
   * Zero allocations per frame.
   */
  public handleMovement(inputX: number, inputY: number): void {
    if (!this.body) return

    const isMoving = inputX !== 0 || inputY !== 0

    if (isMoving) {
      // Normalize velocity for diagonal movement
      let vx = inputX * this.moveSpeed
      let vy = inputY * this.moveSpeed

      if (inputX !== 0 && inputY !== 0) {
        const invSqrt2 = 0.70710678118
        vx *= invSqrt2
        vy *= invSqrt2
      }

      this.setVelocity(vx, vy)

      // Horizontal flip (Original drawing faces Left by default)
      if (inputX > 0) {
        this.setFlipX(true) // Flip to face Right
      } else if (inputX < 0) {
        this.setFlipX(false) // Default face Left
      }

      // Play walk animation
      if (this.anims.currentAnim?.key !== ANIMATION_KEYS.KLAHAN_WALK) {
        this.play(ANIMATION_KEYS.KLAHAN_WALK, true)
      }
    } else {
      this.setVelocity(0, 0)

      // Play idle animation
      if (this.anims.currentAnim?.key !== ANIMATION_KEYS.KLAHAN_IDLE) {
        this.play(ANIMATION_KEYS.KLAHAN_IDLE, true)
      }
    }
  }

  /**
   * Universal Red Tint Flash Rule:
   * - Normal Hit: sprite.setTint(0xff0000) for 90ms, then clearTint()
   * - Critical Hit: sprite.setTintFill(0xffffff) for 40ms, then red 80ms, then clearTint()
   */
  public takeDamageFlash(isCritical: boolean = false): void {
    if (this.flashTimer) {
      this.flashTimer.remove(false)
    }

    this.isFlashing = true

    if (isCritical) {
      // 1. Flash White (Flash full white for critical impact)
      if (typeof (this as any).setTintFill === 'function') {
        ;(this as any).setTintFill(0xffffff)
      } else {
        this.setTint(0xffffff)
      }

      // Camera Trauma Shake for critical (Reduced by 50%)
      this.scene.cameras.main.shake(100, 0.006)

      this.flashTimer = this.scene.time.delayedCall(40, () => {
        // 2. Flash Red
        this.setTint(0xff0000)

        this.flashTimer = this.scene.time.delayedCall(80, () => {
          this.clearTint()
          this.isFlashing = false
        })
      })
    } else {
      // Normal Hit Flash Red
      this.setTint(0xff0000)

      // Subtle Trauma Shake for normal (Reduced by 50%)
      this.scene.cameras.main.shake(60, 0.0025)

      this.flashTimer = this.scene.time.delayedCall(90, () => {
        this.clearTint()
        this.isFlashing = false
      })
    }
  }

  public getMoveSpeed(): number {
    return this.moveSpeed
  }

  public setMoveSpeed(speed: number): void {
    this.moveSpeed = speed
  }
}

import Phaser from 'phaser'
import { ANIMATION_KEYS, TEXTURE_KEYS } from '../../core/assetPaths'
import { HERO_PARAMS } from '../../core/parameters'
import { getTextureSilhouetteBounds } from '../../core/layout/silhouetteBounds'

export interface PlayerConfig {
  speed?: number
  scale?: number
}

/**
 * PlayerEntity: The playable exorcist hero (Klahan)
 * 
 * Complies with DESIGN_RULES:
 * - 1080p Master Sprite rendered with proper scaling (HERO_PARAMS.VISUAL_SCALE)
 * - Accurate Visual Hitbox (HERO_PARAMS.HITBOX: calculated from real character drawing, not full 1080x1080 canvas)
 * - Zero-GC movement update loop
 * - Universal Red Tint Flash (HERO_PARAMS.FEEDBACK: Normal & Critical hit feedback)
 */
export class PlayerEntity extends Phaser.Physics.Arcade.Sprite {
  private moveSpeed: number
  private isFlashing: boolean = false
  private flashTimer?: Phaser.Time.TimerEvent
  public facingSign: number = -1 // -1 = Left (default), 1 = Right

  constructor(scene: Phaser.Scene, x: number, y: number, config?: PlayerConfig) {
    super(scene, x, y, TEXTURE_KEYS.CHAR_KLAHAN)

    this.moveSpeed = config?.speed ?? HERO_PARAMS.MOVEMENT.DEFAULT_SPEED
    const spriteScale = config?.scale ?? HERO_PARAMS.VISUAL_SCALE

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
   * Sets up physics body matching the drawn character silhouette automatically.
   */
  private setupAccurateHitbox(): void {
    if (!this.body) return

    // 1. ดึง Bounding Box จริงจากเนื้อพิกเซลของภาพ (Alpha silhouette)
    const bounds = getTextureSilhouetteBounds(this.scene.textures, TEXTURE_KEYS.CHAR_KLAHAN, 0)

    // 2. ปรับสัดส่วนตาม ratio ที่กำหนดใน HERO_PARAMS (เพื่อความยุติธรรมในการเล่นและไม่โดนชนปลายผม)
    const widthRatio = HERO_PARAMS.HITBOX.WIDTH_RATIO ?? 0.85
    const heightRatio = HERO_PARAMS.HITBOX.HEIGHT_RATIO ?? 0.95

    const bodyWidth = bounds.width * widthRatio
    const bodyHeight = bounds.height * heightRatio

    // จัดให้อยู่กึ่งกลางของ Silhouette จริง
    const offsetX = bounds.x + (bounds.width - bodyWidth) / 2
    const offsetY = bounds.y + (bounds.height - bodyHeight) / 2

    // Set body size & offset (Phaser Arcade Physics จะสเกลตาม setScale() ของ Sprite ให้โดยอัตโนมัติ)
    this.body.setSize(bodyWidth, bodyHeight)
    this.body.setOffset(offsetX, offsetY)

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
        vx *= HERO_PARAMS.MOVEMENT.DIAGONAL_NORMALIZATION_FACTOR
        vy *= HERO_PARAMS.MOVEMENT.DIAGONAL_NORMALIZATION_FACTOR
      }

      this.setVelocity(vx, vy)

      // Horizontal flip (Original drawing faces Left by default)
      if (inputX > 0) {
        this.setFlipX(true) // Flip to face Right
        this.facingSign = 1
      } else if (inputX < 0) {
        this.setFlipX(false) // Default face Left
        this.facingSign = -1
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
      const cfg = HERO_PARAMS.FEEDBACK.CRITICAL

      // 1. Flash White (Flash full white for critical impact)
      if (typeof (this as any).setTintFill === 'function') {
        ;(this as any).setTintFill(cfg.FILL_WHITE_COLOR)
      } else {
        this.setTint(cfg.FILL_WHITE_COLOR)
      }

      // Camera Trauma Shake for critical
      this.scene.cameras.main.shake(cfg.SHAKE_DURATION_MS, cfg.SHAKE_INTENSITY)

      this.flashTimer = this.scene.time.delayedCall(cfg.FLASH_WHITE_MS, () => {
        // 2. Flash Red
        this.setTint(cfg.TINT_RED_COLOR)

        this.flashTimer = this.scene.time.delayedCall(cfg.FLASH_RED_MS, () => {
          this.clearTint()
          this.isFlashing = false
        })
      })
    } else {
      const cfg = HERO_PARAMS.FEEDBACK.NORMAL

      // Normal Hit Flash Red
      this.setTint(cfg.TINT_COLOR)

      // Subtle Trauma Shake for normal
      this.scene.cameras.main.shake(cfg.SHAKE_DURATION_MS, cfg.SHAKE_INTENSITY)

      this.flashTimer = this.scene.time.delayedCall(cfg.DURATION_MS, () => {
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

  /**
   * Returns current center coordinates of the player's physical hitbox in world space.
   * Crucial for Socket System: Weapons anchor strictly to hitbox, independent of player facing flip.
   */
  public getHitboxCenter(): { x: number; y: number } {
    if (this.body) {
      return {
        x: this.body.center.x,
        y: this.body.center.y,
      }
    }
    return { x: this.x, y: this.y }
  }

  /**
   * Returns current scaled width and height of the hitbox.
   */
  public getHitboxSize(): { width: number; height: number } {
    if (this.body) {
      return {
        width: this.body.width,
        height: this.body.height,
      }
    }
    return { width: 60, height: 120 }
  }
}

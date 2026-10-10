import Phaser from 'phaser'
import type { EnemyConfig } from '../../../types'
import type { EnemyRuntimeStats } from '../../../back_end/services'
import { ANIMATION_KEYS } from '../../core/assetPaths'
import { ENEMY_PARAMS } from '../../core/parameters'
import { getTextureSilhouetteBounds } from '../../core/layout/silhouetteBounds'

/**
 * EnemyEntity — คลาส Entity ตัวแทนมอนสเตอร์/ผีในฉากต่อสู้
 * 
 * ยึดมั่นตามกฎ Zero-GC และ 120 FPS:
 * - นำกลับมาใช้ใหม่ผ่าน Object Pool (setActive / setVisible) ห้าม destroy()
 * - Hitbox คำนวณจากเนื้อตัวจริง (getTextureSilhouetteBounds) ไม่ครอบ 1080x1080 ว่างเปล่า
 * - มี Universal Red Tint Flash (80–100ms) และแรงผลัก Knockback เมื่อโดนโจมตี
 */
let nextEnemyInstanceId = 1

export class EnemyEntity extends Phaser.Physics.Arcade.Sprite {
  public readonly instanceId: number = nextEnemyInstanceId++
  public enemyId: number = 0
  public animPrefix: string = 'phrai'
  public kind: 'minion' | 'elite' | 'boss' = 'minion'
  public isBoss: boolean = false
  public enemyName: string = ''
  public maxHp: number = 100
  public currentHp: number = 100
  public defense: number = 0
  public moveSpeed: number = 100
  public attackPower: number = 10
  public attackCooldownMs: number = 1000
  public timeSinceLastAttackMs: number = 0
  public knockbackResist: number = 0
  public xpReward: number = 1

  public isFlashing: boolean = false
  public isKnockedBack: boolean = false
  public isDying: boolean = false

  private flashTimer?: Phaser.Time.TimerEvent
  private knockbackTimer: number = 0
  private deathTimer: number = 0

  constructor(scene: Phaser.Scene, x: number, y: number, textureKey: string) {
    super(scene, x, y, textureKey)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setActive(false)
    this.setVisible(false)
    this.setDepth(9)

    if (this.body) {
      this.body.enable = false
      this.body.reset(-9999, -9999)
    }
  }

  /**
   * เปิดใช้งาน Enemy จาก Pool และตั้งค่าสถานะสเตตัสเริ่มต้น
   * Zero Allocation
   */
  public spawn(
    x: number,
    y: number,
    textureKey: string,
    animPrefix: string,
    stats: EnemyRuntimeStats,
    customConfig?: EnemyConfig
  ): void {
    this.setTexture(textureKey)
    this.animPrefix = animPrefix
    this.kind = (stats.kind as 'minion' | 'elite' | 'boss') || (animPrefix === 'pret' ? 'boss' : 'minion')
    this.isBoss = this.kind === 'boss' || animPrefix === 'pret'
    this.enemyName = stats.name || (this.isBoss ? 'พญาเปรตวิญญาณแค้น' : animPrefix)
    this.setPosition(x, y)
    this.setActive(true)
    this.setVisible(true)
    this.setAlpha(1)
    this.clearTint()

    // ตั้งสเกลภาพ (บอสปรับเป็น ENEMY_PARAMS.BOSS.VISUAL_SCALE ให้ร่างสูงใหญ่)
    const defaultScale = this.isBoss ? ENEMY_PARAMS.BOSS.VISUAL_SCALE : ENEMY_PARAMS.VISUAL_SCALE
    const scale = customConfig?.scale ?? defaultScale
    this.setScale(scale)

    // สเตตัสศัตรู
    this.enemyId = stats.enemyId
    this.maxHp = customConfig?.maxHp ?? stats.maxHp
    this.currentHp = this.maxHp
    this.defense = customConfig?.defense ?? stats.defense
    this.moveSpeed = customConfig?.speed ?? stats.speed
    this.attackPower = customConfig?.attack ?? stats.attack
    this.attackCooldownMs = (customConfig?.attackCooldown ?? stats.attackCooldown) * 1000
    this.timeSinceLastAttackMs = this.attackCooldownMs // พร้อมตีทันทีเมื่อถึงตัว
    this.knockbackResist = customConfig?.knockbackResist ?? stats.knockbackResist
    this.xpReward = customConfig?.xpReward ?? stats.xpReward

    this.isFlashing = false
    this.isKnockedBack = false
    this.isDying = false
    this.knockbackTimer = 0
    this.deathTimer = 0

    if (this.body) {
      this.body.enable = true
      this.setupAccurateHitbox(textureKey)
    }

    // เล่นท่าเดินหรือท่ายืนวนลูป
    const walkOrIdleKey = this.isBoss
      ? ANIMATION_KEYS.BOSS_IDLE(animPrefix)
      : ANIMATION_KEYS.MINION_WALK(animPrefix)
    if (this.scene.anims.exists(walkOrIdleKey)) {
      this.play(walkOrIdleKey)
    } else if (this.scene.anims.exists(ANIMATION_KEYS.MINION_WALK(animPrefix))) {
      this.play(ANIMATION_KEYS.MINION_WALK(animPrefix))
    }
  }

  /**
   * ตั้งค่ากล่องชน Hitbox กายภาพจริงตามรูปวาด (Accurate Minion Hitbox)
   * ป้องกันการชนในอากาศรอบนอกกรอบ 1080x1080
   */
  private setupAccurateHitbox(textureKey: string): void {
    if (!this.body) return

    // โครงร่างเปรตจริง: ลำตัวผอมสูง เท้าแตะพื้น (ไม่นับพื้นที่โปร่งใส 1080x1080)
    if (this.animPrefix === 'pret' || this.isBoss) {
      const hb = ENEMY_PARAMS.BOSS.PRET_HITBOX
      this.body.setSize(hb.BODY_WIDTH, hb.BODY_HEIGHT)
      this.body.setOffset(hb.OFFSET_X, hb.OFFSET_Y)
      return
    }

    const bounds = getTextureSilhouetteBounds(this.scene.textures, textureKey, 0)
    const widthRatio = ENEMY_PARAMS.HITBOX.WIDTH_RATIO
    const heightRatio = ENEMY_PARAMS.HITBOX.HEIGHT_RATIO

    const bodyWidth = bounds.width * widthRatio
    const bodyHeight = bounds.height * heightRatio

    const offsetX = bounds.x + (bounds.width - bodyWidth) / 2
    const offsetY = bounds.y + (bounds.height - bodyHeight) / 2

    this.body.setSize(bodyWidth, bodyHeight)
    this.body.setOffset(offsetX, offsetY)
  }

  /**
   * รับความเสียหาย แสดง Red Tint Flash และกระเด็นถอยหลัง
   */
  public takeHit(
    damage: number,
    _isCritical: boolean = false,
    knockbackAngleRad?: number,
    knockbackForceMultiplier: number = 1.0
  ): boolean {
    if (!this.active || this.isDying) return false

    const hpBefore = this.currentHp
    this.currentHp -= damage

    console.log(
      `%c[EnemyEntity] ผี #${this.instanceId} (${this.animPrefix}, ID: ${this.enemyId}) ได้รับดาเมจ: ${damage} | เลือด: ${hpBefore} -> ${Math.max(0, this.currentHp)}/${this.maxHp}${this.currentHp <= 0 ? ' [ตาย!]' : ''}`,
      'color: #e74c3c; font-weight: bold; background: #2c1010; padding: 2px 6px; border-radius: 4px;'
    )

    // 1. Universal Red Tint Flash (90ms)
    this.triggerRedFlash()

    // 2. Knockback ตามแรงต้านทาน (knockbackResist)
    if (knockbackAngleRad !== undefined && this.knockbackResist < 100) {
      const resistRatio = Math.max(0, 1 - this.knockbackResist / 100)
      const force = ENEMY_PARAMS.FEEDBACK.KNOCKBACK_FORCE * knockbackForceMultiplier * resistRatio

      if (this.body && force > ENEMY_PARAMS.FEEDBACK.MIN_KNOCKBACK_FORCE) {
        this.isKnockedBack = true
        this.knockbackTimer = ENEMY_PARAMS.FEEDBACK.KNOCKBACK_DURATION_MS
        const kx = Math.cos(knockbackAngleRad) * force
        const ky = Math.sin(knockbackAngleRad) * force
        this.setVelocity(kx, ky)
      }
    }

    // 3. ตรวจสอบการตาย
    if (this.currentHp <= 0) {
      this.currentHp = 0
      this.startDeath()
      return true
    }

    return false
  }

  /**
   * เริ่มลำดับการสลายวิญญาณ / ตาย
   */
  private startDeath(): void {
    const deathDuration = this.isBoss
      ? ENEMY_PARAMS.BOSS.ANIMATION.DEATH_DURATION_MS
      : ENEMY_PARAMS.ANIMATION.DEATH_DURATION_MS
    this.deathTimer = deathDuration

    if (this.body) {
      this.body.enable = false
      this.setVelocity(0, 0)
      this.body.reset(-9999, -9999)
    }

    const deathAnimKey = this.isBoss
      ? ANIMATION_KEYS.BOSS_DEATH(this.animPrefix)
      : ANIMATION_KEYS.MINION_DEATH(this.animPrefix)
    if (this.scene.anims.exists(deathAnimKey)) {
      this.play(deathAnimKey)
    } else if (this.scene.anims.exists(ANIMATION_KEYS.MINION_DEATH(this.animPrefix))) {
      this.play(ANIMATION_KEYS.MINION_DEATH(this.animPrefix))
    }

    // ค่อยๆ จางลง
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: deathDuration,
      ease: 'Power1',
      onComplete: () => {
        this.deactivate()
      },
    })
  }

  private triggerRedFlash(): void {
    if (this.flashTimer) {
      this.flashTimer.remove(false)
    }
    this.isFlashing = true
    this.setTint(ENEMY_PARAMS.FEEDBACK.TINT_COLOR)

    this.flashTimer = this.scene.time.delayedCall(
      ENEMY_PARAMS.FEEDBACK.FLASH_DURATION_MS,
      () => {
        this.clearTint()
        this.isFlashing = false
      }
    )
  }

  /**
   * อัปเดตในลูป 120 FPS
   * Zero Allocation
   */
  public updateStep(deltaMs: number, playerX: number, playerY: number): void {
    if (!this.active || this.isDying) return

    this.timeSinceLastAttackMs += deltaMs

    // จัดการ Knockback
    if (this.isKnockedBack) {
      this.knockbackTimer -= deltaMs
      if (this.knockbackTimer <= 0) {
        this.isKnockedBack = false
      } else {
        return // อยู่ในอาการกระเด็น ยังไม่เดินหน้า
      }
    }

    // เดินเข้าหาผู้เล่น
    if (this.body) {
      this.scene.physics.moveTo(this, playerX, playerY, this.moveSpeed)

      // หันหน้าตามทิศทางการเคลื่อนที่ (flipX)
      if (this.body.velocity.x > 5) {
        this.setFlipX(true)
      } else if (this.body.velocity.x < -5) {
        this.setFlipX(false)
      }
    }
  }

  /**
   * คืน Entity กลับเข้า Pool อย่างปลอดภัย
   */
  public deactivate(): void {
    this.setActive(false)
    this.setVisible(false)
    this.clearTint()
    if (this.flashTimer) {
      this.flashTimer.remove(false)
    }
    if (this.body) {
      this.body.enable = false
      this.setVelocity(0, 0)
      this.body.reset(-9999, -9999)
    }
  }
}

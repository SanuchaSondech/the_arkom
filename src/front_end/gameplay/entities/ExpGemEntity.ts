import Phaser from 'phaser'
import type { ExpGemConfig } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { COMBAT_PARAMS } from '../../core/parameters'

/**
 * ExpGemEntity — คลาส Entity ตัวแทนดวงวิญญาณ EXP ที่ดรอปบนพื้น
 * 
 * ยึดมั่นตามกฎ Zero-GC และ 120 FPS:
 * - ใช้เทคนิค DistanceSq (หลีกเลี่ยง Math.sqrt ในลูป)
 * - มีแอนิเมชันลอยกระเพื่อม (Floating Bobbing)
 * - ดูดเข้าหาผู้เล่นเมื่ออยู่ในระยะเก็บ (Pickup Magnet)
 */
export class ExpGemEntity extends Phaser.Physics.Arcade.Sprite {
  public xpValue: number = 1
  private pickupRadiusSq: number = 0
  private collectRadiusSq: number = 0
  private magnetSpeed: number = 0
  private bobTimer: number = 0
  private baseY: number = 0
  private isMagnetized: boolean = false

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.PROP_EXP_GEM)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setActive(false)
    this.setVisible(false)
    this.setDepth(COMBAT_PARAMS.EXP_GEM.DEPTH)

    const pickupRadius = COMBAT_PARAMS.EXP_GEM.PICKUP_RADIUS
    const collectRadius = COMBAT_PARAMS.EXP_GEM.COLLECT_RADIUS
    this.pickupRadiusSq = pickupRadius * pickupRadius
    this.collectRadiusSq = collectRadius * collectRadius
    this.magnetSpeed = COMBAT_PARAMS.EXP_GEM.MAGNET_SPEED
  }

  /**
   * เปิดใช้งาน Exp Gem จาก Pool
   * Zero Allocation
   */
  public spawn(
    x: number,
    y: number,
    value: number,
    customConfig?: ExpGemConfig
  ): void {
    this.setPosition(x, y)
    this.baseY = y
    this.xpValue = value
    this.setActive(true)
    this.setVisible(true)
    this.setAlpha(1)

    const scale = customConfig?.scale ?? COMBAT_PARAMS.EXP_GEM.VISUAL_SCALE
    this.setScale(scale)

    const pickupRadius = customConfig?.pickupRadius ?? COMBAT_PARAMS.EXP_GEM.PICKUP_RADIUS
    this.pickupRadiusSq = pickupRadius * pickupRadius
    this.magnetSpeed = customConfig?.magnetSpeed ?? COMBAT_PARAMS.EXP_GEM.MAGNET_SPEED

    this.bobTimer = Math.random() * Math.PI * 2
    this.isMagnetized = false

    if (this.body) {
      this.body.enable = true
      this.setVelocity(0, 0)
    }
  }

  /**
   * อัปเดตในลูป 120 FPS
   * Zero Allocation
   * @returns true หากถูกผู้เล่นดูดเก็บสำเร็จในเฟรมนี้
   */
  public updateStep(deltaMs: number, playerX: number, playerY: number): boolean {
    if (!this.active) return false

    // ระยะห่างแบบยกกำลังสอง (Squared ไม่ใช้ Math.sqrt เพื่อรักษา 120 FPS)
    const distSq = Phaser.Math.Distance.Squared(this.x, this.y, playerX, playerY)

    // 1. ตรวจสอบการถูกเก็บ
    if (distSq <= this.collectRadiusSq) {
      this.deactivate()
      return true
    }

    // 2. อยู่ในระยะดูดเข้าหาตัวผู้เล่น
    if (distSq <= this.pickupRadiusSq || this.isMagnetized) {
      this.isMagnetized = true
      if (this.body) {
        this.scene.physics.moveTo(this, playerX, playerY, this.magnetSpeed)
      }
    } else {
      // 3. ลอยกระเพื่อมเบาๆ อยู่กับที่ (Floating Bobbing)
      this.bobTimer += deltaMs * COMBAT_PARAMS.EXP_GEM.FLOAT_SPEED_RAD
      this.y = this.baseY + Math.sin(this.bobTimer) * COMBAT_PARAMS.EXP_GEM.FLOAT_AMPLITUDE
    }

    return false
  }

  /**
   * คืนเข้า Pool
   */
  public deactivate(): void {
    this.setActive(false)
    this.setVisible(false)
    if (this.body) {
      this.body.enable = false
      this.setVelocity(0, 0)
    }
  }
}

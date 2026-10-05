import Phaser from 'phaser'
import type { DamageTextConfig } from '../../../types'
import { COMBAT_PARAMS } from '../../core/parameters'

/**
 * DamageTextEntity — คลาส Entity ตัวแทนตัวเลขดาเมจลอยขึ้นและจางหาย
 * 
 * ยึดมั่นตามกฎ Zero-GC และ 120 FPS:
 * - ตัวเลขมี Stroke สีดำหนาชัดเจน อ่านออกง่าย
 * - Critical Hit ตัวใหญ่กว่าและมีสีเหลืองทองเรืองแสง
 * - นำกลับมาใช้ใหม่ผ่าน DamageTextPool โดยไม่สร้าง Object ใหม่ในลูป
 */
export class DamageTextEntity extends Phaser.GameObjects.Text {
  private timer: number = 0
  private maxDuration: number = 0
  private driftVelocityY: number = 0

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${COMBAT_PARAMS.DAMAGE_TEXT.NORMAL_FONT_SIZE}px`,
      fontStyle: 'bold',
      color: COMBAT_PARAMS.DAMAGE_TEXT.NORMAL_COLOR,
      stroke: COMBAT_PARAMS.DAMAGE_TEXT.STROKE_COLOR,
      strokeThickness: COMBAT_PARAMS.DAMAGE_TEXT.NORMAL_STROKE_THICKNESS,
    })

    scene.add.existing(this)
    this.setOrigin(0.5, 0.5)
    this.setDepth(COMBAT_PARAMS.DAMAGE_TEXT.DEPTH)
    this.setActive(false)
    this.setVisible(false)
  }

  /**
   * เปิดใช้งานตัวเลขดาเมจจาก Pool
   * Zero Allocation
   */
  public spawn(
    x: number,
    y: number,
    damage: number,
    isCritical: boolean = false,
    customConfig?: DamageTextConfig
  ): void {
    const p = COMBAT_PARAMS.DAMAGE_TEXT

    // ข้อความดาเมจ
    const displayText = isCritical ? `CRIT! ${damage}` : `${damage}`
    this.setText(displayText)
    this.setPosition(x, y)
    this.setAlpha(1)
    this.setScale(isCritical ? 1.2 : 1.0)
    this.setActive(true)
    this.setVisible(true)

    // สไตล์ตัวอักษร
    const fontSize = customConfig?.fontSize ?? (isCritical ? p.CRIT_FONT_SIZE : p.NORMAL_FONT_SIZE)
    const color = customConfig?.color ?? (isCritical ? p.CRIT_COLOR : p.NORMAL_COLOR)
    const stroke = customConfig?.strokeColor ?? p.STROKE_COLOR
    const strokeThickness = customConfig?.strokeThickness ?? (isCritical ? p.CRIT_STROKE_THICKNESS : p.NORMAL_STROKE_THICKNESS)

    this.setStyle({
      fontFamily: 'Arial, sans-serif',
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color,
      stroke,
      strokeThickness,
    })

    this.maxDuration = customConfig?.durationMs ?? (isCritical ? p.CRIT_DURATION_MS : p.DURATION_MS)
    this.timer = 0
    const driftDist = customConfig?.driftY ?? p.DRIFT_Y
    this.driftVelocityY = driftDist / this.maxDuration
  }

  /**
   * อัปเดตในลูป 120 FPS
   * Zero Allocation
   */
  public updateStep(deltaMs: number): void {
    if (!this.active) return

    this.timer += deltaMs
    this.y += this.driftVelocityY * deltaMs

    // คำนวณ Alpha ค่อยๆ จางลงช่วงครึ่งหลัง
    const progress = this.timer / this.maxDuration
    if (progress > 0.4) {
      this.setAlpha(1 - (progress - 0.4) / 0.6)
    }

    if (this.timer >= this.maxDuration) {
      this.deactivate()
    }
  }

  /**
   * คืนเข้า Pool
   */
  public deactivate(): void {
    this.setActive(false)
    this.setVisible(false)
  }
}

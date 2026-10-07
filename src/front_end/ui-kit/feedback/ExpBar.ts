import Phaser from 'phaser'
import type { ExpBarOptions } from '../../../types'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../theme/tokens'
import { TYPOGRAPHY } from '../theme/typography'

/**
 * 🔮 ExpBar — คอมโพเนนต์หลอดวิญญาณ EXP รองรับระบบหนี้ติดลบ (Debt Segment)
 * 
 * คุณสมบัติ:
 * 1. หลอดสีเขียววิญญาณ/ฟ้าคราม (Spirit Teal) แสดงเปอร์เซ็นต์ EXP สู่เลเวลถัดไป
 * 2. แถบสีม่วงคำสาป (Debt Segment): หากมีหนี้ EXP จากการกดข้ามการ์ด จะแสดงเป็นช่วงหนี้ที่ต้องชดใช้
 * 3. มี Dirty-Check เพื่อป้องกันการวาดใหม่ทุกเฟรม (Zero-GC)
 */
export class ExpBar extends Phaser.GameObjects.Container {
  private barWidth: number
  private barHeight: number
  private lastXp: number = -1
  private lastXpNeeded: number = -1
  private lastDebt: number = -1

  private bgRect: Phaser.GameObjects.Rectangle
  private fillRect: Phaser.GameObjects.Rectangle
  private debtRect: Phaser.GameObjects.Rectangle
  private borderRect: Phaser.GameObjects.Rectangle
  private labelText?: Phaser.GameObjects.Text

  private fillTween?: Phaser.Tweens.Tween

  constructor(scene: Phaser.Scene, x: number, y: number, options?: Partial<ExpBarOptions>) {
    super(scene, x, y)
    scene.add.existing(this)

    const cfg = UI_PARAMS.HUD.EXP_BAR
    this.barWidth = options?.width ?? cfg.WIDTH
    this.barHeight = options?.height ?? cfg.HEIGHT

    const fillColor = options?.fillColor ?? cfg.FILL_COLOR
    const debtColor = options?.debtColor ?? cfg.DEBT_COLOR
    const bgColor = options?.bgColor ?? cfg.BG_COLOR
    const borderColor = options?.borderColor ?? cfg.BORDER_COLOR
    const borderWidth = options?.borderWidth ?? cfg.BORDER_WIDTH

    // 1. พื้นหลังหลอด
    this.bgRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, bgColor)
    this.bgRect.setOrigin(0, 0.5)
    this.add(this.bgRect)

    // 2. แถบหนี้ติดลบ (สีม่วงเข้ม แสดงเมื่อ xpDebt > 0)
    this.debtRect = scene.add.rectangle(0, 0, 0, this.barHeight, debtColor)
    this.debtRect.setOrigin(0, 0.5)
    this.debtRect.setVisible(false)
    this.add(this.debtRect)

    // 3. แถบ EXP วิญญาณจริง (สีเขียวพราย/ฟ้าคราม)
    this.fillRect = scene.add.rectangle(0, 0, 0, this.barHeight, fillColor)
    this.fillRect.setOrigin(0, 0.5)
    this.add(this.fillRect)

    // 4. ไฮไลต์ประกายแสงด้านบน
    const shine = scene.add.rectangle(0, -this.barHeight / 4, this.barWidth, this.barHeight / 2, 0xffffff, 0.1)
    shine.setOrigin(0, 0.5)
    this.add(shine)

    // 5. กรอบทองเขียวครอบรอบ
    this.borderRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight)
    this.borderRect.setOrigin(0, 0.5)
    this.borderRect.setStrokeStyle(borderWidth, borderColor)
    this.add(this.borderRect)

    // 6. ข้อความตัวเลข EXP
    if (options?.showText !== false) {
      this.labelText = scene.add.text(
        this.barWidth / 2,
        0,
        '',
        {
          ...TYPOGRAPHY.BODY,
          fontSize: '10px',
          fontStyle: 'bold',
          color: THEME_COLORS.TEXT_PRIMARY,
          stroke: THEME_COLORS.TEXT_STROKE,
          strokeThickness: 2,
        }
      ).setOrigin(0.5)
      this.add(this.labelText)
    }
  }

  /**
   * อัปเดตค่าความคืบหน้า EXP และหนี้ติดลบ
   * Zero-GC Dirty Check
   */
  public setValue(xp: number, xpNeeded: number, xpDebt: number = 0): void {
    if (xp === this.lastXp && xpNeeded === this.lastXpNeeded && xpDebt === this.lastDebt) return

    this.lastXp = xp
    this.lastXpNeeded = xpNeeded
    this.lastDebt = xpDebt

    const safeNeeded = Math.max(1, xpNeeded)
    const ratio = Phaser.Math.Clamp(xp / safeNeeded, 0, 1)
    const targetWidth = ratio * this.barWidth

    // จัดการแถบหนี้ EXP (ถ้ามี)
    if (xpDebt > 0) {
      this.debtRect.setVisible(true)
      const debtRatio = Phaser.Math.Clamp(xpDebt / safeNeeded, 0, 1)
      this.debtRect.width = debtRatio * this.barWidth
    } else {
      this.debtRect.setVisible(false)
      this.debtRect.width = 0
    }

    // แอนิเมชันรูดหลอด EXP อย่างนุ่มนวล
    if (this.fillTween) {
      this.fillTween.stop()
    }
    this.fillTween = this.scene.tweens.add({
      targets: this.fillRect,
      width: targetWidth,
      duration: 180,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.fillTween = undefined
      },
    })

    // อัปเดตตัวเลข
    if (this.labelText) {
      if (xpDebt > 0) {
        this.labelText.setText(`XP ${xp}/${safeNeeded} (หนี้: -${xpDebt})`)
      } else {
        this.labelText.setText(`XP ${xp}/${safeNeeded}`)
      }
    }
  }

  public override destroy(fromScene?: boolean): void {
    if (this.fillTween) {
      this.fillTween.stop()
    }
    super.destroy(fromScene)
  }
}

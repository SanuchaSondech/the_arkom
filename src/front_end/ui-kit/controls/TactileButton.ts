import Phaser from 'phaser'
import { THEME_COLORS } from '../theme/tokens'
import { TYPOGRAPHY } from '../theme/typography'

export interface TactileButtonOptions {
  width?: number
  height?: number
  bgColor?: number
  borderColor?: number
  textColor?: string
}

/**
 * TactileButton — ปุ่มเกมแท้พร้อมเอฟเฟกต์ตอบสนองการกดแบบมีน้ำหนัก (Tactile Micro-interactions)
 * - Hover: ขยายขนาด 1.04x นุ่มนวล
 * - Press (PointerDown): ย่อขนาด 0.95x บ่งบอกการถูกกด
 * - Release (PointerUp): เด้งสปริงคืนรูป และรันคำสั่ง callback
 */
export class TactileButton extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle
  private labelText: Phaser.GameObjects.Text

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    onClick: () => void,
    options: TactileButtonOptions = {}
  ) {
    super(scene, x, y)

    const width = options.width ?? 280
    const height = options.height ?? 64
    const bgColor = options.bgColor ?? THEME_COLORS.PANEL_BG
    const borderColor = options.borderColor ?? THEME_COLORS.GOLD_BASE

    // กรอบพื้นหลัง
    this.bg = scene.add.rectangle(0, 0, width, height, bgColor, 0.9)
    this.bg.setStrokeStyle(3, borderColor)
    this.add(this.bg)

    // ข้อความบนปุ่ม
    this.labelText = scene.add.text(0, 0, text, {
      ...TYPOGRAPHY.BUTTON,
      color: options.textColor ?? THEME_COLORS.TEXT_PRIMARY,
    })
    this.labelText.setOrigin(0.5)
    this.add(this.labelText)

    // กำหนดขนาดให้ Container และเปิดระบบตอบสนอง
    this.setSize(width, height)
    this.setInteractive({ useHandCursor: true })

    // Hover Event
    this.on('pointerover', () => {
      this.bg.setStrokeStyle(4, THEME_COLORS.GOLD_BRIGHT)
      this.labelText.setColor(THEME_COLORS.TEXT_GOLD)
      scene.tweens.add({
        targets: this,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 80,
        ease: 'Quad.easeOut',
      })
    })

    // Out Event
    this.on('pointerout', () => {
      this.bg.setStrokeStyle(3, borderColor)
      this.labelText.setColor(options.textColor ?? THEME_COLORS.TEXT_PRIMARY)
      scene.tweens.add({
        targets: this,
        scaleX: 1.0,
        scaleY: 1.0,
        duration: 100,
        ease: 'Quad.easeIn',
      })
    })

    // Press Down Event
    this.on('pointerdown', () => {
      scene.tweens.add({
        targets: this,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 60,
        ease: 'Quad.easeIn',
      })
    })

    // Release Up Event
    this.on('pointerup', () => {
      scene.tweens.add({
        targets: this,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 90,
        ease: 'Back.easeOut',
        onComplete: () => {
          onClick()
        },
      })
    })

    scene.add.existing(this)
  }

  public setText(text: string): this {
    this.labelText.setText(text)
    return this
  }
}

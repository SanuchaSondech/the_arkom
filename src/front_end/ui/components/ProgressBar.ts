export interface ProgressBarConfig {
  x: number
  y: number
  width: number
  height: number
  barColor: number
  bgColor?: number
  borderColor?: number
  showText?: boolean
}

export class ProgressBar extends Phaser.GameObjects.Container {
  private bgRect: Phaser.GameObjects.Rectangle
  private fillRect: Phaser.GameObjects.Rectangle
  private borderRect: Phaser.GameObjects.Rectangle
  private valueText?: Phaser.GameObjects.Text

  private barWidth: number
  private barHeight: number
  private barColor: number

  constructor(scene: Phaser.Scene, config: ProgressBarConfig) {
    super(scene, config.x, config.y)

    this.barWidth = config.width
    this.barHeight = config.height
    this.barColor = config.barColor

    const bgColor = config.bgColor ?? 0x1a1a24
    const borderColor = config.borderColor ?? 0x4a4a5a

    this.bgRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, bgColor)
      .setOrigin(0, 0.5)

    this.fillRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, this.barColor)
      .setOrigin(0, 0.5)

    this.borderRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight)
      .setOrigin(0, 0.5)
      .setStrokeStyle(2, borderColor)

    this.add([this.bgRect, this.fillRect, this.borderRect])

    if (config.showText) {
      this.valueText = scene.add.text(this.barWidth / 2, 0, '', {
        fontSize: '12px',
        color: '#ffffff',
        fontStyle: 'bold',
      }).setOrigin(0.5)
      this.add(this.valueText)
    }

    scene.add.existing(this)
  }

  public setValue(current: number, max: number): void {
    const clampedCurrent = Math.max(0, Math.min(current, max))
    const ratio = max > 0 ? clampedCurrent / max : 0

    this.fillRect.width = this.barWidth * ratio

    if (this.valueText) {
      this.valueText.setText(`${Math.floor(clampedCurrent)} / ${Math.floor(max)}`)
    }
  }
}

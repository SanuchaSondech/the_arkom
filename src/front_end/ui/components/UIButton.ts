export interface UIButtonConfig {
  x: number
  y: number
  width?: number
  height?: number
  text: string
  fontSize?: number
  backgroundColor?: number
  hoverColor?: number
  textColor?: string
  onClick: () => void
}

export class UIButton extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Rectangle
  private label: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene, config: UIButtonConfig) {
    super(scene, config.x, config.y)

    const width = config.width || 200
    const height = config.height || 50
    const bgColor = config.backgroundColor ?? 0x2b2b36
    const hoverColor = config.hoverColor ?? 0x4a4a5e
    const txtColor = config.textColor || '#ffffff'
    const fontSz = config.fontSize || 20

    this.background = scene.add.rectangle(0, 0, width, height, bgColor)
      .setStrokeStyle(2, 0x8b8b9e)

    this.label = scene.add.text(0, 0, config.text, {
      fontSize: `${fontSz}px`,
      color: txtColor,
      fontStyle: 'bold',
    }).setOrigin(0.5)

    this.add([this.background, this.label])

    this.background.setInteractive({ useHandCursor: true })

    this.background.on('pointerover', () => {
      this.background.setFillStyle(hoverColor)
      this.setScale(1.05)
    })

    this.background.on('pointerout', () => {
      this.background.setFillStyle(bgColor)
      this.setScale(1.0)
    })

    this.background.on('pointerdown', () => {
      this.setScale(0.95)
    })

    this.background.on('pointerup', () => {
      this.setScale(1.05)
      config.onClick()
    })

    scene.add.existing(this)
  }

  public setText(text: string): void {
    this.label.setText(text)
  }

  public setEnabled(enabled: boolean): void {
    if (enabled) {
      this.background.setInteractive({ useHandCursor: true })
      this.setAlpha(1.0)
    } else {
      this.background.disableInteractive()
      this.setAlpha(0.5)
    }
  }
}

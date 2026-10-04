import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    // Assets preload will be configured here
  }

  create(): void {
    const { width, height } = this.scale

    const text = this.add.text(width / 2, height / 2, 'ARKOM (อาคม)\nFront-End Architecture Ready', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: '#f8f9fa',
      stroke: '#050305',
      strokeThickness: 4,
      align: 'center',
    })
    text.setOrigin(0.5)
  }
}

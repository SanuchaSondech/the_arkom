import { ProgressBar } from '../components/ProgressBar'
import { UIButton } from '../components/UIButton'

export class HUD extends Phaser.GameObjects.Container {
  private hpBar: ProgressBar
  private xpBar: ProgressBar
  private waveText: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene, onPauseClick: () => void) {
    super(scene, 0, 0)

    this.hpBar = new ProgressBar(scene, {
      x: 20,
      y: 30,
      width: 200,
      height: 20,
      barColor: 0xe74c3c,
      showText: true,
    })

    this.xpBar = new ProgressBar(scene, {
      x: 20,
      y: 60,
      width: 200,
      height: 12,
      barColor: 0x3498db,
      showText: false,
    })

    this.waveText = scene.add.text(scene.cameras.main.width / 2, 25, 'WAVE 1', {
      fontSize: '24px',
      color: '#f1c40f',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    const pauseBtn = new UIButton(scene, {
      x: scene.cameras.main.width - 60,
      y: 35,
      width: 80,
      height: 35,
      text: 'Pause',
      fontSize: 14,
      onClick: onPauseClick,
    })

    this.add([this.hpBar, this.xpBar, this.waveText, pauseBtn])
    this.setScrollFactor(0)

    scene.add.existing(this)
  }

  public updateHP(current: number, max: number): void {
    this.hpBar.setValue(current, max)
  }

  public updateXP(current: number, needed: number): void {
    this.xpBar.setValue(current, needed)
  }

  public updateWave(wave: number): void {
    this.waveText.setText(`WAVE ${wave}`)
  }
}

import { UIButton } from '../../ui/components/UIButton'
import { SaveManager, GameSessionManager } from '../../../data_base/database_services'

export class MainMenuScene extends Phaser.Scene {
  private goldText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'MainMenuScene' })
  }

  create(): void {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, height / 2 - 180, 'อาคม (ARKOM)', {
      fontSize: '48px',
      color: '#f1c40f',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    this.add.text(width / 2, height / 2 - 130, 'Roguelike Action Survivors', {
      fontSize: '18px',
      color: '#bdc3c7',
    }).setOrigin(0.5)

    const save = SaveManager.load()
    this.goldText = this.add.text(20, 20, `💰 Gold: ${save.gold}`, {
      fontSize: '20px',
      color: '#f39c12',
      fontStyle: 'bold',
    })

    let currentY = height / 2 - 40

    if (SaveManager.hasActiveRun()) {
      new UIButton(this, {
        x: width / 2,
        y: currentY,
        width: 240,
        height: 50,
        text: '▶️ เล่นต่อ (Continue)',
        backgroundColor: 0x27ae60,
        hoverColor: 0x2ecc71,
        onClick: () => this.handleContinueGame(),
      })
      currentY += 65
    }

    new UIButton(this, {
      x: width / 2,
      y: currentY,
      width: 240,
      height: 50,
      text: '⚔️ เล่นใหม่ (New Game)',
      backgroundColor: 0x2980b9,
      hoverColor: 0x3498db,
      onClick: () => this.scene.start('CharSelectScene'),
    })
    currentY += 65

    new UIButton(this, {
      x: width / 2,
      y: currentY,
      width: 240,
      height: 50,
      text: '🗺️ เลือกแมพ (Select Map)',
      onClick: () => this.scene.start('MapSelectScene'),
    })
    currentY += 65

    new UIButton(this, {
      x: width / 2,
      y: currentY,
      width: 240,
      height: 50,
      text: '⚙️ ตั้งค่า (Settings)',
      onClick: () => this.handleSettings(),
    })
  }

  private handleContinueGame(): void {
    const snapshot = SaveManager.getCurrentRun()
    if (snapshot) {
      GameSessionManager.restoreFromSnapshot(snapshot)
      this.scene.start('GameScene')
    }
  }

  private handleSettings(): void {
    const save = SaveManager.load()
    const newSfx = save.settings.sfxVolume > 0 ? 0 : 1.0
    SaveManager.updateSettings({ sfxVolume: newSfx })
    alert(`SFX Sound: ${newSfx > 0 ? 'ON (100%)' : 'OFF (0%)'}`)
  }
}

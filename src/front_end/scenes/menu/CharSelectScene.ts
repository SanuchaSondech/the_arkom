import { CharacterService } from '../../../back_end/services'
import { UIButton } from '../../ui/components/UIButton'

export class CharSelectScene extends Phaser.Scene {
  private selectedCharId: number = 1

  constructor() {
    super({ key: 'CharSelectScene' })
  }

  create(): void {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, 50, 'เลือกตัวละคร (Select Character)', {
      fontSize: '32px',
      color: '#f1c40f',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    const characters = CharacterService.getSelectableCharacters()

    let startY = 120

    characters.forEach((char) => {
      const cardBg = this.add.rectangle(width / 2, startY, width - 80, 80, char.isUnlocked ? 0x2c3e50 : 0x7f8c8d)
        .setStrokeStyle(2, this.selectedCharId === char.id ? 0xf1c40f : 0x34495e)

      const textInfo = char.isUnlocked
        ? `${char.name} (คลาส: ${char.className})\n${char.description}`
        : `${char.name} [ยังไม่ปลดล็อก]`

      this.add.text(width / 2 - 180, startY, textInfo, {
        fontSize: '16px',
        color: '#ffffff',
      }).setOrigin(0, 0.5)

      if (char.isUnlocked) {
        cardBg.setInteractive({ useHandCursor: true })
        cardBg.on('pointerdown', () => {
          this.selectedCharId = char.id
          this.scene.restart()
        })
      }

      startY += 95
    })

    new UIButton(this, {
      x: width / 2 + 110,
      y: height - 60,
      width: 180,
      height: 45,
      text: 'เริ่มเกม ⚔️',
      backgroundColor: 0x27ae60,
      hoverColor: 0x2ecc71,
      onClick: () => this.handleStartGame(),
    })

    new UIButton(this, {
      x: width / 2 - 110,
      y: height - 60,
      width: 180,
      height: 45,
      text: '⬅️ ย้อนกลับ',
      onClick: () => this.scene.start('MainMenuScene'),
    })
  }

  private handleStartGame(): void {
    CharacterService.startSession(this.selectedCharId, 1)
    this.scene.start('GameScene')
  }
}

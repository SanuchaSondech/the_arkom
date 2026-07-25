import { MapService } from '../../../back_end/services'
import { UIButton } from '../../ui/components/UIButton'

export class MapSelectScene extends Phaser.Scene {
  private selectedMapId: number = 1

  constructor() {
    super({ key: 'MapSelectScene' })
  }

  create(): void {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, 50, 'เลือกแมพ (Select Map)', {
      fontSize: '32px',
      color: '#f1c40f',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    // 🗺️ เรียกใช้บริการจาก MapService Interface/Facade
    const maps = MapService.getSelectableMaps()

    let startY = 130

    maps.forEach((map) => {
      const cardBg = this.add.rectangle(width / 2, startY, width - 80, 90, map.isUnlocked ? 0x34495e : 0x7f8c8d)
        .setStrokeStyle(2, this.selectedMapId === map.id ? 0xf1c40f : 0x2c3e50)

      const textInfo = map.isUnlocked
        ? `${map.name}\nขนาด: ${map.width} x ${map.height} px\n${map.description}`
        : `${map.name} [ยังไม่ปลดล็อก]`

      this.add.text(width / 2 - 180, startY, textInfo, {
        fontSize: '16px',
        color: '#ffffff',
      }).setOrigin(0, 0.5)

      if (map.canEnter) {
        cardBg.setInteractive({ useHandCursor: true })
        cardBg.on('pointerdown', () => {
          this.selectedMapId = map.id
          this.scene.restart()
        })
      }

      startY += 105
    })

    new UIButton(this, {
      x: width / 2 + 110,
      y: height - 60,
      width: 180,
      height: 45,
      text: 'ตกลง ✅',
      backgroundColor: 0x27ae60,
      hoverColor: 0x2ecc71,
      onClick: () => this.scene.start('CharSelectScene'),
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
}

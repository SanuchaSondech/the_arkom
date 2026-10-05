import Phaser from 'phaser'
import { SceneKey } from '../../app/sceneKeys'
import { CharacterService, MapService } from '../../../back_end/services'


import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { TactileButton } from '../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'

export class MapSelectScene extends Phaser.Scene {
  private characterId: number = 1
  private selectedMapId: number = 1
  private mapDescText!: Phaser.GameObjects.Text
  private mapDetailText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: SceneKey.MAP_SELECT })
  }

  init(data?: { characterId?: number }): void {
    if (data?.characterId) {
      this.characterId = data.characterId
    }
  }

  create(): void {
    const { width, height } = this.scale
    const maps = MapService.getSelectableMaps()

    // 1. พื้นหลัง
    this.add.rectangle(width / 2, height / 2, width, height, THEME_COLORS.BG_DARK)

    // 2. หัวข้อหน้า
    const title = this.add.text(width / 2, 60, 'เลือกสถานที่ (Map Select)', TYPOGRAPHY.TITLE)
    title.setOrigin(0.5)

    // 3. แผงแสดงรายละเอียดแมพที่เลือก (ด้านขวา)
    const detailPanel = this.add.rectangle(width * 0.72, height * 0.48, 560, 460, THEME_COLORS.PANEL_BG)
    detailPanel.setStrokeStyle(3, THEME_COLORS.GOLD_BASE)

    this.mapDescText = this.add.text(width * 0.72 - 250, height * 0.30, '', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '26px',
      color: THEME_COLORS.TEXT_GOLD,
    })

    this.mapDetailText = this.add.text(width * 0.72 - 250, height * 0.38, '', {
      ...TYPOGRAPHY.BODY,
      lineSpacing: 12,
      wordWrap: { width: 500 },
    })

    // 4. รายการการ์ดแมพ (ด้านซ้าย เรียงแนวตั้ง/กริด)
    const cardX = width * 0.32
    const cardStartY = height * 0.30
    const cardSpacing = 140

    maps.forEach((mapData, index) => {
      const cardY = cardStartY + index * cardSpacing
      const isSelected = mapData.id === this.selectedMapId

      const card = this.add.rectangle(cardX, cardY, 520, 110, THEME_COLORS.PANEL_BG_LIGHT)
      card.setStrokeStyle(isSelected ? 4 : 2, isSelected ? THEME_COLORS.GOLD_BRIGHT : THEME_COLORS.PANEL_BORDER)
      card.setInteractive({ useHandCursor: true })

      // ชื่อแมพ
      this.add.text(cardX - 230, cardY - 20, mapData.name, {
        ...TYPOGRAPHY.HEADER,
        fontSize: '22px',
        color: mapData.canEnter ? THEME_COLORS.TEXT_PRIMARY : THEME_COLORS.TEXT_MUTED,
      })

      // สถานะปลดล็อก / ข้อความย่อย
      const statusStr = mapData.canEnter ? 'สถานะ: ปลดล็อกแล้ว พร้อมเข้าสู้' : 'สถานะ: ต้องผ่านด่านก่อนหน้าก่อน'
      this.add.text(cardX - 230, cardY + 15, statusStr, TYPOGRAPHY.BODY_MUTED)

      card.on('pointerdown', () => {
        if (!mapData.canEnter) return
        this.selectedMapId = mapData.id
        this.updateMapPreview(mapData.id, mapData.name, mapData.description)
        this.scene.restart({ characterId: this.characterId })
      })
    })

    // อัปเดตข้อมูลพรีวิวแมพแรก
    const currentMap = maps.find((m) => m.id === this.selectedMapId) || maps[0]
    if (currentMap) {
      this.selectedMapId = currentMap.id
      this.updateMapPreview(currentMap.id, currentMap.name, currentMap.description)
    }

    // 5. ปุ่มเริ่มเล่น (เข้าสู่แดนอาคม)
    new TactileButton(
      this,
      width / 2 + 200,
      height - 80,
      'เข้าสู่แดนอาคม (Start Run)',
      () => {
        // เริ่มรอบการเล่นใน session
        CharacterService.startSession(this.characterId, this.selectedMapId)

        // นำทางเข้าสู่ RunScene
        SceneNavigator.goTo(this, SceneKey.RUN, {
          characterId: this.characterId,
          mapId: this.selectedMapId,
        })
      },
      { width: 340, height: 60, borderColor: THEME_COLORS.GOLD_BRIGHT }
    )

    // 6. ปุ่มย้อนกลับ (Back to Char Select)
    new TactileButton(
      this,
      width / 2 - 200,
      height - 80,
      'ย้อนกลับ (Back)',
      () => {
        SceneNavigator.goTo(this, SceneKey.CHAR_SELECT)
      },
      { width: 240, height: 60, borderColor: THEME_COLORS.PANEL_BORDER }
    )
  }

  private updateMapPreview(mapId: number, name: string, desc: string): void {
    const bounds = MapService.getMapBounds(mapId)
    this.mapDescText.setText(name)
    this.mapDetailText.setText([
      `รายละเอียด: ${desc || 'ดินแดนอาถรรพ์ที่เต็มไปด้วยวิญญาณร้าย'}`,
      `ขนาดแผนที่: ${bounds.width} x ${bounds.height} พิกเซล`,
      `เป้าหมาย: กำจัดศัตรู เอาชีวิตรอด และปราบจอมผีประจำด่าน`,
    ])
  }
}

import Phaser from 'phaser'
import { SceneKey } from '../../app/sceneKeys'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { CharacterService } from '../../core/backend'
import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { TactileButton } from '../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'

export class CharSelectScene extends Phaser.Scene {
  private selectedCharacterId: number = 1
  private statsText!: Phaser.GameObjects.Text
  private characterDescText!: Phaser.GameObjects.Text
  private charPortraitImage!: Phaser.GameObjects.Image

  constructor() {
    super({ key: SceneKey.CHAR_SELECT })
  }

  create(): void {
    const { width, height } = this.scale
    const characters = CharacterService.getSelectableCharacters()

    // 1. พื้นหลัง
    this.add.rectangle(width / 2, height / 2, width, height, THEME_COLORS.BG_DARK)

    // 2. หัวข้อหน้า
    const title = this.add.text(width / 2, 60, 'เลือกหมอผี (Character Select)', TYPOGRAPHY.TITLE)
    title.setOrigin(0.5)

    // 3. แผงแสดงรายละเอียดตัวละคร (ด้านบน)
    const detailPanel = this.add.rectangle(width / 2, height * 0.36, 1200, 320, THEME_COLORS.PANEL_BG)
    detailPanel.setStrokeStyle(3, THEME_COLORS.GOLD_BASE)

    // กรอบรูปตัวละคร (ฝั่งซ้ายของแผง — กรอบเป็นตัวจัดการขนาดภาพอัตโนมัติ)
    const FRAME_WIDTH = 220
    const FRAME_HEIGHT = 270
    const frameX = width / 2 - 440
    const frameY = height * 0.36

    const portraitFrame = this.add.rectangle(frameX, frameY, FRAME_WIDTH, FRAME_HEIGHT, THEME_COLORS.PANEL_BG_LIGHT)
    portraitFrame.setStrokeStyle(2, THEME_COLORS.GOLD_DARK)

    this.charPortraitImage = this.add.image(frameX, frameY, TEXTURE_KEYS.CHAR_KLAHAN, 0)
    // กรอบจัดการสเกลอัตโนมัติ (Auto-fit 90% ของกรอบ ไม่ต้องฮาร์ดโค้ดเป็นรายตัว)
    this.fitImageToFrame(this.charPortraitImage, FRAME_WIDTH, FRAME_HEIGHT)

    // ข้อความรายละเอียด (ฝั่งขวาของแผง)
    this.characterDescText = this.add.text(width / 2 - 300, height * 0.23, '', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '26px',
      color: THEME_COLORS.TEXT_GOLD,
    })

    this.statsText = this.add.text(width / 2 - 300, height * 0.29, '', {
      ...TYPOGRAPHY.BODY,
      lineSpacing: 8,
    })

    // 4. คลังการ์ดตัวละคร (ด้านล่าง)
    const cardStartX = width / 2 - ((characters.length - 1) * 320) / 2
    const cardY = height * 0.68

    characters.forEach((char, index) => {
      const cardX = cardStartX + index * 320
      const isSelected = char.id === this.selectedCharacterId

      const cardBg = this.add.rectangle(cardX, cardY, 280, 160, THEME_COLORS.PANEL_BG_LIGHT)
      cardBg.setStrokeStyle(isSelected ? 4 : 2, isSelected ? THEME_COLORS.GOLD_BRIGHT : THEME_COLORS.PANEL_BORDER)
      cardBg.setInteractive({ useHandCursor: true })

      const nameText = this.add.text(cardX, cardY - 30, char.name, {
        ...TYPOGRAPHY.HEADER,
        fontSize: '24px',
        color: char.isUnlocked ? THEME_COLORS.TEXT_PRIMARY : THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0.5)

      const classText = this.add.text(cardX, cardY + 15, `สาย: ${char.className}`, TYPOGRAPHY.BODY_MUTED).setOrigin(0.5)

      cardBg.on('pointerdown', () => {
        this.selectedCharacterId = char.id
        this.updateCharacterPreview(char.id, char.name, char.description)
        this.scene.restart()
      })
    })

    // อัปเดตสเตตัสเริ่มต้น
    const firstChar = characters.find((c) => c.id === this.selectedCharacterId) || characters[0]
    if (firstChar) {
      this.selectedCharacterId = firstChar.id
      this.updateCharacterPreview(firstChar.id, firstChar.name, firstChar.description)
    }

    // 5. ปุ่มกดยืนยัน (เลือกหมอผีคนนี้)
    new TactileButton(
      this,
      width / 2 + 200,
      height - 80,
      'เลือกหมอผีคนนี้ (Next)',
      () => {
        SceneNavigator.goTo(this, SceneKey.MAP_SELECT, {
          characterId: this.selectedCharacterId,
        })
      },
      { width: 320, height: 60, borderColor: THEME_COLORS.GOLD_BRIGHT }
    )

    // 6. ปุ่มย้อนกลับ (Back to Menu)
    new TactileButton(
      this,
      width / 2 - 200,
      height - 80,
      'ย้อนกลับ (Back)',
      () => {
        SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
      },
      { width: 240, height: 60, borderColor: THEME_COLORS.PANEL_BORDER }
    )
  }

  private updateCharacterPreview(charId: number, name: string, desc: string): void {
    const stats = CharacterService.getPreviewStats(charId)
    this.characterDescText.setText(`${name} — ${desc || 'ผู้ชำนาญคาถาอาคม'}`)

    if (stats) {
      this.statsText.setText([
        `พลังชีวิตสูงสุด (Max HP): ${stats.maxHp}`,
        `พลังโจมตีกายภาพ (Physical ATK): ${stats.physical_attack}`,
        `พลังโจมตีอาคม (Arkom ATK): ${stats.arkom_attack}`,
        `พลังป้องกัน (Defense): ${stats.defense}`,
        `ความเร็วการเคลื่อนที่ (Speed): ${stats.speed}`,
        `โอกาสคริติคอล (Crit Chance): ${stats.critical_chance}%`,
        `ความแรงคริติคอล (Crit Damage): ${stats.critical_damage}%`,
      ])
    }
  }

  private fitImageToFrame(img: Phaser.GameObjects.Image, frameW: number, frameH: number, padding: number = 0.9): void {
    const scale = Math.min((frameW * padding) / img.width, (frameH * padding) / img.height)
    img.setScale(scale)
  }
}

import Phaser from 'phaser'
import { SceneKey } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { UI_PARAMS } from '../../core/parameters'
import { CharacterService } from '../../../back_end/services'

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
    const p = UI_PARAMS.CHAR_SELECT

    // 1. พื้นหลัง
    this.add.rectangle(width / 2, height / 2, width, height, THEME_COLORS.BG_DARK)

    // 2. หัวข้อหน้า
    const title = this.add.text(width / 2, p.TITLE_Y, 'เลือกหมอผี (Character Select)', TYPOGRAPHY.TITLE)
    title.setOrigin(0.5)

    // 3. แผงแสดงรายละเอียดตัวละคร (ด้านบน)
    const detailPanel = this.add.rectangle(
      width / 2,
      height * p.DETAIL_PANEL.Y_RATIO,
      p.DETAIL_PANEL.WIDTH,
      p.DETAIL_PANEL.HEIGHT,
      THEME_COLORS.PANEL_BG
    )
    detailPanel.setStrokeStyle(p.DETAIL_PANEL.STROKE_WIDTH, THEME_COLORS.GOLD_BASE)

    // กรอบรูปตัวละคร (ฝั่งซ้ายของแผง — กรอบเป็นตัวจัดการขนาดภาพอัตโนมัติ)
    const frameX = width / 2 + p.PORTRAIT_FRAME.OFFSET_X_FROM_CENTER
    const frameY = height * p.DETAIL_PANEL.Y_RATIO
    const frameW = p.PORTRAIT_FRAME.WIDTH
    const frameH = p.PORTRAIT_FRAME.HEIGHT

    const portraitFrame = this.add.rectangle(frameX, frameY, frameW, frameH, THEME_COLORS.PANEL_BG_LIGHT)
    portraitFrame.setStrokeStyle(2, THEME_COLORS.GOLD_DARK)

    this.charPortraitImage = this.add.image(frameX, frameY, TEXTURE_KEYS.CHAR_KLAHAN, 0)
    // กรอบจัดการสเกลอัตโนมัติ (Auto-fit ตามขนาดกรอบ ไม่ต้องฮาร์ดโค้ดเป็นรายตัว)
    this.fitImageToFrame(this.charPortraitImage, frameW, frameH, p.PORTRAIT_FRAME.PADDING_RATIO)

    // ข้อความรายละเอียด (ฝั่งขวาของแผง)
    this.characterDescText = this.add.text(
      width / 2 + p.TEXT_OFFSETS.NAME_OFFSET_X,
      height * p.TEXT_OFFSETS.DESC_Y_RATIO,
      '',
      {
        ...TYPOGRAPHY.HEADER,
        fontSize: '26px',
        color: THEME_COLORS.TEXT_GOLD,
      }
    )

    this.statsText = this.add.text(
      width / 2 + p.TEXT_OFFSETS.NAME_OFFSET_X,
      height * p.TEXT_OFFSETS.STATS_Y_RATIO,
      '',
      {
        ...TYPOGRAPHY.BODY,
        lineSpacing: p.TEXT_OFFSETS.STATS_LINE_SPACING,
      }
    )

    // 4. คลังการ์ดตัวละคร (ด้านล่าง)
    const cardStartX = width / 2 - ((characters.length - 1) * p.CARDS.SPACING_X) / 2
    const cardY = height * p.CARDS.Y_RATIO

    characters.forEach((char, index) => {
      const cardX = cardStartX + index * p.CARDS.SPACING_X
      const isSelected = char.id === this.selectedCharacterId

      const cardBg = this.add.rectangle(cardX, cardY, p.CARDS.WIDTH, p.CARDS.HEIGHT, THEME_COLORS.PANEL_BG_LIGHT)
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
      width / 2 + p.NAV_BUTTONS.CONFIRM_OFFSET_X,
      height - p.NAV_BUTTONS.BOTTOM_MARGIN,
      'เลือกหมอผีคนนี้ (Next)',
      () => {
        SceneNavigator.goTo(this, SceneKey.MAP_SELECT, {
          characterId: this.selectedCharacterId,
        })
      },
      { width: p.NAV_BUTTONS.CONFIRM_WIDTH, height: 60, borderColor: THEME_COLORS.GOLD_BRIGHT }
    )

    // 6. ปุ่มย้อนกลับ (Back to Menu)
    new TactileButton(
      this,
      width / 2 + p.NAV_BUTTONS.BACK_OFFSET_X,
      height - p.NAV_BUTTONS.BOTTOM_MARGIN,
      'ย้อนกลับ (Back)',
      () => {
        SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
      },
      { width: p.NAV_BUTTONS.BACK_WIDTH, height: 60, borderColor: THEME_COLORS.PANEL_BORDER }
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
        `โอกาสคริติคอล (Crit Chance): ${Math.round(stats.critical_chance * 100)}%`,
        `ความแรงคริติคอล (Crit Damage): ${Math.round(stats.critical_damage * 100)}%`,
      ])
    }
  }

  private fitImageToFrame(img: Phaser.GameObjects.Image, frameW: number, frameH: number, paddingRatio: number = 0.9): void {
    const scale = Math.min((frameW * paddingRatio) / img.width, (frameH * paddingRatio) / img.height)
    img.setScale(scale)
  }
}

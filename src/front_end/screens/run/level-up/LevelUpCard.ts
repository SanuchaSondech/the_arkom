import Phaser from 'phaser'
import type { LevelUpCardViewData } from '../../../../types'
import { TEXTURE_KEYS } from '../../../core/assetPaths'
import { UI_PARAMS } from '../../../core/parameters'
import { THEME_COLORS } from '../../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../../ui-kit/theme/typography'

/**
 * 🃏 LevelUpCard — การ์ดยันต์สกิลสไตล์ Dark Fantasy Thai Horror
 * 
 * - กรอบยันต์ลงอาคม ขอบสีทองและเส้นขอบสองชั้น
 * - แสดงชื่อสกิล ไอคอนสกิล ป้ายเลเวล (Lv.X) และคำอธิบายย่อ
 * - แอนิเมชัน Interactive: Hover ขยายและเรืองแสงสีทอง, Click ส่งข้อมูลกลับ
 */
export class LevelUpCard extends Phaser.GameObjects.Container {
  public readonly cardData: LevelUpCardViewData
  private bgPanel: Phaser.GameObjects.Rectangle
  private innerBorder: Phaser.GameObjects.Rectangle
  private titleText: Phaser.GameObjects.Text
  private categoryText: Phaser.GameObjects.Text
  private levelBadgeBg: Phaser.GameObjects.Rectangle
  private levelBadgeText: Phaser.GameObjects.Text
  private iconSprite: Phaser.GameObjects.Sprite | Phaser.GameObjects.Image
  private descText: Phaser.GameObjects.Text
  private glowEffect: Phaser.GameObjects.Rectangle

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    cardData: LevelUpCardViewData,
    onSelect: (card: LevelUpCardViewData) => void
  ) {
    super(scene, x, y)
    this.cardData = cardData

    const p = UI_PARAMS.LEVEL_UP.CARD
    const width = p.WIDTH
    const height = p.HEIGHT

    // 0. แสงเรืองรองขอบนอก (Outer Glow)
    this.glowEffect = scene.add.rectangle(0, 0, width + 14, height + 14, THEME_COLORS.GOLD_BRIGHT, 0)
    this.add(this.glowEffect)

    // 1. กรอบพื้นหลังการ์ดสไตล์ยันต์โบราณ
    this.bgPanel = scene.add.rectangle(0, 0, width, height, 0x120d18, 0.95)
    this.bgPanel.setStrokeStyle(p.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.add(this.bgPanel)

    // 2. ลวดลายกรอบชั้นใน (Double Talisman Border)
    this.innerBorder = scene.add.rectangle(0, 0, width - 16, height - 16, 0x000000, 0)
    this.innerBorder.setStrokeStyle(1, THEME_COLORS.GOLD_DARK, 0.6)
    this.add(this.innerBorder)

    // 3. ป้ายกำกับประเภท / หมวดหมู่ (Top Subtitle)
    this.categoryText = scene.add.text(0, -height / 2 + 24, cardData.subtitle.toUpperCase(), {
      ...TYPOGRAPHY.BODY,
      fontSize: '12px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    this.add(this.categoryText)

    // 4. ชื่อสกิล (Title Header)
    this.titleText = scene.add.text(0, -height / 2 + 52, cardData.title, {
      ...TYPOGRAPHY.HEADER,
      fontSize: '18px',
      color: THEME_COLORS.TEXT_GOLD,
      align: 'center',
      wordWrap: { width: width - 24 },
    }).setOrigin(0.5)
    this.add(this.titleText)

    // 5. ป้ายเลเวล (Level Badge)
    this.levelBadgeBg = scene.add.rectangle(0, -height / 2 + 88, 86, 22, 0x22132e, 0.9)
    this.levelBadgeBg.setStrokeStyle(1.5, THEME_COLORS.GOLD_BASE)
    this.add(this.levelBadgeBg)

    this.levelBadgeText = scene.add.text(0, -height / 2 + 88, cardData.levelText, {
      ...TYPOGRAPHY.BODY,
      fontSize: '12px',
      color: THEME_COLORS.TEXT_GOLD,
      fontStyle: 'bold',
    }).setOrigin(0.5)
    this.add(this.levelBadgeText)

    // 6. ไอคอนสกิลตรงกลาง (Skill Center Icon)
    const iconKey = cardData.iconKey ?? TEXTURE_KEYS.SKILL_TALISMAN_FIST_ICON
    if (scene.textures.exists(iconKey)) {
      this.iconSprite = scene.add.image(0, -10, iconKey)
      this.iconSprite.setDisplaySize(80, 80)
    } else {
      // Fallback Visual Circle
      const fallbackColor = cardData.kind === 'heal' ? 0x2ec4b6 : cardData.kind === 'gold' ? 0xffb703 : 0x8338ec
      this.iconSprite = scene.add.rectangle(0, -10, 72, 72, fallbackColor, 0.8) as unknown as Phaser.GameObjects.Image
    }
    this.add(this.iconSprite)

    // 7. คำอธิบายสกิล (Bottom Description)
    this.descText = scene.add.text(0, height / 2 - 58, cardData.description, {
      ...TYPOGRAPHY.BODY,
      fontSize: '13px',
      color: THEME_COLORS.TEXT_MUTED,
      align: 'center',
      wordWrap: { width: width - 32 },
    }).setOrigin(0.5)
    this.add(this.descText)

    // 8. แถบกดเลือกการ์ดด้านล่าง (Bottom Tap Prompt)
    const selectPrompt = scene.add.text(0, height / 2 - 20, 'แตะเพื่อดูรายละเอียด 👆', {
      ...TYPOGRAPHY.BODY,
      fontSize: '11px',
      color: THEME_COLORS.TEXT_MUTED,
    }).setOrigin(0.5)
    this.add(selectPrompt)

    // 9. ตั้งค่า Interactive และ Pointer Feedback
    this.setSize(width, height)
    this.setInteractive({ useHandCursor: true })

    this.on('pointerover', () => {
      this.bgPanel.setStrokeStyle(3.5, THEME_COLORS.GOLD_BRIGHT)
      this.glowEffect.setFillStyle(THEME_COLORS.GOLD_BRIGHT, 0.25)
      scene.tweens.add({
        targets: this,
        scaleX: p.SCALE_HOVER,
        scaleY: p.SCALE_HOVER,
        y: y - 12,
        duration: 120,
        ease: 'Quad.easeOut',
      })
    })

    this.on('pointerout', () => {
      this.bgPanel.setStrokeStyle(p.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
      this.glowEffect.setFillStyle(THEME_COLORS.GOLD_BRIGHT, 0)
      scene.tweens.add({
        targets: this,
        scaleX: 1.0,
        scaleY: 1.0,
        y,
        duration: 140,
        ease: 'Quad.easeIn',
      })
    })

    this.on('pointerdown', () => {
      scene.tweens.add({
        targets: this,
        scaleX: 0.96,
        scaleY: 0.96,
        duration: 60,
        ease: 'Quad.easeIn',
      })
    })

    this.on('pointerup', () => {
      scene.tweens.add({
        targets: this,
        scaleX: p.SCALE_HOVER,
        scaleY: p.SCALE_HOVER,
        duration: 80,
        ease: 'Back.easeOut',
        onComplete: () => {
          onSelect(this.cardData)
        },
      })
    })

    scene.add.existing(this)
  }
}

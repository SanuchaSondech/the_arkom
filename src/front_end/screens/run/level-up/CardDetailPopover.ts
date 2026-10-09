import Phaser from 'phaser'
import type { LevelUpCardViewData } from '../../../../types'
import { TEXTURE_KEYS } from '../../../core/assetPaths'
import { UI_PARAMS } from '../../../core/parameters'
import { TactileButton } from '../../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../../ui-kit/theme/typography'

/**
 * 🔍 CardDetailPopover — หน้าต่างโฟกัสขยายดูรายละเอียดการ์ดสกิลตาม Wireframe Figma (Screenshot 152157: เลเวลอัพ : เลือก)
 * 
 * Layout:
 * - ซ้าย: การ์ดใหญ่ (ชื่อ + รูปไอคอน + ป้ายเลเวล)
 * - ขวาบน: กล่องคำอธิบายแบบละเอียด (คำอธิบายผลลัพธ์ + สเตตัสที่จะได้รับ)
 * - ขวาล่าง: ปุ่ม [ยกเลิก] และ [ยืนยัน]
 */
export class CardDetailPopover extends Phaser.GameObjects.Container {
  private backdrop: Phaser.GameObjects.Rectangle

  // ฝั่งซ้าย: การ์ดใหญ่ (ชื่อ + รูป)
  private leftCardBg: Phaser.GameObjects.Rectangle
  private leftInnerBorder: Phaser.GameObjects.Rectangle
  private leftIconImage: Phaser.GameObjects.Image
  private leftTitleText: Phaser.GameObjects.Text
  private leftSubtitleText: Phaser.GameObjects.Text
  private leftLevelBadgeBg: Phaser.GameObjects.Rectangle
  private leftLevelBadgeText: Phaser.GameObjects.Text

  // ฝั่งขวา: คำอธิบายแบบละเอียด
  private rightBoxBg: Phaser.GameObjects.Rectangle
  private rightInnerBorder: Phaser.GameObjects.Rectangle
  private rightHeaderLabel: Phaser.GameObjects.Text
  private rightDescText: Phaser.GameObjects.Text

  // ปุ่มแอ็กชันใต้กล่องขวา
  private cancelBtn: TactileButton
  private confirmBtn: TactileButton

  constructor(
    scene: Phaser.Scene,
    onConfirm: (card: LevelUpCardViewData) => void,
    onCancel: () => void
  ) {
    const { width, height } = scene.scale
    super(scene, width / 2, height / 2)

    const p = UI_PARAMS.LEVEL_UP.DETAIL_MODAL

    // 1. ฉากหลังมืดเข้มบล็อกการคลิกทะลุ (Modal Backdrop)
    this.backdrop = scene.add.rectangle(0, 0, width, height, 0x000000, 0.75)
    this.backdrop.setInteractive()
    this.backdrop.on('pointerdown', onCancel)
    this.add(this.backdrop)

    // คำนวณพิกัดแกน X แบ่งซ้ายและขวา
    const totalSpacing = 30
    const leftX = -(p.RIGHT_BOX_WIDTH + totalSpacing) / 2
    const rightX = (p.LEFT_CARD_WIDTH + totalSpacing) / 2

    // ==========================================
    // 2. ฝั่งซ้าย: การ์ดใหญ่ (ชื่อ + รูป)
    // ==========================================
    const leftCardY = 0
    this.leftCardBg = scene.add.rectangle(leftX, leftCardY, p.LEFT_CARD_WIDTH, p.LEFT_CARD_HEIGHT, 0x140e1b, 0.98)
    this.leftCardBg.setStrokeStyle(p.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.add(this.leftCardBg)

    this.leftInnerBorder = scene.add.rectangle(leftX, leftCardY, p.LEFT_CARD_WIDTH - 16, p.LEFT_CARD_HEIGHT - 16, 0x000000, 0)
    this.leftInnerBorder.setStrokeStyle(1.5, THEME_COLORS.GOLD_DARK, 0.7)
    this.add(this.leftInnerBorder)

    // หมวดหมู่วิชา
    this.leftSubtitleText = scene.add.text(leftX, leftCardY - p.LEFT_CARD_HEIGHT / 2 + 35, '', {
      ...TYPOGRAPHY.BODY,
      fontSize: '13px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    this.add(this.leftSubtitleText)

    // ชื่อสกิล
    this.leftTitleText = scene.add.text(leftX, leftCardY - p.LEFT_CARD_HEIGHT / 2 + 70, '', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '22px',
      color: THEME_COLORS.TEXT_GOLD,
      align: 'center',
      wordWrap: { width: p.LEFT_CARD_WIDTH - 30 },
    }).setOrigin(0.5)
    this.add(this.leftTitleText)

    // รูปไอคอนสกิลขนาดใหญ่
    this.leftIconImage = scene.add.image(leftX, leftCardY - 10, TEXTURE_KEYS.SKILL_TALISMAN_FIST_ICON)
    this.leftIconImage.setDisplaySize(120, 120)
    this.add(this.leftIconImage)

    // ป้ายเลเวล
    this.leftLevelBadgeBg = scene.add.rectangle(leftX, leftCardY + 110, 110, 28, 0x22132e, 0.95)
    this.leftLevelBadgeBg.setStrokeStyle(1.5, THEME_COLORS.GOLD_BASE)
    this.add(this.leftLevelBadgeBg)

    this.leftLevelBadgeText = scene.add.text(leftX, leftCardY + 110, '', {
      ...TYPOGRAPHY.BODY,
      fontSize: '14px',
      color: THEME_COLORS.TEXT_GOLD,
      fontStyle: 'bold',
    }).setOrigin(0.5)
    this.add(this.leftLevelBadgeText)

    // ==========================================
    // 3. ฝั่งขวา: คำอธิบายแบบละเอียด (Right Box)
    // ==========================================
    const rightBoxY = -50
    this.rightBoxBg = scene.add.rectangle(rightX, rightBoxY, p.RIGHT_BOX_WIDTH, p.RIGHT_BOX_HEIGHT, 0x140e1b, 0.98)
    this.rightBoxBg.setStrokeStyle(p.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.add(this.rightBoxBg)

    this.rightInnerBorder = scene.add.rectangle(rightX, rightBoxY, p.RIGHT_BOX_WIDTH - 16, p.RIGHT_BOX_HEIGHT - 16, 0x000000, 0)
    this.rightInnerBorder.setStrokeStyle(1.5, THEME_COLORS.GOLD_DARK, 0.7)
    this.add(this.rightInnerBorder)

    this.rightHeaderLabel = scene.add.text(rightX - p.RIGHT_BOX_WIDTH / 2 + 28, rightBoxY - p.RIGHT_BOX_HEIGHT / 2 + 28, '📜 รายละเอียดวิชาอาคม', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '20px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0, 0.5)
    this.add(this.rightHeaderLabel)

    this.rightDescText = scene.add.text(rightX - p.RIGHT_BOX_WIDTH / 2 + 28, rightBoxY - p.RIGHT_BOX_HEIGHT / 2 + 75, '', {
      ...TYPOGRAPHY.BODY,
      fontSize: '16px',
      color: THEME_COLORS.TEXT_PRIMARY,
      lineSpacing: 10,
      wordWrap: { width: p.RIGHT_BOX_WIDTH - 56 },
    }).setOrigin(0, 0)
    this.add(this.rightDescText)

    // ==========================================
    // 4. ปุ่ม [ยกเลิก] และ [ยืนยัน] (ใต้กล่องขวาตาม Figma)
    // ==========================================
    let currentCard: LevelUpCardViewData | null = null
    const buttonsY = rightBoxY + p.RIGHT_BOX_HEIGHT / 2 + 55
    const btnSpacing = 20
    const btnWidth = (p.RIGHT_BOX_WIDTH - btnSpacing) / 2

    this.cancelBtn = new TactileButton(
      scene,
      rightX - btnWidth / 2 - btnSpacing / 2,
      buttonsY,
      '✕ ยกเลิก',
      onCancel,
      {
        width: btnWidth,
        height: 52,
        bgColor: 0x22132e,
        borderColor: THEME_COLORS.PANEL_BORDER,
        textColor: THEME_COLORS.TEXT_MUTED,
      }
    )
    this.add(this.cancelBtn)

    this.confirmBtn = new TactileButton(
      scene,
      rightX + btnWidth / 2 + btnSpacing / 2,
      buttonsY,
      '✓ ยืนยัน',
      () => {
        if (currentCard) {
          onConfirm(currentCard)
        }
      },
      {
        width: btnWidth,
        height: 52,
        bgColor: THEME_COLORS.GOLD_DARK,
        borderColor: THEME_COLORS.GOLD_BRIGHT,
        textColor: THEME_COLORS.TEXT_GOLD,
      }
    )
    this.add(this.confirmBtn)

    // บันทึกฟังก์ชันอัปเดตข้อมูลการ์ด
    this.setData('setCurrentCard', (card: LevelUpCardViewData) => {
      currentCard = card
      this.leftTitleText.setText(card.title)
      this.leftSubtitleText.setText(card.subtitle)
      this.leftLevelBadgeText.setText(card.levelText)

      // ตกแต่งคำอธิบายแบบละเอียดให้อ่านเข้าใจง่าย
      const fullDetail = `${card.description}\n\n✦ ผลลัพธ์: เสริมพลังการโจมตีให้มีความรุนแรงและแม่นยำยิ่งขึ้น\n✦ ประเภท: ${card.subtitle}`
      this.rightDescText.setText(fullDetail)

      const iconKey = card.iconKey ?? TEXTURE_KEYS.SKILL_TALISMAN_FIST_ICON
      if (scene.textures.exists(iconKey)) {
        this.leftIconImage.setTexture(iconKey)
        this.leftIconImage.setVisible(true)
      } else {
        this.leftIconImage.setVisible(false)
      }
    })

    this.setDepth(2500)
    this.setVisible(false)
    this.setActive(false)
    scene.add.existing(this)
  }

  public show(card: LevelUpCardViewData): void {
    const setCard = this.getData('setCurrentCard') as (c: LevelUpCardViewData) => void
    setCard(card)

    this.setVisible(true)
    this.setActive(true)
    this.setScale(0.9)
    this.setAlpha(0)

    this.scene.tweens.add({
      targets: this,
      scaleX: 1.0,
      scaleY: 1.0,
      alpha: 1.0,
      duration: 150,
      ease: 'Back.easeOut',
    })
  }

  public hide(): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: 0.92,
      scaleY: 0.92,
      alpha: 0,
      duration: 110,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.setVisible(false)
        this.setActive(false)
      },
    })
  }
}

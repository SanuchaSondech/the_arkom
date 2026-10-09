import Phaser from 'phaser'
import { SceneKey, type LevelUpCardViewData } from '../../../../types'
import { SkillService } from '../../../../back_end/services'
import { UI_PARAMS } from '../../../core/parameters'
import { TactileButton } from '../../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../../ui-kit/theme/typography'
import { LevelUpCard } from './LevelUpCard'
import { CardDetailPopover } from './CardDetailPopover'

/**
 * 🎴 LevelUpModal — หน้าต่างเลเวลอัป สุ่มการ์ดสกิล 5 ใบ พร้อมแอนิเมชันเรียงลำดับเด้งสปริง
 * 
 * คุณสมบัติตามข้อกำหนด Phase 6:
 * - รันซ้อนทับบน RunScene พร้อมหยุดเวลาเกมชั่วคราว
 * - แจกการ์ด 5 ใบด้วย Stagger Dealing Animation (delay index * 85ms)
 * - แตะการ์ดเพื่อเปิด Detail Confirm Popover ดูสเตตัสก่อนยืนยัน
 * - ปุ่มสุ่มใหม่ (Reroll) พร้อมแสดงสิทธิ์ที่เหลือ (ฟรี 2 ครั้ง)
 * - ปุ่มไม่รับสกิล (Skip) พร้อมคำนวณบทลงโทษ EXP หนี้
 * - รองรับการอัปเกรดแบบหลายชั้นต่อเนื่อง (Multi-level Queue)
 */
export class LevelUpModal extends Phaser.Scene {
  private vignetteOverlay!: Phaser.GameObjects.Rectangle
  private titleHeader!: Phaser.GameObjects.Text
  private subtitleHeader!: Phaser.GameObjects.Text
  private cardsContainer!: Phaser.GameObjects.Container
  private activeCards: LevelUpCard[] = []
  private detailPopover!: CardDetailPopover
  private rerollBtn!: TactileButton
  private skipBtn!: TactileButton
  private remainingLevelsQueue: number = 0

  constructor() {
    super({ key: SceneKey.LEVEL_UP })
  }

  create(data?: { pendingLevels?: number }): void {
    const { width, height } = this.scale
    this.remainingLevelsQueue = Math.max(0, (data?.pendingLevels ?? 1) - 1)

    // 1. ม่านดำ Vignette 78% Alpha
    this.vignetteOverlay = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x05020a,
      UI_PARAMS.LEVEL_UP.VIGNETTE_ALPHA
    )
    this.vignetteOverlay.setInteractive() // บล็อกอินพุตไม่ให้ทะลุไปยัง RunScene

    // 2. หัวข้อ "เลเวลอัป! (LEVEL UP!)" พร้อมแสงสีทอง
    this.titleHeader = this.add.text(width / 2, 100, '✦ เลเวลอัป! สำเร็จวิชาอาคม ✦', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '36px',
      color: THEME_COLORS.TEXT_GOLD,
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5)

    this.subtitleHeader = this.add.text(width / 2, 146, 'เลือกอักขระหรือวิชาอาคมเพื่อเสริมพลังให้กล้าหาญ', {
      ...TYPOGRAPHY.BODY,
      fontSize: '16px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)

    // 3. Container บรรจุการ์ดสกิลทั้ง 5 ใบ
    this.cardsContainer = this.add.container(0, 0)

    // 4. หน้าต่างดูรายละเอียดก่อนยืนยัน (Detail Popover)
    this.detailPopover = new CardDetailPopover(
      this,
      (card) => this.handleConfirmCard(card),
      () => this.detailPopover.hide()
    )

    // 5. ปุ่มแอ็กชันมุมล่างขวา (ตาม Figma 152157: สุ่มใหม่ และ ไม่รับ เรียงซ้อนแนวตั้ง)
    const btnWidth = UI_PARAMS.LEVEL_UP.BUTTONS.REROLL_WIDTH
    const btnHeight = UI_PARAMS.LEVEL_UP.BUTTONS.HEIGHT
    const btnX = width - btnWidth / 2 - 80
    const rerollY = height - 130
    const skipY = height - 68

    // ปุ่มสุ่มใหม่ (Reroll Button)
    const rerollsLeft = SkillService.getRerollsLeft()
    this.rerollBtn = new TactileButton(
      this,
      btnX,
      rerollY,
      `🎲 สุ่มใหม่(ฟรี ${rerollsLeft} รอบ)`,
      () => this.handleReroll(),
      {
        width: btnWidth,
        height: btnHeight,
        bgColor: 0x22132e,
        borderColor: rerollsLeft > 0 ? THEME_COLORS.GOLD_BASE : THEME_COLORS.PANEL_BORDER,
        textColor: rerollsLeft > 0 ? THEME_COLORS.TEXT_GOLD : THEME_COLORS.TEXT_MUTED,
      }
    )

    // ปุ่มข้าม (Skip Button)
    const penaltyExp = SkillService.getSkipPenalty()
    this.skipBtn = new TactileButton(
      this,
      btnX,
      skipY,
      `⏭ ไม่รับ(เสีย exp ${penaltyExp}%)`,
      () => this.handleSkip(),
      {
        width: btnWidth,
        height: btnHeight,
        bgColor: 0x1f1015,
        borderColor: THEME_COLORS.BLOOD_DARK,
        textColor: THEME_COLORS.TEXT_PRIMARY,
      }
    )

    // 7. แจกการ์ดชุดแรกด้วยแอนิเมชัน Stagger
    this.dealCards()
  }

  /**
   * สุ่มดึงการ์ด 5 ใบจาก SkillService และสร้างการ์ดพร้อมแอนิเมชันดีดสปริง
   */
  private dealCards(): void {
    // ล้างการ์ดเดิม (ถ้ามี)
    for (let i = 0; i < this.activeCards.length; i++) {
      this.activeCards[i].destroy()
    }
    this.activeCards = []

    const cardsDto = SkillService.drawCards()
    const { width } = this.scale
    const count = cardsDto.length
    const p = UI_PARAMS.LEVEL_UP.CARD

    const totalWidth = (count - 1) * p.SPACING_X
    const startX = (width - totalWidth) / 2
    const targetY = p.Y

    for (let i = 0; i < count; i++) {
      const dto = cardsDto[i]
      let cardViewData: LevelUpCardViewData

      if (dto.kind === 'skill') {
        const skill = dto.skill
        const branchNotice = dto.triggersBranch ? ' (แตกสายอาคม)' : ''
        cardViewData = {
          id: skill.id,
          title: skill.name,
          subtitle: dto.isNew ? 'วิชาใหม่' : 'อัปเกรดวิชา',
          description: skill.description || 'เพิ่มพูนความรุนแรงและอนุภาพแห่งอาคม',
          iconKey: skill.image_path,
          levelText: `Lv.${dto.nextLevel}${branchNotice}`,
          kind: 'skill',
          rawSkillId: skill.id,
        }
      } else {
        const isHeal = dto.kind === 'heal'
        cardViewData = {
          id: `fallback_${dto.kind}`,
          title: isHeal ? 'ฟื้นฟูกายา' : 'เงินอาคมเร่งด่วน',
          subtitle: 'รางวัลสำรอง',
          description: isHeal
            ? `ฟื้นคืนพลังชีวิตทันที +${dto.amount} หน่วย`
            : `ได้รับเงินอาคมระหว่างรอบ +${dto.amount} เหรียญ`,
          levelText: isHeal ? '+HP' : '+GOLD',
          kind: dto.kind,
        }
      }

      const cardX = startX + i * p.SPACING_X
      const card = new LevelUpCard(
        this,
        cardX,
        targetY + 80, // เริ่มต้นต่ำกว่าเล็กน้อยเพื่อให้ลอยขึ้นมา
        cardViewData,
        (selected) => this.detailPopover.show(selected)
      )

      card.setAlpha(0)
      card.setScale(0.8)
      card.setAngle(Phaser.Math.Between(-3, 3)) // เอียงมุมเล็กน้อยสไตล์การ์ดยันต์
      this.cardsContainer.add(card)
      this.activeCards.push(card)

      // Stagger Dealing Animation (หน่วงเวลาแจกทีละใบ)
      this.tweens.add({
        targets: card,
        y: targetY,
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        delay: i * p.STAGGER_DELAY_MS,
        duration: p.TWEEN_SPRING_MS,
        ease: 'Back.easeOut',
      })
    }
  }

  /**
   * ยืนยันการเลือกการ์ดสกิลหรือการ์ดสำรอง
   */
  private handleConfirmCard(card: LevelUpCardViewData): void {
    if (card.kind === 'skill' && card.rawSkillId !== undefined) {
      SkillService.chooseCard(card.rawSkillId)
    } else if (card.kind === 'heal' || card.kind === 'gold') {
      SkillService.chooseFallback(card.kind)
    }

    this.detailPopover.hide()
    this.advanceOrClose()
  }

  /**
   * สุ่มการ์ดใหม่ (Reroll)
   */
  private handleReroll(): void {
    const result = SkillService.rerollCards()
    if (!result) return

    // อัปเดตข้อความปุ่มสุ่มใหม่
    this.rerollBtn.setText(`🎲 สุ่มใหม่ (${result.rerollsLeft})`)

    // เล่นเอฟเฟกต์การ์ดกระจายตัวแล้วแจกใหม่
    this.tweens.add({
      targets: this.activeCards,
      scaleX: 0.7,
      scaleY: 0.7,
      alpha: 0,
      duration: 140,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.dealCards()
      },
    })
  }

  /**
   * ไม่รับการ์ด / ข้าม (Skip)
   */
  private handleSkip(): void {
    SkillService.skipCards()
    this.advanceOrClose()
  }

  /**
   * ตรวจสอบคิวเลเวลอัปที่เหลือ หรือปิด Modal และปลด Pause เกม
   */
  private advanceOrClose(): void {
    if (this.remainingLevelsQueue > 0) {
      this.remainingLevelsQueue--
      this.dealCards()
      return
    }

    // แอนิเมชันปิดม่านและกลับสู่ RunScene
    this.tweens.add({
      targets: [this.vignetteOverlay, this.titleHeader, this.subtitleHeader, this.cardsContainer, this.rerollBtn, this.skipBtn],
      alpha: 0,
      duration: 160,
      onComplete: () => {
        // ปลด Pause บน RunScene
        this.scene.resume(SceneKey.RUN)
        this.scene.stop(SceneKey.LEVEL_UP)
      },
    })
  }
}

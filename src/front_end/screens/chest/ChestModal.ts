import Phaser from 'phaser'
import { SceneKey, type DetailedItemDTO } from '../../../types'
import { GameService, ItemService, WaveService, ChestType } from '../../../back_end/services'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import { TactileButton } from '../../ui-kit/controls/TactileButton'

/**
 * ChestModal - หน้าต่างเปิดหีบสมบัติรับวัตถุมงคล (Boss Chest Reward Modal)
 * 
 * คุณสมบัติ:
 * - รันซ้อนทับบน RunScene พร้อมหยุดเกมชั่วคราว
 * - แสดงหีบสมบัติ 2 เฟรม (Frame 0: หีบปิด -> Frame 1: หีบเปิดเรืองแสง) พร้อมแอนิเมชันเปิดหีบ
 * - แสดงการ์ดวัตถุมงคล 3 ชิ้น (ระดับ S) จาก ItemService.openChest(ChestType.BOSS)
 * - แตะเพื่อดูรายละเอียดผลของวัตถุมงคล พร้อมปุ่มยกเลิกและยืนยัน
 * - เมื่อยืนยัน: บันทึกไอเทม, แจ้ง WaveService.notifyChestResolved(), สั่ง advanceWave() และปลด Pause
 * - ทุกค่าคงที่ดึงจาก UI_PARAMS.CHEST_MODAL ปราศจากตัวเลขลอย (Zero Magic Numbers)
 */
export class ChestModal extends Phaser.Scene {
  private vignetteOverlay!: Phaser.GameObjects.Rectangle
  private titleHeader!: Phaser.GameObjects.Text
  private subtitleHeader!: Phaser.GameObjects.Text
  private chestSprite!: Phaser.GameObjects.Sprite
  private cardsContainer!: Phaser.GameObjects.Container
  private activeItems: DetailedItemDTO[] = []

  // รายละเอียดไอเทมและยืนยัน (Detail View)
  private detailContainer!: Phaser.GameObjects.Container
  private selectedItem: DetailedItemDTO | null = null

  constructor() {
    super({ key: SceneKey.CHEST })
  }

  create(data?: { chestType?: ChestType }): void {
    const { width, height } = this.scale
    const chestType = data?.chestType ?? ChestType.BOSS
    const p = UI_PARAMS.CHEST_MODAL

    // 1. ม่านดำกึ่งโปร่งใส บล็อกอินพุตทะลุฉาก
    this.vignetteOverlay = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      p.VIGNETTE.COLOR,
      p.VIGNETTE.ALPHA
    )
    this.vignetteOverlay.setInteractive()

    // 2. หัวข้อ "หีบสมบัติพญาเปรต"
    this.titleHeader = this.add.text(width / 2, p.HEADER.TITLE_Y, 'หีบสมบัติพญาเปรต', {
      ...TYPOGRAPHY.HEADER,
      fontSize: p.HEADER.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: p.HEADER.TITLE_STROKE_THICKNESS,
    }).setOrigin(0.5)

    this.subtitleHeader = this.add.text(width / 2, p.HEADER.SUBTITLE_Y, 'ปราบมารสำเร็จ! เลือกรับวัตถุมงคลระดับตำนาน 1 ชิ้นเพื่อเสริมบารมี', {
      ...TYPOGRAPHY.BODY,
      fontSize: p.HEADER.SUBTITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)

    // 3. หีบสมบัติ Mockup 2 เฟรม (Frame 0 -> Frame 1)
    const chestY = p.CHEST_SPRITE.Y
    this.chestSprite = this.add.sprite(width / 2, chestY, TEXTURE_KEYS.PROP_CHEST, 0)
    this.chestSprite.setScale(p.CHEST_SPRITE.SCALE)
    this.chestSprite.setOrigin(0.5, 0.5)

    // แอนิเมชันเปิดหีบ: หีบสั่นไหวเล็กน้อยแล้วเปิดออกพร้อมแสงเรืองรอง
    this.playChestOpenAnimation()

    // 4. Container สำหรับการ์ดวัตถุมงคลทั้ง 3 ชิ้น
    this.cardsContainer = this.add.container(0, 0)

    // 5. Container สำหรับหน้าต่างดูรายละเอียดไอเทมก่อนยืนยัน
    this.createDetailView(width, height)

    // 6. ดึงข้อมูลวัตถุมงคล 3 ชิ้นจาก Back-End ItemService
    this.activeItems = ItemService.openChest(chestType)
    this.renderItemCards(width, height)
  }

  /**
   * เล่นแอนิเมชันการเปิดหีบสมบัติ (Frame 0 -> Frame 1)
   */
  private playChestOpenAnimation(): void {
    const s = UI_PARAMS.CHEST_MODAL.CHEST_SPRITE

    // จังหวะหีบกระเด้งสปริง
    this.tweens.add({
      targets: this.chestSprite,
      scaleX: s.BOUNCE_SCALE_X,
      scaleY: s.BOUNCE_SCALE_Y,
      duration: s.BOUNCE_DURATION_MS,
      yoyo: true,
      ease: 'Quad.easeInOut',
      onComplete: () => {
        // สลับเป็น Frame 1 (หีบเปิดมีแสงเรืองรอง)
        this.chestSprite.setFrame(1)

        // เอฟเฟกต์แสงวาบสีทองระเบิดออก
        const flash = this.add.circle(this.chestSprite.x, this.chestSprite.y, s.FLASH_INITIAL_RADIUS, s.FLASH_COLOR, s.FLASH_ALPHA)
        flash.setDepth(s.FLASH_DEPTH)
        this.tweens.add({
          targets: flash,
          radius: s.FLASH_RADIUS,
          alpha: 0,
          duration: s.FLASH_DURATION_MS,
          ease: 'Power2',
          onComplete: () => flash.destroy(),
        })

        // หีบลอยเบาๆ อย่างสง่างาม
        this.tweens.add({
          targets: this.chestSprite,
          y: this.chestSprite.y - s.FLOAT_DISTANCE_Y,
          duration: s.FLOAT_DURATION_MS,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      },
    })
  }

  /**
   * วาดการ์ดวัตถุมงคล 3 ชิ้นในแนวนอน
   */
  private renderItemCards(screenWidth: number, screenHeight: number): void {
    this.cardsContainer.removeAll(true)

    const items = this.activeItems
    const cardCount = items.length
    if (cardCount === 0) return

    const c = UI_PARAMS.CHEST_MODAL.CARDS
    const cardWidth = c.WIDTH
    const cardHeight = c.HEIGHT
    const spacing = c.SPACING_X
    const totalWidth = cardCount * cardWidth + (cardCount - 1) * spacing
    const startX = screenWidth / 2 - totalWidth / 2 + cardWidth / 2
    const cardY = screenHeight / 2 + c.Y_OFFSET_FROM_CENTER

    for (let i = 0; i < cardCount; i++) {
      const item = items[i]
      const cardX = startX + i * (cardWidth + spacing)

      const card = this.createRelicCard(cardX, cardY, cardWidth, cardHeight, item)
      this.cardsContainer.add(card)

      // Stagger Entrance Animation เด้งขึ้นมาทีละใบ
      card.setAlpha(0)
      card.setY(cardY + c.ENTRANCE_OFFSET_Y)
      this.tweens.add({
        targets: card,
        alpha: 1,
        y: cardY,
        duration: c.ENTRANCE_DURATION_MS,
        delay: c.STAGGER_BASE_DELAY_MS + i * c.STAGGER_STEP_DELAY_MS,
        ease: 'Back.easeOut',
      })
    }
  }

  /**
   * สร้าง Container การ์ดวัตถุมงคล 1 ใบ
   */
  private createRelicCard(
    x: number,
    y: number,
    width: number,
    height: number,
    item: DetailedItemDTO
  ): Phaser.GameObjects.Container {
    const card = this.add.container(x, y)
    const c = UI_PARAMS.CHEST_MODAL.CARDS

    // กรอบพื้นหลังการ์ดสีม่วงเข้มลายกำมะหยี่
    const bg = this.add.rectangle(0, 0, width, height, c.BG_COLOR, c.BG_ALPHA)
    bg.setStrokeStyle(c.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    card.add(bg)

    // กรอบด้านใน
    const innerBorder = this.add.rectangle(0, 0, width - c.INNER_PADDING, height - c.INNER_PADDING)
    innerBorder.setStrokeStyle(c.INNER_BORDER_WIDTH, THEME_COLORS.GOLD_DARK, c.INNER_BORDER_ALPHA)
    card.add(innerBorder)

    // ป้ายระดับความหายาก Rarity S
    const rarityName = item.rarity?.name ?? 'S'
    const rb = c.RARITY_BADGE
    const rarityBadge = this.add.rectangle(-width / 2 + rb.OFFSET_X_FROM_LEFT, -height / 2 + rb.OFFSET_Y_FROM_TOP, rb.WIDTH, rb.HEIGHT, THEME_COLORS.GOLD_DARK)
    rarityBadge.setStrokeStyle(rb.BORDER_WIDTH, THEME_COLORS.GOLD_BRIGHT)
    card.add(rarityBadge)

    const rarityText = this.add.text(-width / 2 + rb.OFFSET_X_FROM_LEFT, -height / 2 + rb.OFFSET_Y_FROM_TOP, rarityName, {
      ...TYPOGRAPHY.BODY,
      fontSize: rb.FONT_SIZE,
      fontStyle: 'bold',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    card.add(rarityText)

    // ป้ายหมวดหมู่
    const categoryName = item.categories && item.categories.length > 0 ? item.categories[0].name : 'amulet'
    const categoryLabel = this.formatCategoryName(categoryName)
    const cat = c.CATEGORY
    const categoryText = this.add.text(width / 2 - cat.OFFSET_X_FROM_RIGHT, -height / 2 + cat.OFFSET_Y_FROM_TOP, categoryLabel, {
      ...TYPOGRAPHY.BODY,
      fontSize: cat.FONT_SIZE,
      color: THEME_COLORS.TEXT_MUTED,
    }).setOrigin(1, 0.5)
    card.add(categoryText)

    // กรอบรูปวัตถุมงคลตรงกลาง
    const iconFrame = this.add.rectangle(0, c.ICON_FRAME_Y, c.ICON_FRAME_SIZE, c.ICON_FRAME_SIZE, c.ICON_FRAME_COLOR)
    iconFrame.setStrokeStyle(c.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    card.add(iconFrame)

    // สัญลักษณ์มงคลจำลองกลางกรอบ
    const relicSymbol = this.add.text(0, c.ICON_FRAME_Y, 'ยันต์', {
      ...TYPOGRAPHY.HEADER,
      fontSize: c.ICON_SYMBOL_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: c.ICON_SYMBOL_STROKE_THICKNESS,
    }).setOrigin(0.5)
    card.add(relicSymbol)

    // ชื่อวัตถุมงคล
    const nameText = this.add.text(0, c.TITLE_Y, item.name, {
      ...TYPOGRAPHY.HEADER,
      fontSize: c.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: c.TITLE_STROKE_THICKNESS,
      align: 'center',
      wordWrap: { width: width - c.TITLE_WRAP_PADDING },
    }).setOrigin(0.5)
    card.add(nameText)

    // สรุปสเตตัสสั้น
    const effectsSummary = this.buildShortEffectsSummary(item)
    const effectsText = this.add.text(0, c.EFFECTS_Y, effectsSummary, {
      ...TYPOGRAPHY.BODY,
      fontSize: c.EFFECTS_FONT_SIZE,
      color: THEME_COLORS.TEXT_PRIMARY,
      align: 'center',
      lineSpacing: c.EFFECTS_LINE_SPACING,
    }).setOrigin(0.5)
    card.add(effectsText)

    // แถบคำแนะนำ "คลิกเพื่อดูและยืนยัน"
    const hintText = this.add.text(0, height / 2 - c.HINT_BOTTOM_MARGIN, '[ คลิกเพื่อดูรายละเอียด ]', {
      ...TYPOGRAPHY.BODY,
      fontSize: c.HINT_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    card.add(hintText)

    // ระบบ Hover & Click แบบ Tactile Juice
    bg.setInteractive({ useHandCursor: true })
    bg.on('pointerover', () => {
      bg.setStrokeStyle(c.HOVER_BORDER_WIDTH, THEME_COLORS.GOLD_BRIGHT)
      card.setScale(c.HOVER_SCALE)
    })
    bg.on('pointerout', () => {
      bg.setStrokeStyle(c.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
      card.setScale(1.0)
    })
    bg.on('pointerdown', () => {
      this.openItemDetail(item)
    })

    return card
  }

  /**
   * สร้างหน้าต่างโฟกัสดูรายละเอียดวัตถุมงคล (Detail Confirm Popover)
   */
  private createDetailView(screenWidth: number, screenHeight: number): void {
    const d = UI_PARAMS.CHEST_MODAL.DETAIL_MODAL
    this.detailContainer = this.add.container(screenWidth / 2, screenHeight / 2)
    this.detailContainer.setDepth(UI_PARAMS.CHEST_MODAL.DEPTH)

    const modalWidth = d.WIDTH
    const modalHeight = d.HEIGHT

    // ฉากหลังทึบ
    const modalBackdrop = this.add.rectangle(0, 0, screenWidth, screenHeight, d.BACKDROP_COLOR, d.BACKDROP_ALPHA)
    modalBackdrop.setInteractive()
    this.detailContainer.add(modalBackdrop)

    // กรอบหน้าต่างหลัก
    const boxBg = this.add.rectangle(0, 0, modalWidth, modalHeight, d.BG_COLOR, d.BG_ALPHA)
    boxBg.setStrokeStyle(d.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.detailContainer.add(boxBg)

    const innerBorder = this.add.rectangle(0, 0, modalWidth - d.INNER_PADDING, modalHeight - d.INNER_PADDING)
    innerBorder.setStrokeStyle(d.INNER_BORDER_WIDTH, THEME_COLORS.GOLD_DARK, d.INNER_BORDER_ALPHA)
    this.detailContainer.add(innerBorder)

    // ฝั่งซ้าย: การ์ดพรีวิวขนาดใหญ่
    const lf = d.LEFT_FRAME
    const leftX = lf.X
    const leftFrame = this.add.rectangle(leftX, lf.Y, lf.WIDTH, lf.HEIGHT, lf.BG_COLOR)
    leftFrame.setStrokeStyle(lf.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.detailContainer.add(leftFrame)

    const leftRune = this.add.text(leftX, lf.TITLE_Y, 'พระเครื่อง\nอาคม', {
      ...TYPOGRAPHY.HEADER,
      fontSize: lf.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: lf.TITLE_STROKE_THICKNESS,
      align: 'center',
    }).setOrigin(0.5)
    this.detailContainer.add(leftRune)

    const leftBadge = this.add.text(leftX, lf.BADGE_Y, 'ระดับตำนาน (S)', {
      ...TYPOGRAPHY.BODY,
      fontSize: lf.BADGE_FONT_SIZE,
      fontStyle: 'bold',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    this.detailContainer.add(leftBadge)

    // ฝั่งขวา: รายละเอียดและสเตตัส
    const rb = d.RIGHT_BOX
    const rightX = rb.X
    const rightWidth = rb.WIDTH

    const detailTitle = this.add.text(rightX, rb.TITLE_Y, '', {
      ...TYPOGRAPHY.HEADER,
      fontSize: rb.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: rb.TITLE_STROKE_THICKNESS,
      wordWrap: { width: rightWidth },
    })
    detailTitle.setName('detailTitle')
    this.detailContainer.add(detailTitle)

    const detailDesc = this.add.text(rightX, rb.DESC_Y, '', {
      ...TYPOGRAPHY.BODY,
      fontSize: rb.DESC_FONT_SIZE,
      color: THEME_COLORS.TEXT_PRIMARY,
      lineSpacing: rb.DESC_LINE_SPACING,
      wordWrap: { width: rightWidth },
    })
    detailDesc.setName('detailDesc')
    this.detailContainer.add(detailDesc)

    // หัวข้อสเตตัสที่ได้รับ
    const statHeader = this.add.text(rightX, rb.HEADER_Y, 'คุณสมบัติและสเตตัส:', {
      ...TYPOGRAPHY.HEADER,
      fontSize: rb.HEADER_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
    })
    this.detailContainer.add(statHeader)

    const detailStats = this.add.text(rightX, rb.STATS_Y, '', {
      ...TYPOGRAPHY.BODY,
      fontSize: rb.STATS_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      lineSpacing: rb.STATS_LINE_SPACING,
      wordWrap: { width: rightWidth },
    })
    detailStats.setName('detailStats')
    this.detailContainer.add(detailStats)

    // ปุ่มล่าง: ยกเลิก และ ยืนยันรับวัตถุมงคล
    const btnY = modalHeight / 2 - d.BUTTONS.BOTTOM_MARGIN
    const btns = d.BUTTONS

    const cancelBtn = new TactileButton(
      this,
      btns.CANCEL_X,
      btnY,
      'ยกเลิก',
      () => this.closeItemDetail(),
      {
        width: btns.CANCEL_WIDTH,
        height: btns.CANCEL_HEIGHT,
        bgColor: btns.CANCEL_BG_COLOR,
        borderColor: THEME_COLORS.PANEL_BORDER,
        textColor: THEME_COLORS.TEXT_MUTED,
        fontSize: btns.CANCEL_FONT_SIZE,
      }
    )
    this.detailContainer.add(cancelBtn)

    const confirmBtn = new TactileButton(
      this,
      btns.CONFIRM_X,
      btnY,
      'ยืนยันรับวัตถุมงคล',
      () => this.handleConfirmSelection(),
      {
        width: btns.CONFIRM_WIDTH,
        height: btns.CONFIRM_HEIGHT,
        bgColor: THEME_COLORS.GOLD_DARK,
        borderColor: THEME_COLORS.GOLD_BRIGHT,
        textColor: THEME_COLORS.TEXT_GOLD,
        fontSize: btns.CONFIRM_FONT_SIZE,
      }
    )
    this.detailContainer.add(confirmBtn)

    this.detailContainer.setVisible(false)
  }

  /**
   * เปิดหน้าต่างโฟกัสดูรายละเอียดวัตถุมงคลที่เลือก
   */
  private openItemDetail(item: DetailedItemDTO): void {
    const d = UI_PARAMS.CHEST_MODAL.DETAIL_MODAL
    this.selectedItem = item

    const titleText = this.detailContainer.getByName('detailTitle') as Phaser.GameObjects.Text
    const descText = this.detailContainer.getByName('detailDesc') as Phaser.GameObjects.Text
    const statsText = this.detailContainer.getByName('detailStats') as Phaser.GameObjects.Text

    if (titleText) titleText.setText(item.name)
    if (descText) descText.setText(item.description)
    if (statsText) statsText.setText(this.buildDetailedEffectsText(item))

    this.detailContainer.setVisible(true)
    this.detailContainer.setAlpha(0)
    this.detailContainer.setScale(d.INITIAL_SCALE)

    this.tweens.add({
      targets: this.detailContainer,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: d.TWEEN_ENTER_MS,
      ease: 'Back.easeOut',
    })
  }

  /**
   * ปิดหน้าต่างดูรายละเอียด กลับมาเลือกการ์ดใหม่
   */
  private closeItemDetail(): void {
    const d = UI_PARAMS.CHEST_MODAL.DETAIL_MODAL
    this.tweens.add({
      targets: this.detailContainer,
      alpha: 0,
      scaleX: d.INITIAL_SCALE,
      scaleY: d.INITIAL_SCALE,
      duration: d.TWEEN_EXIT_MS,
      ease: 'Power1',
      onComplete: () => {
        this.detailContainer.setVisible(false)
        this.selectedItem = null
      },
    })
  }

  /**
   * ยืนยันการเลือกวัตถุมงคล บันทึกเข้า Session และเลื่อนสู่ Wave ถัดไป
   */
  private handleConfirmSelection(): void {
    if (!this.selectedItem) return

    const itemId = this.selectedItem.id
    const itemName = this.selectedItem.name

    // 1. รับไอเทมเข้ากระเป๋าและคำนวณสเตตัสใหม่ใน Back-End
    ItemService.takeItem(itemId)

    // 2. แจ้ง WaveService ว่าการรับหีบสมบัติเสร็จสิ้น
    WaveService.notifyChestResolved()

    // 3. ตรวจสอบว่าชนะเกม (Final Wave ปราบเสร็จแล้ว) หรือไม่
    if (GameService.isFinalWave()) {
      console.log(`[ChestModal] ผู้เล่นปราบมารใน Final Wave สำเร็จ ได้รับชัยชนะ!`)
      this.scene.stop(SceneKey.CHEST)
      this.scene.stop(SceneKey.HUD)
      this.scene.stop(SceneKey.RUN)
      this.scene.start(SceneKey.RESULT, { isWin: true })
      return
    }

    // 4. เลื่อนสู่ Wave ถัดไป
    const nextWave = WaveService.advanceWave()

    console.log(
      `[ChestModal] ผู้เล่นเลือกวัตถุมงคล: ${itemName} (ID: ${itemId}) | เลื่อนสู่ Wave: ${nextWave}`
    )

    // 5. ปิดหน้าต่าง ChestModal และปลด Pause RunScene
    const runScene = this.scene.get(SceneKey.RUN) as import('../run/RunScene').RunScene | undefined
    if (runScene) {
      runScene.scene.resume()
    }

    this.scene.stop(SceneKey.CHEST)
  }

  /**
   * จัดรูปแบบสรุปสเตตัสสั้นสำหรับการ์ด
   */
  private buildShortEffectsSummary(item: DetailedItemDTO): string {
    if (!item.effects || item.effects.length === 0) {
      return 'เพิ่มบารมีอาคม'
    }

    return item.effects
      .map((ef) => {
        const sign = ef.value >= 0 ? '+' : ''
        const unit = ef.is_percent ? '%' : ''
        const statLabel = this.formatStatName(ef.statName)
        return `${statLabel} ${sign}${ef.value}${unit}`
      })
      .slice(0, 2)
      .join('\n')
  }

  /**
   * จัดรูปแบบสเตตัสละเอียดสำหรับหน้าต่างยืนยัน
   */
  private buildDetailedEffectsText(item: DetailedItemDTO): string {
    if (!item.effects || item.effects.length === 0) {
      return '- เพิ่มบารมีและสิริมงคลแก่ผู้ครอบครอง'
    }

    return item.effects
      .map((ef) => {
        const sign = ef.value >= 0 ? '+' : ''
        const unit = ef.is_percent ? '%' : ' หน่วย'
        const statLabel = this.formatStatName(ef.statName)
        return `• ${statLabel}: ${sign}${ef.value}${unit}`
      })
      .join('\n')
  }

  private formatCategoryName(name: string): string {
    switch (name.toLowerCase()) {
      case 'amulet':
        return 'เครื่องราง'
      case 'weapon':
        return 'อาวุธศักดิ์สิทธิ์'
      case 'utility':
        return 'อุปกรณ์พิธีกรรม'
      case 'potion':
        return 'น้ำมันอาคม'
      default:
        return 'ของขลัง'
    }
  }

  private formatStatName(statName: string): string {
    switch (statName.toLowerCase()) {
      case 'physical_attack':
        return 'พลังโจมตีกายภาพ'
      case 'arkom_attack':
        return 'พลังโจมตีอาคม'
      case 'hp':
        return 'พลังชีวิตสูงสุด'
      case 'defense':
        return 'เกราะป้องกัน'
      case 'recovery':
        return 'ฟื้นฟูพลังชีวิต'
      case 'speed':
        return 'ความเร็วเคลื่อนที่'
      case 'critical_chance':
        return 'โอกาสคริติคอล'
      case 'critical_damage':
        return 'ความเสียหายคริติคอล'
      case 'luck':
        return 'โชคลาภ'
      case 'pickup_radius':
        return 'รัศมีดูดวิญญาณ'
      case 'cooldown':
        return 'ลดคูลดาวน์สกิล'
      case 'merit':
        return 'ค่าบุญบารมี'
      case 'demerit':
        return 'ค่าบาปอาคม'
      default:
        return statName
    }
  }
}

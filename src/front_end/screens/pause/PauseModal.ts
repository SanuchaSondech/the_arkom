import Phaser from 'phaser'
import { SceneKey, type CharacterStats } from '../../../types'
import { GameService, SaveService } from '../../../back_end/services'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import { TactileButton } from '../../ui-kit/controls/TactileButton'

/**
 * PauseModal — หน้าต่างพักเกม 3 คอลัมน์ (In-Game Pause Modal)
 * 
 * คุณสมบัติ:
 * - เมื่อเปิด: บันทึก Checkpoint ฉุกเฉินลง LocalStorage ผ่าน SaveService.createSnapshot()
 * - ดึงข้อมูลสเตตัส สกิล และวัตถุมงคลจาก GameService.getPauseInfo()
 * - คอลัมน์ที่ 1: สเตตัสละเอียดของผู้เล่น (HP, ATK, DEF, Speed, Crit, % เกราะลดดาเมจ)
 * - คอลัมน์ที่ 2: รายการสกิลทั้งหมดที่ถือ พร้อมเลเวล
 * - คอลัมน์ที่ 3: รายการวัตถุมงคลทั้งหมดที่ครอบครอง
 * - ปุ่มควบคุม: "เล่นต่อ", "ตั้งค่า", "ยอมแพ้"
 * - ปราศจาก Magic Numbers โดยใช้ UI_PARAMS.PAUSE_MODAL
 */
export class PauseModal extends Phaser.Scene {
  private vignetteOverlay!: Phaser.GameObjects.Rectangle
  private modalContainer!: Phaser.GameObjects.Container

  constructor() {
    super({ key: SceneKey.PAUSE })
  }

  create(): void {
    const { width, height } = this.scale
    const p = UI_PARAMS.PAUSE_MODAL

    // 1. บันทึก Checkpoint ฉุกเฉินลง LocalStorage
    SaveService.saveCheckpoint()

    // 2. ดึงข้อมูลสถานะเกมเพลย์จาก Back-End
    const pauseInfo = GameService.getPauseInfo()

    // 3. ม่านดำตัดแสงหลังโมดอล บล็อกอินพุตทะลุฉาก
    this.vignetteOverlay = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      p.VIGNETTE.COLOR,
      p.VIGNETTE.ALPHA
    )
    this.vignetteOverlay.setInteractive()

    // 4. หน้าต่างหลักตรงกลางจอ
    this.modalContainer = this.add.container(width / 2, height / 2)
    this.modalContainer.setDepth(p.DEPTH)

    const box = p.MAIN_BOX
    const mainBoxBg = this.add.rectangle(0, 0, box.WIDTH, box.HEIGHT, box.BG_COLOR, box.BG_ALPHA)
    mainBoxBg.setStrokeStyle(box.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.modalContainer.add(mainBoxBg)

    const innerBorder = this.add.rectangle(0, 0, box.WIDTH - box.INNER_PADDING, box.HEIGHT - box.INNER_PADDING)
    innerBorder.setStrokeStyle(box.INNER_BORDER_WIDTH, THEME_COLORS.GOLD_DARK, box.INNER_BORDER_ALPHA)
    this.modalContainer.add(innerBorder)

    // 5. หัวข้อหน้าต่างพักเกม
    const h = p.HEADER
    const titleText = this.add.text(0, h.TITLE_Y, 'พักการต่อสู้', {
      ...TYPOGRAPHY.HEADER,
      fontSize: h.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: h.TITLE_STROKE_THICKNESS,
    }).setOrigin(0.5)
    this.modalContainer.add(titleText)

    const subtitleText = this.add.text(
      0,
      h.SUBTITLE_Y,
      `WAVE ${pauseInfo.wave} | เลเวล ${pauseInfo.level} | เงินในรอบ: ${pauseInfo.runGold} (บันทึกข้อมูลแล้ว)`,
      {
        ...TYPOGRAPHY.BODY,
        fontSize: h.SUBTITLE_FONT_SIZE,
        color: THEME_COLORS.TEXT_MUTED,
      }
    ).setOrigin(0.5)
    this.modalContainer.add(subtitleText)

    // 6. สร้าง 3 คอลัมน์
    const colCfg = p.COLUMNS
    const totalColsWidth = colCfg.WIDTH * 3 + colCfg.SPACING_X * 2
    const startX = -totalColsWidth / 2 + colCfg.WIDTH / 2

    // คอลัมน์ที่ 1: สเตตัสละเอียดของผู้เล่น
    const col1X = startX
    const col1 = this.createStatsColumn(col1X, colCfg.Y, colCfg.WIDTH, colCfg.HEIGHT, pauseInfo.stats, pauseInfo.defenseReductionPct)
    this.modalContainer.add(col1)

    // คอลัมน์ที่ 2: รายการสกิลที่ถือครอง
    const col2X = startX + (colCfg.WIDTH + colCfg.SPACING_X)
    const col2 = this.createSkillsColumn(col2X, colCfg.Y, colCfg.WIDTH, colCfg.HEIGHT, pauseInfo.skills)
    this.modalContainer.add(col2)

    // คอลัมน์ที่ 3: รายการวัตถุมงคล
    const col3X = startX + (colCfg.WIDTH + colCfg.SPACING_X) * 2
    const col3 = this.createItemsColumn(col3X, colCfg.Y, colCfg.WIDTH, colCfg.HEIGHT, pauseInfo.items)
    this.modalContainer.add(col3)

    // 7. แผงปุ่มควบคุมด้านล่าง
    this.createControlButtons(p.BUTTONS)
  }

  /**
   * คอลัมน์ 1: สเตตัสละเอียด
   */
  private createStatsColumn(
    x: number,
    y: number,
    width: number,
    height: number,
    stats: CharacterStats | null,
    defReduction: number
  ): Phaser.GameObjects.Container {
    const col = this.add.container(x, y)
    const cfg = UI_PARAMS.PAUSE_MODAL.COLUMNS

    const bg = this.add.rectangle(0, 0, width, height, cfg.BG_COLOR, cfg.BG_ALPHA)
    bg.setStrokeStyle(cfg.BORDER_WIDTH, THEME_COLORS.PANEL_BORDER)
    col.add(bg)

    // หัวคอลัมน์
    const headerBg = this.add.rectangle(0, -height / 2 + cfg.HEADER_HEIGHT / 2, width, cfg.HEADER_HEIGHT, THEME_COLORS.PANEL_BG_LIGHT)
    headerBg.setStrokeStyle(1, THEME_COLORS.GOLD_DARK)
    col.add(headerBg)

    const headerText = this.add.text(0, -height / 2 + cfg.HEADER_HEIGHT / 2, 'สเตตัสตัวละคร', {
      ...TYPOGRAPHY.HEADER,
      fontSize: cfg.HEADER_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    col.add(headerText)

    if (!stats) return col

    const statRows = [
      { label: 'พลังชีวิตสูงสุด', value: `${Math.round(stats.maxHp)}` },
      { label: 'พลังโจมตีกายภาพ', value: `${Math.round(stats.physical_attack)}` },
      { label: 'พลังโจมตีอาคม', value: `${Math.round(stats.arkom_attack)}` },
      { label: 'เกราะป้องกัน', value: `${Math.round(stats.defense)} (${defReduction >= 0 ? '-' : '+'}${Math.abs(defReduction)}% ดาเมจ)` },
      { label: 'ความเร็วเคลื่อนที่', value: `${Math.round(stats.speed)}` },
      { label: 'โอกาสคริติคอล', value: `${stats.critical_chance}%` },
      { label: 'ความเสียหายคริติคอล', value: `${stats.critical_damage}%` },
      { label: 'ฟื้นฟูเลือด', value: `${stats.recovery} / วิ` },
      { label: 'โชคลาภ', value: `${stats.luck}` },
      { label: 'บุญบารมี / บาป', value: `${stats.merit} / ${stats.demerit}` },
    ]

    const listStartY = -height / 2 + cfg.HEADER_HEIGHT + cfg.LIST_PADDING_Y + 14
    for (let i = 0; i < statRows.length; i++) {
      const rowY = listStartY + i * cfg.ROW_HEIGHT
      const row = statRows[i]

      const labelText = this.add.text(-width / 2 + cfg.INNER_PADDING, rowY, row.label, {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.ROW_FONT_SIZE,
        color: THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0, 0.5)
      col.add(labelText)

      const valueText = this.add.text(width / 2 - cfg.INNER_PADDING, rowY, row.value, {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.ROW_FONT_SIZE,
        fontStyle: 'bold',
        color: THEME_COLORS.TEXT_PRIMARY,
      }).setOrigin(1, 0.5)
      col.add(valueText)
    }

    return col
  }

  /**
   * คอลัมน์ 2: รายการสกิลที่ถือครอง
   */
  private createSkillsColumn(
    x: number,
    y: number,
    width: number,
    height: number,
    skills: import('../../../back_end/services').PauseSkillEntry[]
  ): Phaser.GameObjects.Container {
    const col = this.add.container(x, y)
    const cfg = UI_PARAMS.PAUSE_MODAL.COLUMNS

    const bg = this.add.rectangle(0, 0, width, height, cfg.BG_COLOR, cfg.BG_ALPHA)
    bg.setStrokeStyle(cfg.BORDER_WIDTH, THEME_COLORS.PANEL_BORDER)
    col.add(bg)

    // หัวคอลัมน์
    const headerBg = this.add.rectangle(0, -height / 2 + cfg.HEADER_HEIGHT / 2, width, cfg.HEADER_HEIGHT, THEME_COLORS.PANEL_BG_LIGHT)
    headerBg.setStrokeStyle(1, THEME_COLORS.GOLD_DARK)
    col.add(headerBg)

    const headerText = this.add.text(0, -height / 2 + cfg.HEADER_HEIGHT / 2, `วิชาอาคม (${skills.length})`, {
      ...TYPOGRAPHY.HEADER,
      fontSize: cfg.HEADER_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    col.add(headerText)

    const listStartY = -height / 2 + cfg.HEADER_HEIGHT + 18
    const itemHeight = 52

    if (skills.length === 0) {
      const emptyText = this.add.text(0, 0, 'ยังไม่มีวิชาอาคม', {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.ROW_FONT_SIZE,
        color: THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0.5)
      col.add(emptyText)
      return col
    }

    for (let i = 0; i < Math.min(skills.length, 6); i++) {
      const s = skills[i]
      const rowY = listStartY + i * itemHeight
      const skillName = s.skill?.name ?? `วิชาที่ #${s.skillId}`

      // กรอบสกิล
      const itemBg = this.add.rectangle(0, rowY, width - cfg.INNER_PADDING * 2, 44, THEME_COLORS.PANEL_BG, 0.7)
      itemBg.setStrokeStyle(1, THEME_COLORS.GOLD_DARK, 0.5)
      col.add(itemBg)

      const nameText = this.add.text(-width / 2 + cfg.INNER_PADDING + 8, rowY - 8, skillName, {
        ...TYPOGRAPHY.HEADER,
        fontSize: cfg.ROW_FONT_SIZE,
        color: THEME_COLORS.TEXT_GOLD,
      }).setOrigin(0, 0.5)
      col.add(nameText)

      const lvText = this.add.text(width / 2 - cfg.INNER_PADDING - 8, rowY - 8, `Lv. ${s.level}`, {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.ROW_FONT_SIZE,
        fontStyle: 'bold',
        color: THEME_COLORS.TEXT_PRIMARY,
      }).setOrigin(1, 0.5)
      col.add(lvText)

      const typeDesc = s.skill?.types?.map((t) => t.name).join(' / ') ?? 'อาคม'
      const descText = this.add.text(-width / 2 + cfg.INNER_PADDING + 8, rowY + 11, typeDesc, {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.SUBTEXT_FONT_SIZE,
        color: THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0, 0.5)
      col.add(descText)
    }

    return col
  }

  /**
   * คอลัมน์ 3: วัตถุมงคล
   */
  private createItemsColumn(
    x: number,
    y: number,
    width: number,
    height: number,
    items: import('../../../types').DetailedItemDTO[]
  ): Phaser.GameObjects.Container {
    const col = this.add.container(x, y)
    const cfg = UI_PARAMS.PAUSE_MODAL.COLUMNS

    const bg = this.add.rectangle(0, 0, width, height, cfg.BG_COLOR, cfg.BG_ALPHA)
    bg.setStrokeStyle(cfg.BORDER_WIDTH, THEME_COLORS.PANEL_BORDER)
    col.add(bg)

    // หัวคอลัมน์
    const headerBg = this.add.rectangle(0, -height / 2 + cfg.HEADER_HEIGHT / 2, width, cfg.HEADER_HEIGHT, THEME_COLORS.PANEL_BG_LIGHT)
    headerBg.setStrokeStyle(1, THEME_COLORS.GOLD_DARK)
    col.add(headerBg)

    const headerText = this.add.text(0, -height / 2 + cfg.HEADER_HEIGHT / 2, `วัตถุมงคล (${items.length})`, {
      ...TYPOGRAPHY.HEADER,
      fontSize: cfg.HEADER_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    col.add(headerText)

    if (items.length === 0) {
      const emptyText = this.add.text(0, 0, 'ยังไม่มีวัตถุมงคล', {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.ROW_FONT_SIZE,
        color: THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0.5)
      col.add(emptyText)
      return col
    }

    const listStartY = -height / 2 + cfg.HEADER_HEIGHT + 18
    const itemHeight = 52

    for (let i = 0; i < Math.min(items.length, 6); i++) {
      const it = items[i]
      const rowY = listStartY + i * itemHeight
      const rarity = it.rarity?.name ?? 'ทั่วไป'

      const itemBg = this.add.rectangle(0, rowY, width - cfg.INNER_PADDING * 2, 44, THEME_COLORS.PANEL_BG, 0.7)
      itemBg.setStrokeStyle(1, THEME_COLORS.GOLD_DARK, 0.5)
      col.add(itemBg)

      const nameText = this.add.text(-width / 2 + cfg.INNER_PADDING + 8, rowY - 8, it.name, {
        ...TYPOGRAPHY.HEADER,
        fontSize: cfg.ROW_FONT_SIZE,
        color: THEME_COLORS.TEXT_GOLD,
      }).setOrigin(0, 0.5)
      col.add(nameText)

      const rarityText = this.add.text(width / 2 - cfg.INNER_PADDING - 8, rowY - 8, `[${rarity}]`, {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.SUBTEXT_FONT_SIZE,
        color: THEME_COLORS.TEXT_PRIMARY,
      }).setOrigin(1, 0.5)
      col.add(rarityText)

      const effectDesc = it.effects?.map((ef) => `${ef.statName} ${ef.value >= 0 ? '+' : ''}${ef.value}`).slice(0, 2).join(', ') ?? 'เพิ่มพลัง'
      const descText = this.add.text(-width / 2 + cfg.INNER_PADDING + 8, rowY + 11, effectDesc, {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.SUBTEXT_FONT_SIZE,
        color: THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0, 0.5)
      col.add(descText)
    }

    return col
  }

  /**
   * ปุ่มควบคุมด้านล่าง (เล่นต่อ, ตั้งค่า, ยอมแพ้)
   */
  private createControlButtons(btnCfg: typeof UI_PARAMS.PAUSE_MODAL.BUTTONS): void {
    const y = btnCfg.Y

    // 1. ปุ่มเล่นต่อ (Resume)
    const resumeBtn = new TactileButton(
      this,
      -btnCfg.SPACING_X - btnCfg.SETTINGS_WIDTH / 2 - btnCfg.RESUME_WIDTH / 2,
      y,
      'เล่นต่อ',
      () => this.handleResume(),
      {
        width: btnCfg.RESUME_WIDTH,
        height: btnCfg.RESUME_HEIGHT,
        bgColor: THEME_COLORS.GOLD_DARK,
        borderColor: THEME_COLORS.GOLD_BRIGHT,
        textColor: THEME_COLORS.TEXT_GOLD,
        fontSize: btnCfg.FONT_SIZE,
      }
    )
    this.modalContainer.add(resumeBtn)

    // 2. ปุ่มการตั้งค่าเสียงและระบบ (Settings)
    const settingsBtn = new TactileButton(
      this,
      0,
      y,
      'การตั้งค่า',
      () => this.handleOpenSettings(),
      {
        width: btnCfg.SETTINGS_WIDTH,
        height: btnCfg.SETTINGS_HEIGHT,
        bgColor: THEME_COLORS.PANEL_BG_LIGHT,
        borderColor: THEME_COLORS.GOLD_DARK,
        textColor: THEME_COLORS.TEXT_PRIMARY,
        fontSize: btnCfg.FONT_SIZE,
      }
    )
    this.modalContainer.add(settingsBtn)

    // 3. ปุ่มยอมแพ้ (Surrender)
    const surrenderBtn = new TactileButton(
      this,
      btnCfg.SPACING_X + btnCfg.SETTINGS_WIDTH / 2 + btnCfg.SURRENDER_WIDTH / 2,
      y,
      'ยอมแพ้',
      () => this.handleSurrender(),
      {
        width: btnCfg.SURRENDER_WIDTH,
        height: btnCfg.SURRENDER_HEIGHT,
        bgColor: THEME_COLORS.PANEL_BG,
        borderColor: THEME_COLORS.BLOOD_BASE,
        textColor: THEME_COLORS.TEXT_CRIMSON,
        fontSize: btnCfg.FONT_SIZE,
      }
    )
    this.modalContainer.add(surrenderBtn)
  }

  /**
   * เล่นเกมต่อ
   */
  private handleResume(): void {
    const runScene = this.scene.get(SceneKey.RUN)
    if (runScene) {
      runScene.scene.resume()
    }
    const hudScene = this.scene.get(SceneKey.HUD) as import('../run/hud/HudScene').HudScene | undefined
    if (hudScene) {
      // ซิงค์ปุ่มใน HUD ให้กลับเป็น ||
      hudScene.events.emit('RESUMED_FROM_PAUSE')
    }
    this.scene.stop(SceneKey.PAUSE)
  }

  /**
   * เปิดหน้าต่างตั้งค่า
   */
  private handleOpenSettings(): void {
    this.scene.launch(SceneKey.SETTINGS, { fromOverlay: true })
  }

  /**
   * ยอมแพ้ จบรอบการเล่นและไปหน้าสรุปผล
   */
  private handleSurrender(): void {
    // จบรอบการเล่นแบบพ่ายแพ้
    GameService.endRun(false)

    // ปิด Scene ที่เกี่ยวข้องกับ Run
    this.scene.stop(SceneKey.PAUSE)
    this.scene.stop(SceneKey.HUD)
    this.scene.stop(SceneKey.RUN)

    // เปิดหน้าต่าง ResultScene
    this.scene.start(SceneKey.RESULT, { isWin: false })
  }
}

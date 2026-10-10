import Phaser from 'phaser'
import { SceneKey } from '../../../types'
import { GameService, type RunSummary } from '../../../back_end/services'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import { TactileButton } from '../../ui-kit/controls/TactileButton'

/**
 * ResultScene — หน้าสรุปผลรอบการเล่นเมื่อจบเกม (Victory / Game Over)
 * 
 * คุณสมบัติ:
 * - แสดงผลเมื่อผู้เล่นตาย หรือปราบบอส Wave สุดท้ายสำเร็จ
 * - คำนวณและบันทึกเงินโบนัสและเงินสะสมเข้าถาวรผ่าน GameService.endRun(isWin)
 * - แสดงตารางสรุป: จำนวน Wave ที่ผ่าน, เลเวล, เงินในรอบ, เงินโบนัส, ยอดเงินสะสมรวม
 * - ปุ่ม "กลับสู่หน้าหลัก" นำทางกลับไปยัง MainMenuScene
 * - ปราศจาก Magic Numbers โดยใช้ UI_PARAMS.RESULT_SCENE
 */
export class ResultScene extends Phaser.Scene {
  private isWin: boolean = false
  private runSummary: RunSummary | null = null

  constructor() {
    super({ key: SceneKey.RESULT })
  }

  init(data?: { isWin?: boolean }): void {
    this.isWin = data?.isWin ?? false
  }

  create(): void {
    const { width, height } = this.scale
    const p = UI_PARAMS.RESULT_SCENE

    // 1. เรียกจบเกมและรับผลสรุปจาก Back-End
    this.runSummary = GameService.endRun(this.isWin)

    // กรณีไม่มีข้อมูลสรุปจากเซสชัน (อาจเกิดจากการยอมแพ้ซ้ำหรือทดสอบ)
    const summary: RunSummary = this.runSummary ?? {
      isWin: this.isWin,
      wavesCleared: 0,
      level: 1,
      goldEarned: 0,
      bonusGold: 0,
      totalGold: GameService.getMenuInfo().gold,
    }

    // 2. ม่านพื้นหลังมืดสลัว
    const vignette = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      p.VIGNETTE.COLOR,
      p.VIGNETTE.ALPHA
    )
    vignette.setInteractive()

    // 3. หน้าต่างแผงสรุปผลตรงกลางจอ
    const panelContainer = this.add.container(width / 2, height / 2)
    panelContainer.setDepth(p.DEPTH)

    const panelCfg = p.PANEL
    const panelBg = this.add.rectangle(0, 0, panelCfg.WIDTH, panelCfg.HEIGHT, panelCfg.BG_COLOR, panelCfg.BG_ALPHA)
    const borderColor = this.isWin ? THEME_COLORS.GOLD_BASE : THEME_COLORS.BLOOD_BASE
    panelBg.setStrokeStyle(panelCfg.BORDER_WIDTH, borderColor)
    panelContainer.add(panelBg)

    const innerBorder = this.add.rectangle(0, 0, panelCfg.WIDTH - panelCfg.INNER_PADDING, panelCfg.HEIGHT - panelCfg.INNER_PADDING)
    innerBorder.setStrokeStyle(panelCfg.INNER_BORDER_WIDTH, borderColor, panelCfg.INNER_BORDER_ALPHA)
    panelContainer.add(innerBorder)

    // 4. ส่วนหัวข้อสรุปผล (ชัยชนะ หรือ วิญญาณดับสูญ)
    const h = p.HEADER
    const titleText = this.isWin ? 'ปราบมารสำเร็จ' : 'วิญญาณดับสูญ'
    const titleColor = this.isWin ? THEME_COLORS.TEXT_GOLD : THEME_COLORS.TEXT_CRIMSON
    const subText = this.isWin ? 'คุณได้ชำระล้างความชั่วร้ายและปกป้องแผ่นดินได้สำเร็จ' : 'พลังอาคมของคุณหมดสิ้น วิญญาณสลายคืนสู่ความมืด'

    const titleObj = this.add.text(0, h.TITLE_Y, titleText, {
      ...TYPOGRAPHY.HEADER,
      fontSize: h.TITLE_FONT_SIZE,
      color: titleColor,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: h.TITLE_STROKE_THICKNESS,
    }).setOrigin(0.5)
    panelContainer.add(titleObj)

    const subtitleObj = this.add.text(0, h.SUBTITLE_Y, subText, {
      ...TYPOGRAPHY.BODY,
      fontSize: h.SUBTITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_MUTED,
    }).setOrigin(0.5)
    panelContainer.add(subtitleObj)

    // 5. ตารางสรุปสถิติและเงิน
    const t = p.STATS_TABLE
    const rows = [
      { label: 'จำนวน Wave ที่ฝ่าฟัน', value: `${summary.wavesCleared}` },
      { label: 'เลเวลที่ทำได้', value: `Lv. ${summary.level}` },
      { label: 'เงินอาคมที่เก็บได้ในรอบ', value: `${summary.goldEarned}` },
      { label: 'เงินโบนัสผลงาน', value: `+${summary.bonusGold}` },
      { label: 'ยอดเงินสะสมในกระเป๋า', value: `${summary.totalGold}` },
    ]

    for (let i = 0; i < rows.length; i++) {
      const rowData = rows[i]
      const rowY = t.START_Y + i * t.ROW_HEIGHT

      // กรอบแถว
      const isTotalRow = i === rows.length - 1
      const rowBgColor = isTotalRow ? THEME_COLORS.PANEL_BG_LIGHT : t.BG_COLOR
      const rowBg = this.add.rectangle(0, rowY, t.WIDTH, t.ROW_HEIGHT - 6, rowBgColor, t.BG_ALPHA)
      rowBg.setStrokeStyle(t.BORDER_WIDTH, isTotalRow ? THEME_COLORS.GOLD_BASE : THEME_COLORS.PANEL_BORDER)
      panelContainer.add(rowBg)

      // ป้ายข้อความ
      const labelText = this.add.text(-t.WIDTH / 2 + t.LABEL_PADDING_X, rowY, rowData.label, {
        ...TYPOGRAPHY.BODY,
        fontSize: t.LABEL_FONT_SIZE,
        color: isTotalRow ? THEME_COLORS.TEXT_GOLD : THEME_COLORS.TEXT_MUTED,
      }).setOrigin(0, 0.5)
      panelContainer.add(labelText)

      // ตัวเลขสถิติ
      const valueText = this.add.text(t.WIDTH / 2 - t.VALUE_PADDING_X, rowY, rowData.value, {
        ...TYPOGRAPHY.HEADER,
        fontSize: t.VALUE_FONT_SIZE,
        color: isTotalRow ? THEME_COLORS.TEXT_GOLD : THEME_COLORS.TEXT_PRIMARY,
      }).setOrigin(1, 0.5)
      panelContainer.add(valueText)
    }

    // 6. ปุ่ม "กลับสู่หน้าหลัก (Back to Menu)"
    const btnCfg = p.BUTTONS
    const backBtn = new TactileButton(
      this,
      0,
      btnCfg.BACK_Y,
      'กลับสู่หน้าหลัก',
      () => this.handleBackToMenu(),
      {
        width: btnCfg.WIDTH,
        height: btnCfg.HEIGHT,
        bgColor: THEME_COLORS.GOLD_DARK,
        borderColor: THEME_COLORS.GOLD_BRIGHT,
        textColor: THEME_COLORS.TEXT_GOLD,
        fontSize: btnCfg.FONT_SIZE,
      }
    )
    panelContainer.add(backBtn)
  }

  private handleBackToMenu(): void {
    this.scene.start(SceneKey.MAIN_MENU)
  }
}

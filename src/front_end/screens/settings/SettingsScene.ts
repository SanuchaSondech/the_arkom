import Phaser from 'phaser'
import { SceneKey, type SettingsData } from '../../../types'
import { GameService } from '../../../back_end/services'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import { TactileButton } from '../../ui-kit/controls/TactileButton'

/**
 * SettingsScene — หน้าต่างการตั้งค่าเสียงและระบบ (Audio & System Settings)
 * 
 * คุณสมบัติ:
 * - รองรับการเปิดจากทั้ง Main Menu Scene และแบบ Overlay จาก Pause Modal
 * - สไลเดอร์ปรับระดับเสียงเพลงประกอบ (BGM: 0–100%)
 * - สไลเดอร์ปรับระดับเสียงเอฟเฟกต์ (SFX: 0–100%)
 * - ปุ่มสลับเปิด/ปิดเสียงทั้งหมด (Mute Toggle)
 * - บันทึกลง LocalStorage ผ่าน GameService.updateSettings() ทันทีที่มีการปรับเปลี่ยน
 * - ปราศจาก Magic Numbers โดยใช้ UI_PARAMS.SETTINGS
 */
export class SettingsScene extends Phaser.Scene {
  private fromOverlay: boolean = false
  private currentSettings: SettingsData = { bgmVolume: 80, sfxVolume: 80 }
  private isMuted: boolean = false
  private prevBgmVolume: number = 80
  private prevSfxVolume: number = 80

  private vignetteOverlay!: Phaser.GameObjects.Rectangle
  private modalContainer!: Phaser.GameObjects.Container

  // ตัวแสดงผลสไลเดอร์
  private bgmFillBar!: Phaser.GameObjects.Rectangle
  private bgmHandle!: Phaser.GameObjects.Arc
  private bgmValueText!: Phaser.GameObjects.Text

  private sfxFillBar!: Phaser.GameObjects.Rectangle
  private sfxHandle!: Phaser.GameObjects.Arc
  private sfxValueText!: Phaser.GameObjects.Text

  private muteBtn!: TactileButton

  constructor() {
    super({ key: SceneKey.SETTINGS })
  }

  init(data?: { fromOverlay?: boolean }): void {
    this.fromOverlay = data?.fromOverlay ?? false
  }

  create(): void {
    const { width, height } = this.scale
    const p = UI_PARAMS.SETTINGS

    // ดึงค่าการตั้งค่าล่าสุดจาก Back-End
    const menuInfo = GameService.getMenuInfo()
    this.currentSettings = { ...menuInfo.settings }
    this.isMuted = this.currentSettings.bgmVolume === 0 && this.currentSettings.sfxVolume === 0

    // ม่านฉากหลัง
    this.vignetteOverlay = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      p.VIGNETTE.COLOR,
      p.VIGNETTE.ALPHA
    )
    this.vignetteOverlay.setInteractive()

    // หน้าต่างตรงกลาง
    this.modalContainer = this.add.container(width / 2, height / 2)
    this.modalContainer.setDepth(p.DEPTH)

    const box = p.MAIN_BOX
    const boxBg = this.add.rectangle(0, 0, box.WIDTH, box.HEIGHT, box.BG_COLOR, box.BG_ALPHA)
    boxBg.setStrokeStyle(box.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.modalContainer.add(boxBg)

    const innerBorder = this.add.rectangle(0, 0, box.WIDTH - box.INNER_PADDING, box.HEIGHT - box.INNER_PADDING)
    innerBorder.setStrokeStyle(box.INNER_BORDER_WIDTH, THEME_COLORS.GOLD_DARK, box.INNER_BORDER_ALPHA)
    this.modalContainer.add(innerBorder)

    // หัวข้อ
    const h = p.HEADER
    const titleText = this.add.text(0, h.TITLE_Y, 'การตั้งค่าเสียง', {
      ...TYPOGRAPHY.HEADER,
      fontSize: h.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: h.TITLE_STROKE_THICKNESS,
    }).setOrigin(0.5)
    this.modalContainer.add(titleText)

    const subtitleText = this.add.text(0, h.SUBTITLE_Y, 'ปรับแต่งระดับเสียงเพลงและเสียงเอฟเฟกต์อาคม', {
      ...TYPOGRAPHY.BODY,
      fontSize: h.SUBTITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_MUTED,
    }).setOrigin(0.5)
    this.modalContainer.add(subtitleText)

    // 1. สไลเดอร์เสียงเพลง BGM
    const s = p.SLIDERS
    const bgmY = s.START_Y
    this.createSliderRow('เสียงเพลง (BGM)', bgmY, this.currentSettings.bgmVolume, (val) => {
      this.handleBgmChange(val)
    }, 'bgm')

    // 2. สไลเดอร์เสียงเอฟเฟกต์ SFX
    const sfxY = s.START_Y + s.ROW_SPACING_Y
    this.createSliderRow('เสียงเอฟเฟกต์ (SFX)', sfxY, this.currentSettings.sfxVolume, (val) => {
      this.handleSfxChange(val)
    }, 'sfx')

    // 3. ปุ่ม Mute Toggle
    const muteLabel = this.isMuted ? 'เปิดเสียงทั้งหมด' : 'ปิดเสียงทั้งหมด'
    this.muteBtn = new TactileButton(
      this,
      0,
      s.MUTE_BTN_Y,
      muteLabel,
      () => this.toggleMute(),
      {
        width: s.MUTE_BTN_WIDTH + 40,
        height: s.MUTE_BTN_HEIGHT,
        bgColor: THEME_COLORS.PANEL_BG_LIGHT,
        borderColor: THEME_COLORS.GOLD_DARK,
        textColor: THEME_COLORS.TEXT_PRIMARY,
        fontSize: s.MUTE_BTN_FONT_SIZE,
      }
    )
    this.modalContainer.add(this.muteBtn)

    // 4. ปุ่มย้อนกลับ (Back)
    const backBtn = new TactileButton(
      this,
      0,
      p.BUTTONS.BACK_Y,
      'ย้อนกลับ',
      () => this.handleBack(),
      {
        width: p.BUTTONS.WIDTH,
        height: p.BUTTONS.HEIGHT,
        bgColor: THEME_COLORS.GOLD_DARK,
        borderColor: THEME_COLORS.GOLD_BRIGHT,
        textColor: THEME_COLORS.TEXT_GOLD,
        fontSize: p.BUTTONS.FONT_SIZE,
      }
    )
    this.modalContainer.add(backBtn)
  }

  /**
   * สร้างแถวสไลเดอร์ 1 แถว
   */
  private createSliderRow(
    label: string,
    y: number,
    initialValue: number,
    onValueChange: (val: number) => void,
    type: 'bgm' | 'sfx'
  ): void {
    const s = UI_PARAMS.SETTINGS.SLIDERS

    // ป้ายชื่อ
    const labelText = this.add.text(s.LABEL_X, y, label, {
      ...TYPOGRAPHY.BODY,
      fontSize: s.LABEL_FONT_SIZE,
      color: THEME_COLORS.TEXT_PRIMARY,
    }).setOrigin(0, 0.5)
    this.modalContainer.add(labelText)

    // รางสไลเดอร์พื้นหลัง (Track)
    const trackX = s.TRACK_X
    const trackWidth = s.TRACK_WIDTH
    const trackHeight = s.TRACK_HEIGHT

    const trackBg = this.add.rectangle(trackX, y, trackWidth, trackHeight, THEME_COLORS.PANEL_BG)
    trackBg.setStrokeStyle(1.5, THEME_COLORS.PANEL_BORDER)
    trackBg.setInteractive({ useHandCursor: true })
    this.modalContainer.add(trackBg)

    // แถบสีเติมตามระดับเสียง (Fill Bar)
    const ratio = Phaser.Math.Clamp(initialValue / 100, 0, 1)
    const fillWidth = Math.max(2, trackWidth * ratio)
    const fillBar = this.add.rectangle(trackX - trackWidth / 2, y, fillWidth, trackHeight, THEME_COLORS.GOLD_BASE)
    fillBar.setOrigin(0, 0.5)
    this.modalContainer.add(fillBar)

    // หัวเลื่อนสไลเดอร์ (Handle)
    const handleX = trackX - trackWidth / 2 + trackWidth * ratio
    const handle = this.add.circle(handleX, y, s.HANDLE_RADIUS, THEME_COLORS.GOLD_BRIGHT)
    handle.setStrokeStyle(2, THEME_COLORS.PANEL_BG)
    this.modalContainer.add(handle)

    // ข้อความแสดงเปอร์เซ็นต์
    const valueText = this.add.text(s.VALUE_X, y, `${initialValue}%`, {
      ...TYPOGRAPHY.BODY,
      fontSize: s.VALUE_FONT_SIZE,
      fontStyle: 'bold',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0, 0.5)
    this.modalContainer.add(valueText)

    if (type === 'bgm') {
      this.bgmFillBar = fillBar
      this.bgmHandle = handle
      this.bgmValueText = valueText
    } else {
      this.sfxFillBar = fillBar
      this.sfxHandle = handle
      this.sfxValueText = valueText
    }

    // ฟังก์ชันอัปเดตตำแหน่งตาม X
    const updateFromPointer = (pointerX: number) => {
      const modalWorldX = this.modalContainer.x
      const localPointerX = pointerX - modalWorldX
      const trackStartX = trackX - trackWidth / 2
      const clampedX = Phaser.Math.Clamp(localPointerX, trackStartX, trackStartX + trackWidth)
      const newRatio = (clampedX - trackStartX) / trackWidth
      const newPercent = Math.round(newRatio * 100)

      fillBar.setSize(Math.max(2, trackWidth * newRatio), trackHeight)
      handle.setX(clampedX)
      valueText.setText(`${newPercent}%`)

      onValueChange(newPercent)
    }

    let isDragging = false

    trackBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      isDragging = true
      updateFromPointer(pointer.x)
    })

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (isDragging) {
        updateFromPointer(pointer.x)
      }
    })

    this.input.on('pointerup', () => {
      isDragging = false
    })
  }

  private handleBgmChange(value: number): void {
    this.currentSettings.bgmVolume = value
    this.saveSettings()
    this.updateAudioSystem()
  }

  private handleSfxChange(value: number): void {
    this.currentSettings.sfxVolume = value
    this.saveSettings()
    this.updateAudioSystem()
  }

  private toggleMute(): void {
    if (this.isMuted) {
      this.currentSettings.bgmVolume = this.prevBgmVolume > 0 ? this.prevBgmVolume : 80
      this.currentSettings.sfxVolume = this.prevSfxVolume > 0 ? this.prevSfxVolume : 80
      this.isMuted = false
      this.muteBtn.setText('ปิดเสียงทั้งหมด')
    } else {
      this.prevBgmVolume = this.currentSettings.bgmVolume
      this.prevSfxVolume = this.currentSettings.sfxVolume
      this.currentSettings.bgmVolume = 0
      this.currentSettings.sfxVolume = 0
      this.isMuted = true
      this.muteBtn.setText('เปิดเสียงทั้งหมด')
    }

    this.updateSliderUI()
    this.saveSettings()
    this.updateAudioSystem()
  }

  private updateSliderUI(): void {
    const s = UI_PARAMS.SETTINGS.SLIDERS
    const trackX = s.TRACK_X
    const trackWidth = s.TRACK_WIDTH
    const trackStartX = trackX - trackWidth / 2

    // BGM
    const bgmRatio = this.currentSettings.bgmVolume / 100
    this.bgmFillBar.setSize(Math.max(2, trackWidth * bgmRatio), s.TRACK_HEIGHT)
    this.bgmHandle.setX(trackStartX + trackWidth * bgmRatio)
    this.bgmValueText.setText(`${this.currentSettings.bgmVolume}%`)

    // SFX
    const sfxRatio = this.currentSettings.sfxVolume / 100
    this.sfxFillBar.setSize(Math.max(2, trackWidth * sfxRatio), s.TRACK_HEIGHT)
    this.sfxHandle.setX(trackStartX + trackWidth * sfxRatio)
    this.sfxValueText.setText(`${this.currentSettings.sfxVolume}%`)
  }

  private saveSettings(): void {
    GameService.updateSettings({
      bgmVolume: this.currentSettings.bgmVolume,
      sfxVolume: this.currentSettings.sfxVolume,
    })
  }

  private updateAudioSystem(): void {
    // ปรับระดับเสียงระบบถ้ามี soundManager
    const soundManager = this.sound as Phaser.Sound.WebAudioSoundManager | undefined
    if (soundManager && typeof soundManager.volume !== 'undefined') {
      soundManager.volume = Math.max(this.currentSettings.bgmVolume, this.currentSettings.sfxVolume) / 100
    }
  }

  private handleBack(): void {
    if (this.fromOverlay) {
      this.scene.stop(SceneKey.SETTINGS)
    } else {
      this.scene.start(SceneKey.MAIN_MENU)
    }
  }
}

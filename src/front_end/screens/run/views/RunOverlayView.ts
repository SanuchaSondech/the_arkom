import Phaser from 'phaser'
import { DISPLAY_PARAMS, UI_PARAMS } from '../../../core/parameters'
import { TactileButton } from '../../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../../ui-kit/theme/typography'

/**
 * RunOverlayView — มุมมองแผงควบคุมหน้าจอฉากต่อสู้ (UI Overlay & Debug HUD)
 * - แยกเลเยอร์การวาด UI ออกจาก Gameplay Scene (ตามมาตรฐาน 1 Screen Architecture)
 * - รองรับการอัปเดตข้อความสถานะ และแสดง Toast Notification
 */
export class RunOverlayView extends Phaser.GameObjects.Container {
  private statusText: Phaser.GameObjects.Text
  private waveBtn: TactileButton
  private spawnBtn: TactileButton

  constructor(
    scene: Phaser.Scene,
    onBackToMenu: () => void,
    onToggleWave: () => boolean,
    onSpawnEnemy: () => void
  ) {
    super(scene, 0, 0)
    scene.add.existing(this)
    this.setScrollFactor(0)
    this.setDepth(UI_PARAMS.RUN_HUD.DEPTH)

    const p = UI_PARAMS.RUN_HUD

    // 1. แผงพื้นหลังหัวข้อ
    const infoPanel = scene.add.rectangle(
      DISPLAY_PARAMS.CENTER_X,
      p.INFO_PANEL.Y,
      p.INFO_PANEL.WIDTH,
      p.INFO_PANEL.HEIGHT,
      THEME_COLORS.PANEL_BG,
      p.INFO_PANEL.ALPHA
    )
    infoPanel.setStrokeStyle(p.INFO_PANEL.STROKE_WIDTH, THEME_COLORS.GOLD_BASE)
    this.add(infoPanel)

    // 2. ข้อความหัวข้อ
    const title = scene.add.text(
      DISPLAY_PARAMS.CENTER_X,
      p.TEXT_Y.TITLE,
      '⚡ เฟส 4: ระบบเวฟ, สปอนศัตรู & การต่อสู้ (Combat & Enemy Spawning Loop)',
      { ...TYPOGRAPHY.HEADER, fontSize: '22px', color: THEME_COLORS.TEXT_GOLD }
    ).setOrigin(0.5)
    this.add(title)

    // 3. คำแนะนำปุ่มกด
    const guide = scene.add.text(
      DISPLAY_PARAMS.CENTER_X,
      p.TEXT_Y.GUIDE,
      '[WASD] เดิน | [คลิก/J] ชก | [T] ออโต้ | [N] สปอนผี | [K] เปิด/ปิดเวฟ | [B] Hitbox | [H, C] โดนตี',
      { ...TYPOGRAPHY.BODY, fontSize: '15px', color: THEME_COLORS.TEXT_PRIMARY }
    ).setOrigin(0.5)
    this.add(guide)

    // 4. ข้อความสถานะเรียลไทม์
    this.statusText = scene.add.text(
      DISPLAY_PARAMS.CENTER_X,
      p.TEXT_Y.STATUS,
      'กำลังเตรียมพร้อม...',
      TYPOGRAPHY.BODY_MUTED
    ).setOrigin(0.5)
    this.add(this.statusText)

    // 5. ปุ่มเปิด/ปิดเวฟ (มุมบนซ้าย)
    this.waveBtn = new TactileButton(
      scene,
      155,
      50,
      '🌊 เวฟ: เปิด (K)',
      () => {
        const isEnabled = onToggleWave()
        this.setWaveButtonState(isEnabled)
      },
      {
        width: 190,
        height: 40,
        borderColor: THEME_COLORS.GOLD_BASE,
      }
    )
    this.waveBtn.setScrollFactor(0)
    this.waveBtn.setDepth(UI_PARAMS.RUN_HUD.DEPTH + 1)

    // 6. ปุ่มสปอนศัตรูทดสอบ (มุมบนซ้าย)
    this.spawnBtn = new TactileButton(
      scene,
      155,
      98,
      '👻 +สปอนผี (N)',
      onSpawnEnemy,
      {
        width: 190,
        height: 40,
        borderColor: THEME_COLORS.GOLD_BASE,
      }
    )
    this.spawnBtn.setScrollFactor(0)
    this.spawnBtn.setDepth(UI_PARAMS.RUN_HUD.DEPTH + 1)

    // 7. ปุ่มกลับสู่เมนูหลัก (มุมบนขวา)
    const backBtn = new TactileButton(
      scene,
      DISPLAY_PARAMS.GAME_WIDTH - p.BACK_BUTTON.OFFSET_RIGHT,
      p.BACK_BUTTON.Y,
      'กลับเมนูหลัก',
      onBackToMenu,
      {
        width: p.BACK_BUTTON.WIDTH,
        height: p.BACK_BUTTON.HEIGHT,
        borderColor: THEME_COLORS.PANEL_BORDER,
      }
    )
    backBtn.setScrollFactor(0)
    backBtn.setDepth(UI_PARAMS.RUN_HUD.DEPTH + 1)
  }

  /**
   * อัปเดตป้ายกำกับปุ่มเปิด/ปิดเวฟ
   */
  public setWaveButtonState(isEnabled: boolean): void {
    this.waveBtn.setText(isEnabled ? '🌊 เวฟ: เปิด (K)' : '🛑 เวฟ: ปิด (K)')
  }

  /**
   * อัปเดตข้อความแสดงพิกัด ทิศทาง และสถานะระบบ
   */
  public updateStatus(text: string): void {
    this.statusText.setText(text)
  }


  /**
   * แจ้งเตือนข้อความชั่วคราวลอยขึ้นและจางหาย (Toast Notification)
   */
  public showNotification(msg: string): void {
    const notifParams = UI_PARAMS.RUN_HUD.NOTIFICATION
    const notifyText = this.scene.add.text(DISPLAY_PARAMS.CENTER_X, notifParams.SPAWN_Y, msg, {
      ...TYPOGRAPHY.HEADER,
      fontSize: '20px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2000)

    this.scene.tweens.add({
      targets: notifyText,
      y: notifParams.TARGET_Y,
      alpha: 0,
      duration: notifParams.DURATION_MS,
      ease: 'Quad.easeOut',
      onComplete: () => {
        notifyText.destroy()
      },
    })
  }
}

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

    // 1. แผงพื้นหลังแถบล่าง (Bottom Debug & Guide Bar)
    const bottomPanelY = 1030
    const infoPanel = scene.add.rectangle(
      DISPLAY_PARAMS.CENTER_X,
      bottomPanelY,
      DISPLAY_PARAMS.GAME_WIDTH - 60,
      80,
      THEME_COLORS.PANEL_BG,
      0.9
    )
    infoPanel.setStrokeStyle(1.5, THEME_COLORS.PANEL_BORDER)
    this.add(infoPanel)

    // 2. คำแนะนำปุ่มกด
    const guide = scene.add.text(
      DISPLAY_PARAMS.CENTER_X,
      bottomPanelY - 18,
      '[WASD] เดิน | [คลิก/J] ชก | [T] ออโต้ | [N] สปอนผี | [K] เวฟ | [U] เลเวลอัป | [B] Hitbox | [H, C] รับดาเมจ',
      { ...TYPOGRAPHY.BODY, fontSize: '13px', color: THEME_COLORS.TEXT_PRIMARY }
    ).setOrigin(0.5)
    this.add(guide)

    // 3. ข้อความสถานะเรียลไทม์
    this.statusText = scene.add.text(
      DISPLAY_PARAMS.CENTER_X,
      bottomPanelY + 14,
      'กำลังเตรียมพร้อม...',
      TYPOGRAPHY.BODY_MUTED
    ).setOrigin(0.5)
    this.add(this.statusText)

    // 4. ปุ่มเปิด/ปิดเวฟ (แถบล่างซ้าย)
    this.waveBtn = new TactileButton(
      scene,
      140,
      bottomPanelY,
      '🌊 เวฟ: เปิด (K)',
      () => {
        const isEnabled = onToggleWave()
        this.setWaveButtonState(isEnabled)
      },
      {
        width: 170,
        height: 38,
        borderColor: THEME_COLORS.GOLD_BASE,
        fontSize: '13px',
      }
    )
    this.waveBtn.setScrollFactor(0)
    this.waveBtn.setDepth(UI_PARAMS.RUN_HUD.DEPTH + 1)

    // 5. ปุ่มสปอนศัตรูทดสอบ (แถบล่างซ้าย)
    this.spawnBtn = new TactileButton(
      scene,
      325,
      bottomPanelY,
      '👻 +ผี (N)',
      onSpawnEnemy,
      {
        width: 140,
        height: 38,
        borderColor: THEME_COLORS.GOLD_BASE,
        fontSize: '13px',
      }
    )
    this.spawnBtn.setScrollFactor(0)
    this.spawnBtn.setDepth(UI_PARAMS.RUN_HUD.DEPTH + 1)

    // 6. ปุ่มกลับสู่เมนูหลัก (แถบล่างขวา)
    const backBtn = new TactileButton(
      scene,
      DISPLAY_PARAMS.GAME_WIDTH - 130,
      bottomPanelY,
      'กลับเมนูหลัก',
      onBackToMenu,
      {
        width: 160,
        height: 38,
        borderColor: THEME_COLORS.PANEL_BORDER,
        fontSize: '13px',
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

import Phaser from 'phaser'
import type { GhostBarOptions } from '../../../types'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../theme/tokens'
import { TYPOGRAPHY } from '../theme/typography'

/**
 * 🩸 GhostBar — คอมโพเนนต์หลอดเลือด 2 ชั้นสไตล์เกมต่อสู้ (Two-Layer Delayed Damage Bar)
 * 
 * คุณสมบัติ:
 * 1. หลอดชั้นบน (Fill Bar): สีแดงเลือด ลดลงตามความเสียหายทันที
 * 2. หลอดชั้นล่าง (Ghost Bar): สีส้ม/เหลือง ค้างไว้ 300ms แล้วค่อยๆ รูดตามลงมาด้วย Tween 400ms
 * 3. แจ้งเตือนเลือดต่ำ (< 25%): กระพริบเตือนสีแดงเป็นจังหวะชีพจร (Heartbeat Pulse)
 * 4. รักษา 120 FPS แบบ Zero-GC: มีระบบ Dirty-Check ไม่อัปเดตหรือสร้าง Object ใหม่ถ้าค่าไม่เปลี่ยน
 */
export class GhostBar extends Phaser.GameObjects.Container {
  private barWidth: number
  private barHeight: number
  private currentRatio: number = 1.0
  private lastHp: number = -1
  private lastMaxHp: number = -1

  private bgRect: Phaser.GameObjects.Rectangle
  private ghostRect: Phaser.GameObjects.Rectangle
  private fillRect: Phaser.GameObjects.Rectangle
  private borderRect: Phaser.GameObjects.Rectangle
  private labelText?: Phaser.GameObjects.Text

  private ghostTimer?: Phaser.Time.TimerEvent
  private ghostTween?: Phaser.Tweens.Tween
  private pulseTween?: Phaser.Tweens.Tween

  private readonly ghostDelayMs: number
  private readonly ghostDurationMs: number
  private readonly lowHpThreshold: number
  private isPulsing: boolean = false

  constructor(scene: Phaser.Scene, x: number, y: number, options?: Partial<GhostBarOptions>) {
    super(scene, x, y)
    scene.add.existing(this)

    const cfg = UI_PARAMS.HUD.HP_BAR
    this.barWidth = options?.width ?? cfg.WIDTH
    this.barHeight = options?.height ?? cfg.HEIGHT
    this.ghostDelayMs = options?.ghostDelayMs ?? cfg.GHOST_DELAY_MS
    this.ghostDurationMs = options?.ghostDurationMs ?? cfg.GHOST_DURATION_MS
    this.lowHpThreshold = options?.lowHpThreshold ?? cfg.LOW_HP_THRESHOLD

    const fillColor = options?.fillColor ?? cfg.FILL_COLOR
    const ghostColor = options?.ghostColor ?? cfg.GHOST_COLOR
    const bgColor = options?.bgColor ?? cfg.BG_COLOR
    const borderColor = options?.borderColor ?? cfg.BORDER_COLOR
    const borderWidth = options?.borderWidth ?? cfg.BORDER_WIDTH

    // 1. พื้นหลังหลอด
    this.bgRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, bgColor)
    this.bgRect.setOrigin(0, 0.5)
    this.add(this.bgRect)

    // 2. แถบ Ghost Bar (สีส้มหน่วงความเสียหาย)
    this.ghostRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, ghostColor)
    this.ghostRect.setOrigin(0, 0.5)
    this.add(this.ghostRect)

    // 3. แถบเลือดจริง (สีแดงเลือดสด)
    this.fillRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight, fillColor)
    this.fillRect.setOrigin(0, 0.5)
    this.add(this.fillRect)

    // 4. แถบไฮไลต์สะท้อนแสงด้านบน (Shine Overlay)
    const shine = scene.add.rectangle(0, -this.barHeight / 4, this.barWidth, this.barHeight / 2, 0xffffff, 0.12)
    shine.setOrigin(0, 0.5)
    this.add(shine)

    // 5. กรอบทองโบราณครอบนอก
    this.borderRect = scene.add.rectangle(0, 0, this.barWidth, this.barHeight)
    this.borderRect.setOrigin(0, 0.5)
    this.borderRect.setStrokeStyle(borderWidth, borderColor)
    this.add(this.borderRect)

    // 6. ข้อความตัวเลขเลือด (หากเปิดใช้งาน)
    if (options?.showText !== false) {
      this.labelText = scene.add.text(
        this.barWidth / 2,
        0,
        '',
        {
          ...TYPOGRAPHY.BODY,
          fontSize: '13px',
          fontStyle: 'bold',
          color: THEME_COLORS.TEXT_PRIMARY,
          stroke: THEME_COLORS.TEXT_STROKE,
          strokeThickness: 3,
        }
      ).setOrigin(0.5)
      this.add(this.labelText)
    }
  }

  /**
   * อัปเดตค่าเลือดพร้อมเอฟเฟกต์ Ghost Bar
   * ปราศจาก Heap Allocation (Zero-GC Dirty Check)
   */
  public setValue(current: number, max: number): void {
    if (current === this.lastHp && max === this.lastMaxHp) return

    this.lastHp = current
    this.lastMaxHp = max

    const safeMax = Math.max(1, max)
    const safeCurrent = Math.max(0, current)
    const targetRatio = Phaser.Math.Clamp(safeCurrent / safeMax, 0, 1)
    const targetWidth = targetRatio * this.barWidth

    // 1. กรณีโดนดาเมจ (เลือดลด): แถบแดงลดทันที + แถบ Ghost ค้างแล้วรูดตาม
    if (targetRatio < this.currentRatio) {
      this.fillRect.width = targetWidth

      if (this.ghostTimer) {
        this.ghostTimer.remove(false)
        this.ghostTimer = undefined
      }
      if (this.ghostTween) {
        this.ghostTween.stop()
        this.ghostTween = undefined
      }

      this.ghostTimer = this.scene.time.delayedCall(this.ghostDelayMs, () => {
        this.ghostTween = this.scene.tweens.add({
          targets: this.ghostRect,
          width: targetWidth,
          duration: this.ghostDurationMs,
          ease: 'Quad.easeOut',
          onComplete: () => {
            this.ghostTween = undefined
          },
        })
      })
    }
    // 2. กรณีเพิ่มเลือด (Heal) หรือตั้งค่าแรกเริ่ม: ขยายทั้งสองแถบทันที
    else {
      if (this.ghostTimer) {
        this.ghostTimer.remove(false)
        this.ghostTimer = undefined
      }
      if (this.ghostTween) {
        this.ghostTween.stop()
        this.ghostTween = undefined
      }

      this.fillRect.width = targetWidth
      this.ghostRect.width = targetWidth
    }

    this.currentRatio = targetRatio

    // 3. ปรับตัวเลขบนหลอด
    if (this.labelText) {
      this.labelText.setText(`${Math.ceil(safeCurrent)} / ${safeMax}`)
    }

    // 4. สัญญาณเตือนเลือดวิกฤต (< 25%): ชีพจรเต้นกระพริบ
    this.checkLowHpPulse(targetRatio)
  }

  /**
   * ควบคุมการกระพริบเตือนเมื่อเลือดเหลือน้อย
   */
  private checkLowHpPulse(ratio: number): void {
    if (ratio <= this.lowHpThreshold && ratio > 0) {
      if (!this.isPulsing) {
        this.isPulsing = true
        this.pulseTween = this.scene.tweens.add({
          targets: this.borderRect,
          alpha: { from: 1, to: 0.3 },
          duration: UI_PARAMS.HUD.HP_BAR.PULSE_DURATION_MS,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        })
      }
    } else {
      if (this.isPulsing) {
        this.isPulsing = false
        if (this.pulseTween) {
          this.pulseTween.stop()
          this.pulseTween = undefined
        }
        this.borderRect.setAlpha(1)
      }
    }
  }

  public override destroy(fromScene?: boolean): void {
    if (this.ghostTimer) {
      this.ghostTimer.remove(false)
    }
    if (this.ghostTween) {
      this.ghostTween.stop()
    }
    if (this.pulseTween) {
      this.pulseTween.stop()
    }
    super.destroy(fromScene)
  }
}

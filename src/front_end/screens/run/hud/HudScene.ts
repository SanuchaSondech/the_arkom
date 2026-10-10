import Phaser from 'phaser'
import { SceneKey } from '../../../../types'
import { GameService } from '../../../../back_end/services'
import { ASSET_PATHS, TEXTURE_KEYS } from '../../../core/assetPaths'
import { UI_PARAMS } from '../../../core/parameters'
import { THEME_COLORS } from '../../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../../ui-kit/theme/typography'
import { TactileButton } from '../../../ui-kit/controls/TactileButton'
import { GhostBar, ExpBar } from '../../../ui-kit/feedback'

/**
 * HudScene — ฉากแสดงผลส่วนติดต่อผู้ใช้ในเกม (In-Game HUD Overlay)
 * 
 * ยึดมั่นตามกฎ Clean Architecture และ Zero-GC (120 FPS):
 * - รันบนกล้องแยกอิสระจาก RunScene (ไม่โดน Screen Shake รบกวน)
 * - มีหลอดเลือด 2 ชั้น (GhostBar) และหลอด EXP รองรับหนี้ติดลบ (ExpBar)
 * - แสดงตัวจับเวลา Wave, ป้ายบอกรอบการเล่น และตัวนับเงินอาคม (Run Gold)
 * - อัปเดตผ่านระบบ Dirty-Check เพื่อป้องกัน Heap Allocation ทุกเฟรม
 */
export class HudScene extends Phaser.Scene {
  // Top-Left: Player Status
  private playerContainer!: Phaser.GameObjects.Container
  private ghostBar!: GhostBar
  private expBar!: ExpBar
  private levelBadgeText!: Phaser.GameObjects.Text

  // Top-Center: Wave Tracker
  private waveContainer!: Phaser.GameObjects.Container
  private waveTitleText!: Phaser.GameObjects.Text
  private waveTimerText!: Phaser.GameObjects.Text

  // Top-Right: Gold Counter & Pause
  private goldContainer!: Phaser.GameObjects.Container
  private goldText!: Phaser.GameObjects.Text
  private pauseBtn!: TactileButton

  // Bottom-Center: Boss HP Bar
  private bossContainer!: Phaser.GameObjects.Container
  private bossGhostBar!: GhostBar
  private bossNameText!: Phaser.GameObjects.Text
  private isBossBarVisible: boolean = false
  private cachedBossHp: number = -1
  private cachedBossMaxHp: number = -1

  // Cache สำหรับ Dirty-Check (Zero-GC)
  private cachedHp: number = -1
  private cachedMaxHp: number = -1
  private cachedLevel: number = -1
  private cachedXp: number = -1
  private cachedXpNeeded: number = -1
  private cachedXpDebt: number = -1
  private cachedWave: number = -1
  private cachedTotalWaves: number = -1
  private cachedRemainingSec: number = -1
  private cachedRunGold: number = -1

  constructor() {
    super({ key: SceneKey.HUD })
  }

  create(): void {
    const { width } = this.scale

    // 1. แผงสถานะผู้เล่น (Top-Left Anchor)
    this.createPlayerPanel()

    // 2. ป้ายติดตาม Wave และเวลา (Top-Center Anchor)
    this.createWaveTracker(width / 2)

    // 3. ตัวนับเงินและปุ่มหยุดพัก (Top-Right Anchor)
    this.createRightPanel(width)

    // 4. แผงเลือดบอสขนาดยาวขอบล่างจอ (Bottom-Center Anchor)
    this.createBossPanel(width, this.scale.height)

    // 5. รองรับการปรับขนาดหน้าจออัตโนมัติ (Responsive Layout)
    this.scale.on('resize', this.handleResize, this)

    // 6. ดักฟังการปลด Pause จากภายนอก
    this.events.on('RESUMED_FROM_PAUSE', () => {
      this.pauseBtn.setText('||')
    })

    // ล้าง Event เมื่อปิดฉาก
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this)
      this.events.off('RESUMED_FROM_PAUSE')
    })
  }

  /**
   * สร้างแผงสถานะผู้เล่น (Top-Left)
   */
  private createPlayerPanel(): void {
    const p = UI_PARAMS.HUD.PADDING
    this.playerContainer = this.add.container(p.X, p.Y)

    // กรอบพื้นหลังแผง
    const panelBg = this.add.rectangle(0, 0, 460, 78, THEME_COLORS.PANEL_BG, 0.88)
    panelBg.setOrigin(0, 0)
    panelBg.setStrokeStyle(1.5, THEME_COLORS.PANEL_BORDER)
    this.playerContainer.add(panelBg)

    // กรอบรูปตัวละคร (Portrait Frame)
    const portraitFrame = this.add.rectangle(8, 8, 56, 56, THEME_COLORS.PANEL_BG_LIGHT)
    portraitFrame.setOrigin(0, 0)
    portraitFrame.setStrokeStyle(2, THEME_COLORS.GOLD_BASE)
    this.playerContainer.add(portraitFrame)

    // รูปตัวละครกล้าหาญ
    if (this.textures.exists(TEXTURE_KEYS.CHAR_KLAHAN_PREVIEW)) {
      const portrait = this.add.image(36, 36, TEXTURE_KEYS.CHAR_KLAHAN_PREVIEW)
      portrait.setDisplaySize(52, 52)
      this.playerContainer.add(portrait)
    }

    // ป้ายเลเวล (Level Badge) อยู่มุมล่างของรูป
    const badgeBg = this.add.rectangle(36, 66, 46, 16, THEME_COLORS.GOLD_DARK)
    badgeBg.setStrokeStyle(1, THEME_COLORS.GOLD_BRIGHT)
    this.playerContainer.add(badgeBg)

    this.levelBadgeText = this.add.text(36, 66, 'Lv. 1', {
      ...TYPOGRAPHY.BODY,
      fontSize: '11px',
      fontStyle: 'bold',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)
    this.playerContainer.add(this.levelBadgeText)

    // ชื่อตัวละคร (ตรงตาม Figma Wireframe 152118)
    const playerNameText = this.add.text(76, 10, 'กล้าหาญ', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '14px',
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: 2,
    })
    this.playerContainer.add(playerNameText)

    // หลอดเลือด 2 ชั้น (GhostBar)
    this.ghostBar = new GhostBar(this, 74, 32, {
      width: UI_PARAMS.HUD.HP_BAR.WIDTH,
      height: UI_PARAMS.HUD.HP_BAR.HEIGHT,
      showText: true,
    })
    this.playerContainer.add(this.ghostBar)

    // หลอด EXP (ExpBar)
    this.expBar = new ExpBar(this, 74, 58, {
      width: UI_PARAMS.HUD.EXP_BAR.WIDTH,
      height: UI_PARAMS.HUD.EXP_BAR.HEIGHT,
      showText: true,
    })
    this.playerContainer.add(this.expBar)
  }

  /**
   * สร้างป้ายติดตาม Wave และเวลานับถอยหลัง (Top-Center)
   */
  private createWaveTracker(centerX: number): void {
    const p = UI_PARAMS.HUD
    this.waveContainer = this.add.container(centerX, p.PADDING.Y)

    // แผ่นป้ายสไตล์ Dark Fantasy
    const banner = this.add.rectangle(0, 0, p.WAVE_TRACKER.WIDTH, p.WAVE_TRACKER.HEIGHT, THEME_COLORS.PANEL_BG, p.WAVE_TRACKER.BG_ALPHA)
    banner.setOrigin(0.5, 0)
    banner.setStrokeStyle(p.WAVE_TRACKER.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.waveContainer.add(banner)

    // หัวข้อ Wave
    this.waveTitleText = this.add.text(0, 14, 'WAVE 1 / 10', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '15px',
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: 3,
    }).setOrigin(0.5)
    this.waveContainer.add(this.waveTitleText)

    // ตัวนับเวลาถอยหลัง
    this.waveTimerText = this.add.text(0, 36, '01:00', {
      ...TYPOGRAPHY.BODY,
      fontSize: '14px',
      fontStyle: 'bold',
      color: THEME_COLORS.TEXT_PRIMARY,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: 3,
    }).setOrigin(0.5)
    this.waveContainer.add(this.waveTimerText)
  }

  /**
   * สร้างแผงตัวนับเงินและปุ่มหยุดพัก (Top-Right)
   */
  private createRightPanel(screenWidth: number): void {
    const p = UI_PARAMS.HUD
    const rightMargin = p.PADDING.X

    // 1. แผงนับเงินอาคม (Run Gold)
    const goldX = screenWidth - rightMargin - p.GOLD_COUNTER.WIDTH - p.PAUSE_BUTTON.WIDTH - p.GOLD_COUNTER.SPACING_TO_PAUSE
    this.goldContainer = this.add.container(goldX, p.PADDING.Y)

    const goldPlate = this.add.rectangle(0, 0, p.GOLD_COUNTER.WIDTH, p.GOLD_COUNTER.HEIGHT, THEME_COLORS.PANEL_BG, p.GOLD_COUNTER.BG_ALPHA)
    goldPlate.setOrigin(0, 0)
    goldPlate.setStrokeStyle(p.GOLD_COUNTER.BORDER_WIDTH, THEME_COLORS.GOLD_DARK)
    this.goldContainer.add(goldPlate)

    this.goldText = this.add.text(p.GOLD_COUNTER.WIDTH / 2, p.GOLD_COUNTER.HEIGHT / 2, '0', {
      ...TYPOGRAPHY.HEADER,
      fontSize: p.GOLD_COUNTER.FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: p.GOLD_COUNTER.STROKE_THICKNESS,
    }).setOrigin(0.5)
    this.goldContainer.add(this.goldText)

    // 2. ปุ่มพักเกม (Pause Button)
    const pauseX = screenWidth - rightMargin - p.PAUSE_BUTTON.WIDTH / 2
    const pauseY = p.PADDING.Y + p.PAUSE_BUTTON.HEIGHT / 2
    this.pauseBtn = new TactileButton(
      this,
      pauseX,
      pauseY,
      '||',
      () => {
        this.handlePauseToggle()
      },
      {
        width: p.PAUSE_BUTTON.WIDTH,
        height: p.PAUSE_BUTTON.HEIGHT,
        borderColor: THEME_COLORS.GOLD_BASE,
        fontSize: p.PAUSE_BUTTON.FONT_SIZE,
      }
    )
  }

  /**
   * สร้างแผงแสดงเลือดบอสยาวขอบล่างจอ (Bottom-Center Anchor)
   */
  private createBossPanel(screenWidth: number, screenHeight: number): void {
    const cfg = UI_PARAMS.HUD.BOSS_HP_BAR
    const barWidth = Math.min(cfg.WIDTH, screenWidth - cfg.SCREEN_PADDING_X)
    const barHeight = cfg.HEIGHT
    const panelY = screenHeight - cfg.BOTTOM_MARGIN

    this.bossContainer = this.add.container(screenWidth / 2, panelY)
    this.bossContainer.setDepth(cfg.DEPTH)

    // กรอบหลังแผงบอส
    const panelBg = this.add.rectangle(0, 0, barWidth + cfg.PANEL_PADDING_X, cfg.PANEL_HEIGHT, THEME_COLORS.PANEL_BG, cfg.PANEL_BG_ALPHA)
    panelBg.setStrokeStyle(cfg.PANEL_BORDER_WIDTH, THEME_COLORS.BLOOD_DARK)
    this.bossContainer.add(panelBg)

    // ชื่อบอสตรงกลางเหนือหลอดเลือด
    this.bossNameText = this.add.text(0, cfg.TITLE_OFFSET_Y, 'พญาเปรตวิญญาณแค้น (BOSS)', {
      ...TYPOGRAPHY.HEADER,
      fontSize: cfg.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: cfg.TITLE_STROKE_THICKNESS,
    }).setOrigin(0.5)
    this.bossContainer.add(this.bossNameText)

    // หลอดเลือดบอสแบบมี Ghost Bar (สีแดงชาดเลือด / ส้มหน่วง)
    this.bossGhostBar = new GhostBar(this, -barWidth / 2, cfg.GHOST_OFFSET_Y, {
      width: barWidth,
      height: barHeight,
      fillColor: THEME_COLORS.BLOOD_BASE,
      ghostColor: cfg.GHOST_COLOR,
      borderColor: THEME_COLORS.GOLD_BASE,
      borderWidth: cfg.BORDER_WIDTH,
      showText: true,
    })
    this.bossContainer.add(this.bossGhostBar)

    // การ์ดพอร์ตเทรตบอสขนาดย่อมที่ขอบขวา
    const portraitX = barWidth / 2 + cfg.PORTRAIT_OFFSET_X
    const portraitY = 0
    const portraitFrame = this.add.rectangle(portraitX, portraitY, cfg.PORTRAIT_SIZE, cfg.PORTRAIT_SIZE, THEME_COLORS.PANEL_BG_LIGHT)
    portraitFrame.setStrokeStyle(cfg.PORTRAIT_BORDER_WIDTH, THEME_COLORS.BLOOD_BASE)
    this.bossContainer.add(portraitFrame)

    if (this.textures.exists(TEXTURE_KEYS.ENEMY_PRET)) {
      const portraitImg = this.add.image(portraitX, portraitY, TEXTURE_KEYS.ENEMY_PRET, 0)
      portraitImg.setDisplaySize(cfg.PORTRAIT_IMAGE_SIZE, cfg.PORTRAIT_IMAGE_SIZE)
      this.bossContainer.add(portraitImg)
    } else {
      const portraitLabel = this.add.text(portraitX, portraitY, 'เปรต', {
        ...TYPOGRAPHY.BODY,
        fontSize: cfg.PORTRAIT_FONT_SIZE,
        color: THEME_COLORS.TEXT_CRIMSON,
      }).setOrigin(0.5)
      this.bossContainer.add(portraitLabel)
    }

    this.bossContainer.setVisible(false)
  }

  /**
   * จัดการกดปุ่ม Pause
   */
  private handlePauseToggle(): void {
    const runScene = this.scene.get(SceneKey.RUN) as import('../RunScene').RunScene | undefined
    if (runScene) {
      if (runScene.scene.isPaused()) {
        runScene.scene.resume()
        this.scene.stop(SceneKey.PAUSE)
        this.pauseBtn.setText('||')
      } else {
        runScene.openPauseModal()
        this.pauseBtn.setText('>')
      }
    }
  }

  /**
   * ปรับตำแหน่ง Widget เมื่อขนาดหน้าจอเปลี่ยน
   */
  private handleResize(gameSize: Phaser.Structs.Size): void {
    const { width } = gameSize
    const p = UI_PARAMS.HUD

    if (this.waveContainer) {
      this.waveContainer.setX(width / 2)
    }

    if (this.goldContainer && this.pauseBtn) {
      const rightMargin = p.PADDING.X
      const goldX = width - rightMargin - p.GOLD_COUNTER.WIDTH - p.PAUSE_BUTTON.WIDTH - p.GOLD_COUNTER.SPACING_TO_PAUSE
      this.goldContainer.setX(goldX)

      const pauseX = width - rightMargin - p.PAUSE_BUTTON.WIDTH / 2
      this.pauseBtn.setPosition(pauseX, p.PADDING.Y + p.PAUSE_BUTTON.HEIGHT / 2)
    }

    if (this.bossContainer) {
      this.bossContainer.setPosition(width / 2, gameSize.height - p.BOSS_HP_BAR.BOTTOM_MARGIN)
    }
  }

  /**
   * ลูปอัปเดต HUD ประจำเฟรม (Zero-GC Dirty Check)
   */
  update(): void {
    const hud = GameService.getHudState()

    // 1. อัปเดตเลือด (GhostBar)
    if (hud.hp !== this.cachedHp || hud.maxHp !== this.cachedMaxHp) {
      this.cachedHp = hud.hp
      this.cachedMaxHp = hud.maxHp
      this.ghostBar.setValue(hud.hp, hud.maxHp)
    }

    // 2. อัปเดตเลเวล (Level Badge)
    if (hud.level !== this.cachedLevel) {
      this.cachedLevel = hud.level
      this.levelBadgeText.setText(`Lv. ${hud.level}`)
    }

    // 3. อัปเดต EXP & หนี้ติดลบ (ExpBar)
    if (hud.xp !== this.cachedXp || hud.xpNeeded !== this.cachedXpNeeded || hud.xpDebt !== this.cachedXpDebt) {
      this.cachedXp = hud.xp
      this.cachedXpNeeded = hud.xpNeeded
      this.cachedXpDebt = hud.xpDebt
      this.expBar.setValue(hud.xp, hud.xpNeeded, hud.xpDebt)
    }

    // 4. อัปเดตตัวนับ Wave
    if (hud.wave !== this.cachedWave || hud.totalWaves !== this.cachedTotalWaves) {
      this.cachedWave = hud.wave
      this.cachedTotalWaves = hud.totalWaves
      this.waveTitleText.setText(`WAVE ${hud.wave} / ${hud.totalWaves}`)
    }

    // 5. อัปเดตเวลานับถอยหลัง Wave
    const roundedSec = Math.ceil(hud.waveRemainingSec)
    if (roundedSec !== this.cachedRemainingSec) {
      this.cachedRemainingSec = roundedSec
      const mins = Math.floor(roundedSec / 60)
      const secs = roundedSec % 60
      const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      this.waveTimerText.setText(formatted)

      // เปลี่ยนสีแดงเตือนเมื่อใกล้หมดเวลา (<= 10 วินาที)
      if (roundedSec <= UI_PARAMS.HUD.WAVE_TRACKER.WARNING_THRESHOLD_SEC && roundedSec > 0) {
        this.waveTimerText.setColor(THEME_COLORS.TEXT_CRIMSON)
      } else {
        this.waveTimerText.setColor(THEME_COLORS.TEXT_PRIMARY)
      }
    }

    // 6. อัปเดตเงินในรอบการเล่น (Run Gold)
    if (hud.runGold !== this.cachedRunGold) {
      this.cachedRunGold = hud.runGold
      this.goldText.setText(`${hud.runGold}`)
    }

    // 7. อัปเดตแถบเลือดบอสขนาดยาว (Boss HP Bar)
    const runScene = this.scene.get(SceneKey.RUN) as import('../RunScene').RunScene | undefined
    const boss = runScene?.getActiveBoss()
    if (boss && boss.active && !boss.isDying) {
      if (!this.isBossBarVisible) {
        this.isBossBarVisible = true
        this.bossContainer.setVisible(true)
        this.bossNameText.setText(boss.enemyName || 'พญาเปรตวิญญาณแค้น (BOSS)')
      }
      if (boss.currentHp !== this.cachedBossHp || boss.maxHp !== this.cachedBossMaxHp) {
        this.cachedBossHp = boss.currentHp
        this.cachedBossMaxHp = boss.maxHp
        this.bossGhostBar.setValue(boss.currentHp, boss.maxHp)
      }
    } else {
      if (this.isBossBarVisible) {
        this.isBossBarVisible = false
        this.bossContainer.setVisible(false)
        this.cachedBossHp = -1
        this.cachedBossMaxHp = -1
      }
    }
  }
}

import Phaser from 'phaser'
import { SceneKey } from '../../app/sceneKeys'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { DISPLAY_PARAMS, UI_PARAMS, WORLD_PARAMS } from '../../core/parameters'
import { GameService } from '../../core/backend'
import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { PlayerEntity } from '../../gameplay/entities/PlayerEntity'
import { SkillSystem } from '../../gameplay/systems/SkillSystem'
import { TactileButton } from '../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'

export class RunScene extends Phaser.Scene {
  private characterId: number = 1
  private mapId: number = 1

  private player!: PlayerEntity
  private skillSystem!: SkillSystem
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasdKeys!: {
    W: Phaser.Input.Keyboard.Key
    A: Phaser.Input.Keyboard.Key
    S: Phaser.Input.Keyboard.Key
    D: Phaser.Input.Keyboard.Key
  }

  // Debug HUD elements
  private hudStatusText!: Phaser.GameObjects.Text
  private isDebugPhysics: boolean = false

  constructor() {
    super({ key: SceneKey.RUN })
  }

  init(data?: { characterId?: number; mapId?: number }): void {
    if (data?.characterId) this.characterId = data.characterId
    if (data?.mapId) this.mapId = data.mapId
  }

  create(): void {
    // 1. อ่านข้อมูลรอบการเล่นจาก GameService
    const sceneSetup = GameService.getSceneSetup()

    // 2. ปูพื้นแบบ 9x9 ด้วย grass_1.webp (ขนาด 1080x1080 px ต่อแผ่น)
    const worldWidth = WORLD_PARAMS.TOTAL_WIDTH
    const worldHeight = WORLD_PARAMS.TOTAL_HEIGHT

    // กำหนดขอบเขต World Physics & Camera
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight)
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight)

    // ปูพื้นด้วย TileSprite ขนาด 9x9 แผ่น
    const ground = this.add.tileSprite(
      worldWidth / 2,
      worldHeight / 2,
      worldWidth,
      worldHeight,
      TEXTURE_KEYS.MAP_GRASS_1
    )
    ground.setDepth(0)

    // 3. กำหนดจุดเกิดและสร้าง PlayerEntity (กล้าหาญ)
    const spawnX = sceneSetup?.spawnX ?? WORLD_PARAMS.DEFAULT_SPAWN_X
    const spawnY = sceneSetup?.spawnY ?? WORLD_PARAMS.DEFAULT_SPAWN_Y

    // มาร์กเกอร์แท่นอาคมจุดเกิด
    const spawnMarker = this.add.circle(
      spawnX,
      spawnY,
      WORLD_PARAMS.SPAWN_MARKER.RADIUS,
      THEME_COLORS.GOLD_BRIGHT,
      WORLD_PARAMS.SPAWN_MARKER.ALPHA
    )
    spawnMarker.setStrokeStyle(WORLD_PARAMS.SPAWN_MARKER.STROKE_THICKNESS, THEME_COLORS.GOLD_BASE)
    spawnMarker.setDepth(1)

    // สปอนตัวละครหลัก กล้าหาญ (ใช้ค่าคอนฟิกมาตรฐานตัวเดียวจาก HERO_PARAMS)
    this.player = new PlayerEntity(this, spawnX, spawnY)

    // เริ่มการทำงานระบบสกิล Visual (SkillSystem)
    this.skillSystem = new SkillSystem(this, this.player)

    // กล้องติดตามตัวละครอย่างนุ่มนวล
    this.cameras.main.startFollow(
      this.player,
      true,
      DISPLAY_PARAMS.CAMERA.LERP_X,
      DISPLAY_PARAMS.CAMERA.LERP_Y
    )

    // 4. แผงข้อความแจ้งสถานะและปุ่มทดสอบ (UI HUD ยึดติดหน้าจอ)
    this.createHudOverlay()

    // 5. ตั้งค่า Keyboard
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys()
      this.wasdKeys = this.input.keyboard.addKeys('W,A,S,D') as typeof this.wasdKeys

      // ปุ่ม [H]: ทดสอบโดนดาเมจปกติ (Normal Hit Red Flash)
      this.input.keyboard.on('keydown-H', () => {
        this.player.takeDamageFlash(false)
        this.flashNotification('🔥 โดนดาเมจปกติ! (Red Tint Flash 90ms)')
      })

      // ปุ่ม [C]: ทดสอบโดนดาเมจคริติคอล (Critical Hit White->Red Flash)
      this.input.keyboard.on('keydown-C', () => {
        this.player.takeDamageFlash(true)
        this.flashNotification('⚡ โดนคริติคอล! (White Flash 40ms -> Red Flash 80ms)')
      })

      // ปุ่ม [J] หรือ [Space]: ทดสอบกดโจมตีด้วยตนเอง (Manual Attack)
      this.input.keyboard.on('keydown-J', () => {
        this.skillSystem?.castSkill(1)
        this.flashNotification('👊 ชกหมัดพันยันต์! (Manual Strike: Skill ID 1)')
      })

      // ปุ่ม [T]: เปิด/ปิดระบบโจมตีอัตโนมัติ (Toggle Auto-Attack)
      this.input.keyboard.on('keydown-T', () => {
        const state = this.skillSystem?.toggleAutoAttack() ?? false
        this.flashNotification(state ? '⚡ เปิดการโจมตีอัตโนมัติ (Auto-Attack: ON)' : '🛑 ปิดการโจมตีอัตโนมัติ (Auto-Attack: OFF - กด J เพื่อชกเอง)')
      })

      // ปุ่ม [B]: เปิด/ปิดดูกรอบ Hitbox จริงอย่างปลอดภัย
      this.input.keyboard.on('keydown-B', () => {
        this.isDebugPhysics = !this.isDebugPhysics
        if (this.isDebugPhysics) {
          if (!this.physics.world.debugGraphic) {
            this.physics.world.createDebugGraphic()
          }
          this.physics.world.drawDebug = true
          this.physics.world.debugGraphic?.setVisible(true)
        } else {
          this.physics.world.drawDebug = false
          if (this.physics.world.debugGraphic) {
            this.physics.world.debugGraphic.clear()
            this.physics.world.debugGraphic.setVisible(false)
          }
        }
        this.flashNotification(this.isDebugPhysics ? '🟩 เปิดแสดง Hitbox (สังเกต: ครอบเฉพาะตัวจริง ไม่ใช่ขอบ 1080p)' : '⬛ ปิดแสดง Hitbox')
      })

      // คลิกเมาส์ / จิ้มจอ: ชกหมัดตามทิศทางที่ชี้ 360 องศา (ทดสอบหมัดซ้าย/ขวาเอื้อมข้ามฝั่ง)
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
        this.skillSystem?.castSkill(1, worldPoint.x, worldPoint.y)
      })
    }
  }

  private createHudOverlay(): void {
    const hudContainer = this.add.container(0, 0)
    hudContainer.setScrollFactor(0)
    hudContainer.setDepth(UI_PARAMS.RUN_HUD.DEPTH)

    const hudParams = UI_PARAMS.RUN_HUD

    // Background panel
    const infoPanel = this.add.rectangle(
      DISPLAY_PARAMS.CENTER_X,
      hudParams.INFO_PANEL.Y,
      hudParams.INFO_PANEL.WIDTH,
      hudParams.INFO_PANEL.HEIGHT,
      THEME_COLORS.PANEL_BG,
      hudParams.INFO_PANEL.ALPHA
    )
    infoPanel.setStrokeStyle(hudParams.INFO_PANEL.STROKE_WIDTH, THEME_COLORS.GOLD_BASE)
    hudContainer.add(infoPanel)

    // Title
    const infoTitle = this.add.text(
      DISPLAY_PARAMS.CENTER_X,
      hudParams.TEXT_Y.TITLE,
      `⚡ เฟส 3: ระบบสกิล & อาวุธหมัดอาคม (Skills & Projectile System) [Auto / Manual Attack]`,
      { ...TYPOGRAPHY.HEADER, fontSize: '22px', color: THEME_COLORS.TEXT_GOLD }
    ).setOrigin(0.5)
    hudContainer.add(infoTitle)

    // Keybindings Guide
    const guideText = this.add.text(
      DISPLAY_PARAMS.CENTER_X,
      hudParams.TEXT_Y.GUIDE,
      '[WASD] เดิน | [คลิกเมาส์/J] ชก 360° (สลับซ้าย-ขวา) | [T] เปิด/ปิดออโต้ | [B] ดู Hitbox',
      { ...TYPOGRAPHY.BODY, fontSize: '15px', color: THEME_COLORS.TEXT_PRIMARY }
    ).setOrigin(0.5)
    hudContainer.add(guideText)

    // Real-time status text
    this.hudStatusText = this.add.text(
      DISPLAY_PARAMS.CENTER_X,
      hudParams.TEXT_Y.STATUS,
      'พิกัด: (0, 0) | แอนิเมชัน: klahan_idle | โจมตีออโต้: เปิด | Hitbox: ซ่อนอยู่',
      TYPOGRAPHY.BODY_MUTED
    ).setOrigin(0.5)
    hudContainer.add(this.hudStatusText)

    // ปุ่มกลับสู่เมนูหลัก (มุมบนขวา)
    const backBtn = new TactileButton(
      this,
      DISPLAY_PARAMS.GAME_WIDTH - hudParams.BACK_BUTTON.OFFSET_RIGHT,
      hudParams.BACK_BUTTON.Y,
      'กลับเมนูหลัก',
      () => {
        SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
      },
      {
        width: hudParams.BACK_BUTTON.WIDTH,
        height: hudParams.BACK_BUTTON.HEIGHT,
        borderColor: THEME_COLORS.PANEL_BORDER,
      }
    )
    backBtn.setScrollFactor(0)
    backBtn.setDepth(UI_PARAMS.RUN_HUD.DEPTH + 1)
  }

  private flashNotification(msg: string): void {
    const notifParams = UI_PARAMS.RUN_HUD.NOTIFICATION
    const notifyText = this.add.text(DISPLAY_PARAMS.CENTER_X, notifParams.SPAWN_Y, msg, {
      ...TYPOGRAPHY.HEADER,
      fontSize: '20px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2000)

    this.tweens.add({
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

  update(_time: number, delta: number): void {
    if (!this.player) return

    // 1. ตรวจสอบการกดปุ่มทิศทาง
    let inputX = 0
    let inputY = 0

    if (this.cursors?.left?.isDown || this.wasdKeys?.A?.isDown) {
      inputX -= 1
    }
    if (this.cursors?.right?.isDown || this.wasdKeys?.D?.isDown) {
      inputX += 1
    }
    if (this.cursors?.up?.isDown || this.wasdKeys?.W?.isDown) {
      inputY -= 1
    }
    if (this.cursors?.down?.isDown || this.wasdKeys?.S?.isDown) {
      inputY += 1
    }

    // 2. ส่งให้ PlayerEntity ควบคุมการเดินและแอนิเมชัน
    this.player.handleMovement(inputX, inputY)

    // 3. อัปเดตระบบสกิล Visual และกระสุน
    this.skillSystem?.update(delta)

    // 3. อัปเดตข้อมูล Debug HUD
    if (this.hudStatusText) {
      const px = Math.round(this.player.x)
      const py = Math.round(this.player.y)
      const currentAnim = this.player.anims.currentAnim?.key ?? 'none'
      const facing = this.player.flipX ? 'ขวา ▶' : 'ซ้าย ◀'
      const hitboxStatus = this.isDebugPhysics ? '🟩 เปิด' : '⬛ ปิด'
      const autoStatus = this.skillSystem?.isAutoAttackEnabled ? '⚡ ออโต้: เปิด' : '🛑 ออโต้: ปิด (กด J ตีเอง)'
      this.hudStatusText.setText(
        `พิกัด: (${px}, ${py}) | หัน: ${facing} | ท่า: ${currentAnim} | ${autoStatus} | Hitbox: ${hitboxStatus}`
      )
    }
  }
}

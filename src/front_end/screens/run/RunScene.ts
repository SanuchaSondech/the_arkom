import Phaser from 'phaser'
import { SceneKey } from '../../app/sceneKeys'
import { GameService } from '../../core/backend'
import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { TactileButton } from '../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'

export class RunScene extends Phaser.Scene {
  private characterId: number = 1
  private mapId: number = 1
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasdKeys!: {
    W: Phaser.Input.Keyboard.Key
    A: Phaser.Input.Keyboard.Key
    S: Phaser.Input.Keyboard.Key
    D: Phaser.Input.Keyboard.Key
  }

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
    const tileSize = 1080
    const gridCols = 9
    const gridRows = 9
    const worldWidth = tileSize * gridCols // 9720 px
    const worldHeight = tileSize * gridRows // 9720 px

    // กำหนดขอบเขต World Physics & Camera
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight)
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight)

    // ปูพื้นด้วย TileSprite ขนาด 9x9 แผ่น
    const ground = this.add.tileSprite(
      worldWidth / 2,
      worldHeight / 2,
      worldWidth,
      worldHeight,
      'grass_1'
    )
    ground.setDepth(0)

    // ตั้งกล้องไว้กึ่งกลางแผนที่ 9x9
    const spawnX = sceneSetup?.spawnX ?? worldWidth / 2
    const spawnY = sceneSetup?.spawnY ?? worldHeight / 2
    this.cameras.main.centerOn(spawnX, spawnY)

    // 3. จุดมาร์กเกอร์จำลองตำแหน่งเกิดผู้เล่น (มีแสงเรือง)
    const spawnMarker = this.add.circle(spawnX, spawnY, 40, THEME_COLORS.GOLD_BRIGHT, 0.4)
    spawnMarker.setStrokeStyle(3, THEME_COLORS.GOLD_BASE)
    this.add.circle(spawnX, spawnY, 15, THEME_COLORS.GOLD_BRIGHT, 0.9)

    // 4. แผงข้อความแจ้งสถานะ Phase 1 (UI HUD ชั่วคราว ยึดติดหน้าจอ)
    const hudContainer = this.add.container(0, 0)
    hudContainer.setScrollFactor(0) // ยึดกับจอ ไม่เลื่อนตามกล้อง
    hudContainer.setDepth(1000)

    const infoPanel = this.add.rectangle(1920 / 2, 80, 1100, 110, THEME_COLORS.PANEL_BG, 0.9)
    infoPanel.setStrokeStyle(2, THEME_COLORS.GOLD_BASE)
    hudContainer.add(infoPanel)

    const infoTitle = this.add.text(
      1920 / 2,
      55,
      `เข้าสู่แดนอาคมสำเร็จ! [หมอผี ID: ${this.characterId} | แผนที่ ID: ${this.mapId}]`,
      { ...TYPOGRAPHY.HEADER, fontSize: '24px', color: THEME_COLORS.TEXT_GOLD }
    ).setOrigin(0.5)
    hudContainer.add(infoTitle)

    const guideText = this.add.text(
      1920 / 2,
      95,
      'พื้นหลัง: ตาราง 9x9 (แผ่นละ 1080px) | ใช้ WASD หรือลูกศรเพื่อเลื่อนกล้องสำรวจสนามรบ',
      TYPOGRAPHY.BODY_MUTED
    ).setOrigin(0.5)
    hudContainer.add(guideText)

    // 5. ปุ่มกลับสู่เมนูหลัก (มุมบนขวา)
    const backBtn = new TactileButton(
      this,
      1920 - 160,
      80,
      'กลับเมนูหลัก',
      () => {
        SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
      },
      { width: 220, height: 50, borderColor: THEME_COLORS.PANEL_BORDER }
    )
    backBtn.setScrollFactor(0)
    backBtn.setDepth(1001)

    // 6. ตั้งค่า Keyboard สำหรับเลื่อนกล้องใน Phase 1
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys()
      this.wasdKeys = this.input.keyboard.addKeys('W,A,S,D') as typeof this.wasdKeys
    }
  }

  update(_time: number, delta: number): void {
    // เลื่อนกล้องสำรวจสนามรบ 9x9 ใน Phase 1
    const cameraSpeed = (1200 * delta) / 1000

    if (this.cursors?.left.isDown || this.wasdKeys?.A.isDown) {
      this.cameras.main.scrollX -= cameraSpeed
    }
    if (this.cursors?.right.isDown || this.wasdKeys?.D.isDown) {
      this.cameras.main.scrollX += cameraSpeed
    }
    if (this.cursors?.up.isDown || this.wasdKeys?.W.isDown) {
      this.cameras.main.scrollY -= cameraSpeed
    }
    if (this.cursors?.down.isDown || this.wasdKeys?.S.isDown) {
      this.cameras.main.scrollY += cameraSpeed
    }
  }
}

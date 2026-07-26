import { SaveService } from '../../../back_end/services'
import { MasterDataManager, GameSessionManager } from '../../../data_base/database_services'
import { GamePhase } from '../../../types'
import { HUD } from '../../ui/hud/HUD'
import { UIButton } from '../../ui/components/UIButton'

export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle
  private hud!: HUD

  private mapWidth: number = 2000
  private mapHeight: number = 2000

  constructor() {
    super({ key: 'GameScene' })
  }

  create(): void {
    if (!GameSessionManager.isSessionActive()) {
      console.warn('⚠️ [GameScene] No active session found. Redirecting to MainMenuScene...')
      this.scene.start('MainMenuScene')
      return
    }

    const mapId = GameSessionManager.getSelectedMapId()
    const mapData = MasterDataManager.getMap(mapId)

    this.mapWidth = mapData ? mapData.width : 2000
    this.mapHeight = mapData ? mapData.height : 2000

    this.physics.world.setBounds(0, 0, this.mapWidth, this.mapHeight)

    if (this.textures.exists('map-test')) {
      this.add.tileSprite(0, 0, this.mapWidth, this.mapHeight, 'map-test').setOrigin(0, 0)
    } else {
      this.add.rectangle(0, 0, this.mapWidth, this.mapHeight, 0x2c3e50).setOrigin(0, 0)
    }

    this.add.rectangle(0, 0, this.mapWidth, this.mapHeight)
      .setOrigin(0, 0)
      .setStrokeStyle(4, 0xe74c3c)

    const savedPos = GameSessionManager.getPlayerPosition()
    const spawnX = savedPos.x > 0 ? savedPos.x : this.mapWidth / 2
    const spawnY = savedPos.y > 0 ? savedPos.y : this.mapHeight / 2

    this.player = this.add.rectangle(spawnX, spawnY, 32, 32, 0xf1c40f) as any
    this.physics.add.existing(this.player)

    const playerBody = this.player.body as Phaser.Physics.Arcade.Body
    playerBody.setCollideWorldBounds(true)

    const camera = this.cameras.main
    camera.setBounds(0, 0, this.mapWidth, this.mapHeight)
    camera.startFollow(this.player, true, 0.1, 0.1)

    this.hud = new HUD(this, () => this.handlePause())
    this.hud.updateHP(GameSessionManager.getPlayerHp(), 100)
    this.hud.updateWave(GameSessionManager.getCurrentWave())

    console.log(`⚔️ [GameScene] Gameplay started (Map ID ${mapId}, ${this.mapWidth}x${this.mapHeight})`)
  }

  update(): void {
    if (!this.player) return
    GameSessionManager.setPlayerPosition(this.player.x, this.player.y)
  }

  private handlePause(): void {
    SaveService.saveCheckpoint()

    this.scene.pause()

    const width = this.cameras.main.width
    const height = this.cameras.main.height

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7)
      .setScrollFactor(0)

    const titleText = this.add.text(width / 2, height / 2 - 80, 'พักเกม (PAUSED)', {
      fontSize: '32px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5).setScrollFactor(0)

    const resumeBtn = new UIButton(this, {
      x: width / 2,
      y: height / 2,
      width: 200,
      height: 45,
      text: '▶️ เล่นต่อ',
      backgroundColor: 0x27ae60,
      onClick: () => {
        overlay.destroy()
        titleText.destroy()
        resumeBtn.destroy()
        exitBtn.destroy()
        this.scene.resume()
      },
    }).setScrollFactor(0)

    const exitBtn = new UIButton(this, {
      x: width / 2,
      y: height / 2 + 65,
      width: 200,
      height: 45,
      text: '🚪 บันทึกและออก',
      backgroundColor: 0xc0392b,
      onClick: () => {
        SaveService.changePhaseAndSave(GamePhase.MAIN_MENU)
        this.scene.stop()
        this.scene.start('MainMenuScene')
      },
    }).setScrollFactor(0)
  }
}

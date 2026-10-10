import Phaser from 'phaser'
import { SceneKey } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { DISPLAY_PARAMS, WORLD_PARAMS } from '../../core/parameters'
import { GameService, ChestType } from '../../../back_end/services'
import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { InputManager } from '../../core/input'
import { PlayerEntity } from '../../gameplay/entities'
import { SkillSystem, SpawnSystem, CombatSystem } from '../../gameplay/systems'
import { SKILL_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { RunOverlayView } from './views'

/**
 * RunScene — ฉากต่อสู้หลัก (Gameplay Arena)
 * ทำหน้าที่เป็น Coordinator ตามมาตรฐานสถาปัตยกรรม:
 * 1. รับ Input ผ่าน InputManager
 * 2. สั่ง PlayerEntity, SkillSystem, SpawnSystem และ CombatSystem อัปเดตตรรกะในโลก
 * 3. ส่งข้อมูลสถานะให้ RunOverlayView นำไปแสดงผล
 * ไม่มีฟังก์ชันท่อผ่านซ้ำซ้อน และปราศจาก Heap Allocations ใน update loop
 */
export class RunScene extends Phaser.Scene {
  private characterId: number = 1
  private mapId: number = 1

  private player!: PlayerEntity
  private skillSystem!: SkillSystem
  private spawnSystem!: SpawnSystem
  private combatSystem!: CombatSystem
  private inputManager!: InputManager
  private overlayView!: RunOverlayView
  private isDebugPhysics: boolean = false
  private autoTargetCoords = { x: 0, y: 0 }

  constructor() {
    super({ key: SceneKey.RUN })
  }


  init(data?: { characterId?: number; mapId?: number }): void {
    if (data?.characterId) this.characterId = data.characterId
    if (data?.mapId) this.mapId = data.mapId
  }

  create(): void {
    const sceneSetup = GameService.getSceneSetup()

    // 1. กำหนดขอบเขตแผนที่ และปูพื้นด้วย TileSprite 9x9 (1080x1080 px)
    const worldWidth = WORLD_PARAMS.TOTAL_WIDTH
    const worldHeight = WORLD_PARAMS.TOTAL_HEIGHT
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight)

    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight)

    const ground = this.add.tileSprite(
      worldWidth / 2,
      worldHeight / 2,
      worldWidth,
      worldHeight,
      TEXTURE_KEYS.MAP_GRASS_1
    )
    ground.setDepth(0)

    // 2. มาร์กเกอร์แท่นอาคมจุดเกิด
    const spawnX = sceneSetup?.spawnX ?? WORLD_PARAMS.DEFAULT_SPAWN_X
    const spawnY = sceneSetup?.spawnY ?? WORLD_PARAMS.DEFAULT_SPAWN_Y

    const spawnMarker = this.add.circle(
      spawnX,
      spawnY,
      WORLD_PARAMS.SPAWN_MARKER.RADIUS,
      THEME_COLORS.GOLD_BRIGHT,
      WORLD_PARAMS.SPAWN_MARKER.ALPHA
    )
    spawnMarker.setStrokeStyle(WORLD_PARAMS.SPAWN_MARKER.STROKE_THICKNESS, THEME_COLORS.GOLD_BASE)
    spawnMarker.setDepth(1)

    // 3. สปอนตัวละครหลัก กล้าหาญ (PlayerEntity)
    this.player = new PlayerEntity(this, spawnX, spawnY)

    // 4. เริ่มต้นระบบสกิลภาพและกระสุน (SkillSystem)
    this.skillSystem = new SkillSystem(this, this.player)

    // 5. เริ่มต้นระบบการเกิดของฝูงผี (SpawnSystem)
    this.spawnSystem = new SpawnSystem(this, this.player)

    // 6. เริ่มต้นระบบคำนวณการชนและการต่อสู้ (CombatSystem)
    this.combatSystem = new CombatSystem(
      this,
      this.player,
      this.skillSystem.fistPool,
      this.spawnSystem.enemyPool
    )

    // เชื่อมต่อการล็อกเป้าหมายอัตโนมัติสำหรับ Auto-Attack
    const maxRadialRangeSq = SKILL_PARAMS.MELEE_FIST.RADIAL_RANGE * SKILL_PARAMS.MELEE_FIST.RADIAL_RANGE
    this.skillSystem.setTargetProvider(() => {
      const found = this.spawnSystem.findNearestEnemyCoords(
        this.player.hitboxCenterX,
        this.player.hitboxCenterY,
        maxRadialRangeSq,
        this.autoTargetCoords
      )
      return found ? this.autoTargetCoords : null
    })

    // 7. กล้องติดตามตัวละครแบบนุ่มนวล
    this.cameras.main.startFollow(
      this.player,
      true,
      DISPLAY_PARAMS.CAMERA.LERP_X,
      DISPLAY_PARAMS.CAMERA.LERP_Y
    )

    // 8. ติดตั้งแผงควบคุม UI Overlay (View แยกเลเยอร์)
    this.overlayView = new RunOverlayView(
      this,
      () => {
        SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
      },
      () => {
        const isEnabled = this.spawnSystem.toggleSpawning()
        this.overlayView.showNotification(
          isEnabled
            ? '🌊 เดินเวลา Wave ต่อเนื่อง (Wave: ON)'
            : '🛑 หยุดเวลา Wave และการสปอน (Wave: PAUSED)'
        )
        return isEnabled
      },
      () => {
        const spawned = this.spawnSystem.spawnTestEnemy()
        if (spawned) {
          this.overlayView.showNotification(
            `👻 สปอน: ${spawned.animPrefix} (เลือด: ${spawned.currentHp}/${spawned.maxHp})`
          )
        }
      }
    )

    // 9. ติดตั้งระบบรับ Input รวมศูนย์ (InputManager)
    this.inputManager = new InputManager(this)

    // 10. เริ่มต้นฉาก HUD ควบคู่กัน (Parallel In-Game HUD บนกล้องแยก)
    this.scene.launch(SceneKey.HUD)

    // 11. ดักฟัง Event เลเวลอัป เพื่อหยุดเกมและเปิด LevelUpModal
    this.events.on('LEVEL_UP', (data?: { pendingLevels?: number }) => {
      this.openLevelUpModal(data?.pendingLevels ?? 1)
    })

    // 12. ดักฟัง Event เปิดหีบสมบัติบอส
    this.events.on('OPEN_BOSS_CHEST', () => {
      this.openChestModal(ChestType.BOSS)
    })

    // 13. ดักฟัง Event ผู้เล่นตาย (Game Over)
    this.events.on('PLAYER_DIED', () => {
      this.handleGameOver()
    })

    // ล้าง Event Listeners เมื่อฉากปิดตัวลง
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off('LEVEL_UP')
      this.events.off('OPEN_BOSS_CHEST')
      this.events.off('PLAYER_DIED')
      this.scene.stop(SceneKey.HUD)
      this.scene.stop(SceneKey.LEVEL_UP)
      this.scene.stop(SceneKey.CHEST)
      this.scene.stop(SceneKey.PAUSE)
      this.inputManager.destroy()
      this.skillSystem.destroy()
      this.spawnSystem.destroy()
      this.combatSystem.destroy()
    })
  }

  /**
   * หยุดเกมชั่วคราวและเปิดหน้าต่าง LevelUpModal
   */
  public openLevelUpModal(pendingLevels: number = 1): void {
    this.scene.pause(SceneKey.RUN)
    this.scene.launch(SceneKey.LEVEL_UP, { pendingLevels })
    this.overlayView.showNotification('✦ สำเร็จวิชาอาคม! (LEVEL UP!) ✦')
  }

  /**
   * หยุดเกมชั่วคราวและเปิดหน้าต่าง ChestModal รับวัตถุมงคล
   */
  public openChestModal(chestType: ChestType = ChestType.BOSS): void {
    this.scene.pause(SceneKey.RUN)
    this.scene.launch(SceneKey.CHEST, { chestType })
    this.overlayView.showNotification('✦ ปราบมารสำเร็จ! ได้รับหีบสมบัติบอส ✦')
  }

  /**
   * หยุดเกมชั่วคราวและเปิดหน้าต่างพักเกม (Pause Modal)
   */
  public openPauseModal(): void {
    this.scene.pause(SceneKey.RUN)
    this.scene.launch(SceneKey.PAUSE)
  }

  /**
   * จัดการเมื่อผู้เล่นตาย (Game Over)
   */
  public handleGameOver(): void {
    this.scene.pause(SceneKey.RUN)
    this.scene.stop(SceneKey.HUD)
    this.scene.stop(SceneKey.CHEST)
    this.scene.stop(SceneKey.LEVEL_UP)
    this.scene.stop(SceneKey.PAUSE)
    this.scene.start(SceneKey.RESULT, { isWin: false })
  }

  /**
   * คืน Entity บอสที่กำลังต่อสู้ในฉาก
   */
  public getActiveBoss(): import('../../gameplay/entities/EnemyEntity').EnemyEntity | null {
    return this.spawnSystem ? this.spawnSystem.getActiveBoss() : null
  }

  private toggleHitboxDebug(): void {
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
    this.overlayView.showNotification(
      this.isDebugPhysics ? '🟩 เปิดแสดง Hitbox (ครอบเฉพาะตัวจริง)' : '⬛ ปิดแสดง Hitbox'
    )
  }

  update(_time: number, delta: number): void {
    if (!this.player) return

    const deltaSec = delta / 1000

    // 1. เดินเวลาฟื้นฟูเลือดและบันทึกพิกัดผู้เล่นลง Session
    GameService.tickPlayer(deltaSec)
    GameService.savePlayerPosition(this.player.x, this.player.y)

    // 2. ดึงสถานะ Input รวมจาก InputManager (Zero-GC Reused Object)
    const input = this.inputManager.poll()

    // 3. เคลื่อนที่ตัวละคร
    this.player.handleMovement(input.moveX, input.moveY)

    // 4. Action: ชกเอง (ปุ่ม J หรือ Space)
    if (input.isAttackPressed) {
      this.skillSystem.castSkill(1)
      this.overlayView.showNotification('👊 ชกหมัดพันยันต์! (Manual Strike: Skill ID 1)')
    }

    // 5. Action: ชกตามทิศทางเมาส์/สัมผัสจอ 360 องศา
    if (input.isPointerDown && input.pointerWorldX !== undefined && input.pointerWorldY !== undefined) {
      this.skillSystem.castSkill(1, input.pointerWorldX, input.pointerWorldY)
    }

    // 6. Action: เปิด/ปิดระบบ Auto-Attack (ปุ่ม T)
    if (input.isToggleAutoAttackPressed) {
      const state = this.skillSystem.toggleAutoAttack()
      this.overlayView.showNotification(
        state
          ? '⚡ เปิดการโจมตีอัตโนมัติ (Auto-Attack: ON)'
          : '🛑 ปิดการโจมตีอัตโนมัติ (Auto-Attack: OFF - กด J เพื่อชกเอง)'
      )
    }

    // 7. Action: เปิด/ปิดเวฟ (ปุ่ม K)
    if (input.isToggleWavePressed) {
      const isEnabled = this.spawnSystem.toggleSpawning()
      this.overlayView.setWaveButtonState(isEnabled)
      this.overlayView.showNotification(
        isEnabled
          ? '🌊 เดินเวลา Wave ต่อเนื่อง (Wave: ON)'
          : '🛑 หยุดเวลา Wave และการสปอน (Wave: PAUSED)'
      )
    }

    // 8. Action: สปอนศัตรูทดสอบ (ปุ่ม N)
    if (input.isSpawnEnemyPressed) {
      const spawned = this.spawnSystem.spawnTestEnemy()
      if (spawned) {
        this.overlayView.showNotification(
          `👻 สปอน: ${spawned.animPrefix} (เลือด: ${spawned.currentHp}/${spawned.maxHp})`
        )
      }
    }

    // 9. Action: เปิด/ปิดแสดงกรอบ Hitbox จริง (ปุ่ม B)
    if (input.isDebugHitboxPressed) {
      this.toggleHitboxDebug()
    }

    // 10. Action: ทดสอบรับดาเมจ (ปุ่ม H, C)
    if (input.isDebugNormalHitPressed) {
      this.player.takeDamageFlash(false)
      this.overlayView.showNotification('🔥 โดนดาเมจปกติ! (Red Tint Flash 90ms)')
    }
    if (input.isDebugCritHitPressed) {
      this.player.takeDamageFlash(true)
      this.overlayView.showNotification('⚡ โดนคริติคอล! (White Flash 40ms -> Red Flash 80ms)')
    }

    // 11. Action: ทดสอบเปิดหน้าต่างเลเวลอัปทันที (ปุ่ม U)
    if (input.isDebugLevelUpPressed) {
      this.openLevelUpModal(1)
    }

    // 12. อัปเดตระบบเกมเพลย์ตามลำดับ (120 FPS Zero-GC)
    this.skillSystem.update(delta)
    this.spawnSystem.update(delta)
    this.combatSystem.update(delta)

    // 12. ซิงค์ข้อมูลสถานะดีบักแถบล่าง
    const aliveEnemies = this.spawnSystem.enemyPool.getAliveCount()
    const autoStatus = this.skillSystem.isAutoAttackEnabled ? '⚡ ออโต้: เปิด' : '🛑 ออโต้: ปิด'
    const waveStatus = this.spawnSystem.isSpawningEnabled ? '🌊 เวฟ: เดิน' : '🛑 เวฟ: หยุด'
    const hitboxStatus = this.isDebugPhysics ? '🟩 เปิด' : '⬛ ปิด'

    this.overlayView.updateStatus(
      `${waveStatus} | ผีบนจอ: ${aliveEnemies} ตัว | ${autoStatus} | กล่องชน: ${hitboxStatus}`
    )
  }
}



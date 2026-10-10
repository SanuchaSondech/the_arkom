import Phaser from 'phaser'
import type { SpawnPlanState } from '../../../types'
import { WaveService, WaveEventType } from '../../../back_end/services'
import { ENEMY_PARAMS, WORLD_PARAMS } from '../../core/parameters'
import { PlayerEntity } from '../entities/PlayerEntity'
import { EnemyEntity } from '../entities/EnemyEntity'
import { EnemyPool } from '../pools/EnemyPool'

export class SpawnSystem {
  public readonly enemyPool: EnemyPool
  private scene: Phaser.Scene
  private player: PlayerEntity
  private activeBoss: EnemyEntity | null = null

  private currentWaveNumber: number = 0
  private spawnPlans: SpawnPlanState[] = []
  public isSpawningEnabled: boolean = true
  private testEnemyCycle: number = 4

  constructor(scene: Phaser.Scene, player: PlayerEntity) {
    this.scene = scene
    this.player = player
    this.enemyPool = new EnemyPool(scene)

    this.initWaveSpawnPlan()
  }

  /**
   * คืน Entity บอสที่กำลังต่อสู้และยังมีชีวิตอยู่
   */
  public getActiveBoss(): EnemyEntity | null {
    if (this.activeBoss && this.activeBoss.active && !this.activeBoss.isDying) {
      return this.activeBoss
    }
    return null
  }

  /**
   * เปิด/ปิดการเดินเวลา Wave และการสปอนอัตโนมัติ
   */
  public toggleSpawning(): boolean {
    this.isSpawningEnabled = !this.isSpawningEnabled
    return this.isSpawningEnabled
  }

  /**
   * สปอนศัตรูทดสอบทันทีใกล้ตัวผู้เล่น (วนชนิด 1: พราย -> 2: กระหัง -> 3: ปอบ -> 4: ควายธนู)
   */
  public spawnTestEnemy(enemyId?: number): import('../entities/EnemyEntity').EnemyEntity | null {
    const targetId = enemyId ?? this.testEnemyCycle
    this.testEnemyCycle = (this.testEnemyCycle % 4) + 1

    const angle = Math.random() * Math.PI * 2
    const dist = ENEMY_PARAMS.SPAWN.TEST_DISTANCE
    const pad = ENEMY_PARAMS.SPAWN.TEST_BOUNDS_PADDING
    const spawnX = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * dist, pad, WORLD_PARAMS.TOTAL_WIDTH - pad)
    const spawnY = Phaser.Math.Clamp(this.player.y + Math.sin(angle) * dist, pad, WORLD_PARAMS.TOTAL_HEIGHT - pad)

    return this.enemyPool.spawn(spawnX, spawnY, targetId)
  }

  /**
   * โหลดแผนการสปอนประจำ Wave ปัจจุบันจาก WaveService
   */
  private initWaveSpawnPlan(): void {
    this.currentWaveNumber = WaveService.getCurrentWave()
    const backendPlans = WaveService.getSpawnPlan(this.currentWaveNumber)

    this.spawnPlans.length = 0
    for (let i = 0; i < backendPlans.length; i++) {
      const p = backendPlans[i]
      this.spawnPlans.push({
        enemyId: p.enemyId,
        intervalSec: p.intervalSec,
        maxOnScreen: p.maxOnScreen,
        timer: Math.random() * p.intervalSec, // เหลื่อมเวลาเล็กน้อย ไม่ให้โผล่พร้อมกันหมดในเฟรมแรก
      })
    }

    // แผนสำรองกรณีแผนจากฐานข้อมูลยังไม่พร้อม ให้ปล่อยลูกน้องชุดแรกทันที
    if (this.spawnPlans.length === 0) {
      this.spawnPlans.push({
        enemyId: 1,
        intervalSec: 1.2,
        maxOnScreen: 25,
        timer: 1.0,
      })
    }
  }

  /**
   * อัปเดตลูปการสปอนทุกเฟรม (Zero-GC)
   */
  public update(deltaMs: number): void {
    if (this.isSpawningEnabled) {
      const deltaSec = deltaMs / 1000
      const aliveMinions = this.enemyPool.getAliveCount()

      // 1. ส่ง Tick ไปยัง WaveService ของ Back-End
      const tickResult = WaveService.tick(deltaSec, aliveMinions)

      // ตรวจสอบการเปลี่ยน Wave
      if (tickResult.waveNumber !== this.currentWaveNumber) {
        this.initWaveSpawnPlan()
      }


    // 2. จัดการเหตุการณ์จาก Back-End (Events)
    for (let i = 0; i < tickResult.events.length; i++) {
      const evt = tickResult.events[i]
      switch (evt.type) {
        case WaveEventType.SPAWN_ELITE:
          if (evt.enemy) {
            this.spawnEnemyAtRandomPos(evt.enemy.id)
          }
          break

        case WaveEventType.CLEAR_MINIONS:
          this.enemyPool.clear()
          break

        case WaveEventType.SPAWN_BOSS:
          if (evt.enemy) {
            // สปอนบอสให้อยู่เหนือผู้เล่นตามระยะที่กำหนดในพารามิเตอร์
            const bossX = this.player.x
            const bossY = this.player.y + ENEMY_PARAMS.BOSS.SPAWN_OFFSET_Y
            this.activeBoss = this.enemyPool.spawn(bossX, bossY, evt.enemy.id)
            if (this.activeBoss) {
              this.scene.events.emit('BOSS_SPAWNED', this.activeBoss)
            }
          }
          break

        case WaveEventType.OPEN_BOSS_CHEST:
          this.scene.events.emit('OPEN_BOSS_CHEST')
          break

        case WaveEventType.WAVE_COMPLETED:
          WaveService.advanceWave()
          this.initWaveSpawnPlan()
          break

        default:
          break
      }
    }

      // 3. สปอนลูกน้องตามแผนในเฟส SPAWNING
      if (tickResult.phase === 'SPAWNING') {
        this.tickSpawnPlans(deltaSec, tickResult.spawnIntervalScale)
      }
    }

    // 4. อัปเดตตำแหน่งและการเคลื่อนที่ของศัตรูทั้งหมดในฉาก
    this.enemyPool.update(deltaMs, this.player.x, this.player.y)
  }


  /**
   * ตรวจสอบเวลาสปอนศัตรูแต่ละชนิดตาม Interval และตัวคูณ Scale
   * Zero Allocation
   */
  private tickSpawnPlans(deltaSec: number, spawnIntervalScale: number): void {
    for (let i = 0; i < this.spawnPlans.length; i++) {
      const plan = this.spawnPlans[i]
      plan.timer += deltaSec

      // ช่วงเวลาสปอนจริง = intervalSec * spawnIntervalScale
      const actualInterval = plan.intervalSec * spawnIntervalScale

      if (plan.timer >= actualInterval) {
        plan.timer = 0

        // ตรวจสอบว่าศัตรูชนิดนี้บนจอเกินโควตา maxOnScreen หรือยัง
        const currentAlive = this.enemyPool.getAliveCountByEnemyId(plan.enemyId)
        if (currentAlive < plan.maxOnScreen) {
          this.spawnEnemyAtRandomPos(plan.enemyId)
        }
      }
    }
  }

  /**
   * คำนวณพิกัดสปอนนอกจอรอบตัวผู้เล่น (360 องศา) ภายในขอบเขตแผนที่
   */
  private spawnEnemyAtRandomPos(enemyId: number): void {
    const p = ENEMY_PARAMS.SPAWN
    const angle = Math.random() * Math.PI * 2
    const dist = Phaser.Math.Between(p.DISTANCE_MIN, p.DISTANCE_MAX)

    let spawnX = this.player.x + Math.cos(angle) * dist
    let spawnY = this.player.y + Math.sin(angle) * dist

    // จำกัดขอบเขตให้อยู่ในแผนที่เสมอ
    const minX = p.BOUNDS_PADDING
    const maxX = WORLD_PARAMS.TOTAL_WIDTH - p.BOUNDS_PADDING
    const minY = p.BOUNDS_PADDING
    const maxY = WORLD_PARAMS.TOTAL_HEIGHT - p.BOUNDS_PADDING

    spawnX = Phaser.Math.Clamp(spawnX, minX, maxX)
    spawnY = Phaser.Math.Clamp(spawnY, minY, maxY)

    this.enemyPool.spawn(spawnX, spawnY, enemyId)
  }

  /**
   * คืนศัตรูที่อยู่ใกล้ผู้เล่นที่สุด สำหรับให้ระบบ Auto-Attack ล็อกเป้า (Zero-GC)
   */
  public findNearestEnemyCoords(
    fromX: number,
    fromY: number,
    maxRangeSq: number,
    outCoords: { x: number; y: number }
  ): boolean {
    let nearestDistSq = maxRangeSq
    let found = false
    const entities = this.enemyPool.getEntities()

    for (let i = 0; i < entities.length; i++) {
      const enemy = entities[i]
      if (enemy.active && !enemy.isDying) {
        const dSq = Phaser.Math.Distance.Squared(fromX, fromY, enemy.x, enemy.y)
        if (dSq < nearestDistSq) {
          nearestDistSq = dSq
          outCoords.x = enemy.x
          outCoords.y = enemy.y
          found = true
        }
      }
    }

    return found
  }

  /**
   * ล้างทรัพยากรเมื่อปิดฉาก
   */
  public destroy(): void {
    this.enemyPool.clear()
  }
}

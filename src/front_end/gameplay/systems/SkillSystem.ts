import Phaser from 'phaser'
import type { SocketWeapon } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { SkillService } from '../../../back_end/services'

import { SKILL_PARAMS } from '../../core/parameters'
import { PlayerEntity } from '../entities/PlayerEntity'
import { ProjectilePool } from '../pools/ProjectilePool'
import { TalismanFistAnimation } from '../animations'

export type { SocketWeapon }



/**
 * SkillSystem — Manages front-end visual execution of skills:
 * - Queries SkillService.tickCooldowns(dt) each frame
 * - Maintains floating weapons anchored to the Hitbox (Socket System)
 * - Executes strike animations independent of character facing
 */
export class SkillSystem {
  private scene: Phaser.Scene
  private player: PlayerEntity
  public readonly fistPool: ProjectilePool
  public isAutoAttackEnabled: boolean = true
  private targetProvider?: () => { x: number; y: number } | null

  // Socket Weapon Visuals (คงรูปไว้ตลอดเวลา)
  private socketWeapon?: SocketWeapon

  constructor(scene: Phaser.Scene, player: PlayerEntity) {

    this.scene = scene
    this.player = player

    // Initialize projectile pool for Talisman Fist VFX
    this.fistPool = new ProjectilePool(scene, TEXTURE_KEYS.BULLET_FIST_VFX)

    // ตรวจสอบและสวมใส่สกิลประจำตัวเริ่มต้น (หมัดพันยันต์ ID: 1) จาก backend
    const owned = SkillService.getOwnedSkills()
    if (owned.length === 0) {
      SkillService.saveOwnedSkills([{ skillId: 1, level: 1 }])
      console.log('🥋 [SkillSystem] Equipped initial starter skill: หมัดพันยันต์ (Skill ID: 1)')
    }

    // สร้างหมัดอาคมคู่ลอยประจำการที่ไหล่ซ้ายและขวา (Socket System)
    this.setupSocketWeapons()
  }

  /**
   * Initializes floating fists anchored to the player's shoulder sockets.
   * Frame 0: Idle floating fist with sacred golden talisman aura.
   */
  private setupSocketWeapons(): void {
    const cx = this.player.hitboxCenterX
    const cy = this.player.hitboxCenterY
    const bw = this.player.hitboxWidth
    const bh = this.player.hitboxHeight
    const p = SKILL_PARAMS.SOCKETS
    const scale = SKILL_PARAMS.MELEE_FIST.IDLE_SCALE

    // หมัดซ้าย (Left Shoulder)
    const leftFist = this.scene.add.sprite(
      cx + bw * p.FIST_LEFT.OFFSET_X_RATIO,
      cy + bh * p.FIST_LEFT.OFFSET_Y_RATIO,
      TEXTURE_KEYS.BULLET_FIST_VFX,
      0
    )
    leftFist.setScale(scale)
    leftFist.setDepth(SKILL_PARAMS.MELEE_FIST.DEPTH - 1)

    // หมัดขวา (Right Shoulder)
    const rightFist = this.scene.add.sprite(
      cx + bw * p.FIST_RIGHT.OFFSET_X_RATIO,
      cy + bh * p.FIST_RIGHT.OFFSET_Y_RATIO,
      TEXTURE_KEYS.BULLET_FIST_VFX,
      0
    )
    rightFist.setScale(scale)
    rightFist.setDepth(SKILL_PARAMS.MELEE_FIST.DEPTH - 1)

    this.socketWeapon = {
      leftFist,
      rightFist,
      bobTimer: 0,
    }
  }

  /**
   * Called every frame in RunScene.update(time, delta)
   * Zero allocation in update loop.
   */
  public update(deltaMs: number): void {
    // 1. Tick cooldowns in SkillService (delta in seconds)
    const deltaSec = deltaMs / 1000
    const readySkills = SkillService.tickCooldowns(deltaSec)

    // 2. Fire any skill whose cooldown elapsed (ถ้าเปิด Auto-Attack)
    if (this.isAutoAttackEnabled && readySkills.length > 0) {
      const target = this.targetProvider ? this.targetProvider() : null
      if (target) {
        for (let i = 0; i < readySkills.length; i++) {
          this.castSkill(readySkills[i], target.x, target.y)
        }
      }
    }


    // 3. Update floating socket positions (ยึดโยงตาม Hitbox Center และสรีระ)
    this.updateSocketPositions(deltaMs)

    // 4. Update active projectiles
    this.fistPool.update(deltaMs)
  }

  /**
   * Updates floating weapons to follow the player's Hitbox smoothly.
   * Floating motion is independent of character facing (ไม่มีการ flip ตามตัวละคร).
   */
  private updateSocketPositions(deltaMs: number): void {
    if (!this.socketWeapon) return

    const cx = this.player.hitboxCenterX
    const cy = this.player.hitboxCenterY
    const bw = this.player.hitboxWidth
    const bh = this.player.hitboxHeight
    const p = SKILL_PARAMS.SOCKETS

    this.socketWeapon.bobTimer += deltaMs * p.BOB_SPEED_RAD
    const bobOffset = TalismanFistAnimation.calcBobOffset(this.socketWeapon.bobTimer)

    // ไหล่ซ้าย
    this.socketWeapon.leftFist.setPosition(
      cx + bw * p.FIST_LEFT.OFFSET_X_RATIO,
      cy + bh * p.FIST_LEFT.OFFSET_Y_RATIO + bobOffset
    )

    // ไหล่ขวา (สวนทางเบาๆ เพื่อให้ดูมีชีวิตชีวาเป็นธรรมชาติ)
    this.socketWeapon.rightFist.setPosition(
      cx + bw * p.FIST_RIGHT.OFFSET_X_RATIO,
      cy + bh * p.FIST_RIGHT.OFFSET_Y_RATIO - bobOffset
    )
  }


  public toggleAutoAttack(): boolean {
    this.isAutoAttackEnabled = !this.isAutoAttackEnabled
    return this.isAutoAttackEnabled
  }

  public setTargetProvider(provider: () => { x: number; y: number } | null): void {
    this.targetProvider = provider
  }


  // สถานะหมัดที่พร้อมชกถัดไป: ซ้าย -> ขวา -> ซ้าย สลับกันต่อเนื่อง
  private nextFistSide: 'left' | 'right' = 'left'

  /**
   * Casts a visual skill based on its ID.
   * สามารถส่งพิกัดเป้าหมาย (targetX, targetY) หรือปล่อยให้ระบบเล็งตามรัศมีรอบตัว
   */
  public castSkill(skillId: number, targetX?: number, targetY?: number): void {
    if (skillId === 1) {
      // Skill 1: หมัดพันยันต์ (Talisman Fist Melee Strike)
      this.castTalismanFist(targetX, targetY)
    }
  }

  /**
   * Executes strike animation for หมัดพันยันต์ (Talisman Fist):
   * - ชกสลับ ซ้าย ➜ ขวา ➜ ซ้าย อย่างต่อเนื่อง (1-2 Combo)
   * - ชกได้อิสระ 360 องศา: หมัดขวาสามารถเอื้อมไปชกศัตรูทางซ้ายได้
   * - ระยะการโจมตีอ้างอิงจาก "จุดกึ่งกลางของ Hitbox" เป็นรัศมีวงกลม
   * - ตัวหมัดลอยประจำการที่ไหล่ยังคงรูปไว้ตลอดเวลา
   */
  private castTalismanFist(targetX?: number, targetY?: number): void {
    if (!this.socketWeapon) return

    const cx = this.player.hitboxCenterX
    const cy = this.player.hitboxCenterY
    const side = this.nextFistSide

    // สลับข้างสำหรับรอบถัดไปทันที (Left -> Right -> Left)
    this.nextFistSide = side === 'left' ? 'right' : 'left'

    // 1. จุดตั้งต้นของหมัดพุ่ง: ออกมาจาก Socket ไหล่ข้างที่ได้รับคิวชก
    const startFist = side === 'left' ? this.socketWeapon.leftFist : this.socketWeapon.rightFist
    const startX = startFist.x
    const startY = startFist.y

    // 2. คำนวณทิศทางและมุมปลายทาง (Angle & Target Direction)
    let destX: number
    let destY: number
    let angleRad: number

    if (targetX !== undefined && targetY !== undefined) {
      // เล็งหาเป้าหมายโดยตรง (หมัดขวาเอื้อมไปซ้ายได้อิสระ)
      angleRad = Phaser.Math.Angle.Between(cx, cy, targetX, targetY)
      destX = cx + Math.cos(angleRad) * SKILL_PARAMS.MELEE_FIST.RADIAL_RANGE
      destY = cy + Math.sin(angleRad) * SKILL_PARAMS.MELEE_FIST.RADIAL_RANGE
    } else {
      // ค่าเริ่มต้น: ชกไปข้างหน้าตามทิศทางตัวละคร
      const facingSign = this.player.facingSign // 1 = Right, -1 = Left
      angleRad = facingSign === 1 ? 0 : Math.PI
      destX = cx + facingSign * SKILL_PARAMS.MELEE_FIST.PUNCH_DISTANCE
      destY = cy - 15
    }

    // 3. ปล่อยหมัดพุ่งจาก Pool (Flying Fist)
    const fist = this.fistPool.spawn(startX, startY, 0, 0, 1, {
      speed: 0,
      lifespanMs: 300,
      damage: 25,
      scale: SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE,
    })

    if (fist) {
      // เรียกใช้แอนิเมชันเฉพาะตัวของหมัดพันยันต์ (TalismanFistAnimation)
      TalismanFistAnimation.playPunch({
        scene: this.scene,
        flyingFist: fist,
        socketFist: startFist,
        startX,
        startY,
        destX,
        destY,
        angleRad,
        scale: SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE,
      })
    }
  }

  /**
   * Cleanup on scene shutdown.
   */

  public destroy(): void {
    this.socketWeapon?.leftFist.destroy()
    this.socketWeapon?.rightFist.destroy()
  }
}

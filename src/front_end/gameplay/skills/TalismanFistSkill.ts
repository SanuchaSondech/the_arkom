import Phaser from 'phaser'
import type { ISkillHandler, SkillExecutionContext, SocketWeapon } from '../../../types'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { SKILL_PARAMS } from '../../core/parameters'
import { SkillService } from '../../../back_end/services'
import { PlayerEntity } from '../entities/PlayerEntity'
import { ProjectilePool } from '../pools/ProjectilePool'

/**
 * 🥊 TalismanFistSkill — หมัดพันยันต์ (Skill ID: 1)
 * 
 * รวมตรรกะพฤติกรรมเฉพาะตัว (Behavior) และการแสดงผล (Visual & Tween) ไว้ในไฟล์เดียว:
 * - ตัวหมัดลอยประจำการที่ไหล่ซ้าย-ขวา (Socket System)
 * - เลเวล 1-4: ต่อยสลับ ซ้าย ➜ ขวา ➜ ซ้าย ทีละข้างตามคูลดาวน์ (ดาเมจ 100%)
 * - เลเวล 5 (Max Combo): ต่อยดับเบิ้ลหมัด ซ้าย (ดาเมจ 100%) และตามด้วย ขวา (ดาเมจ 50%) เกือบพร้อมกัน (ดีเลย์ 80ms)
 * - ดึง Base Damage จาก SkillService.getSkill(1, level) ของ Back-End ตรงๆ ไม่คิดสูตรเอง
 * - ควบคุม Tween การพุ่ง 360 องศา, Shockwave, และเด้งคืนรูปเข้าที่ไหล่อย่างสมบูรณ์
 */
export class TalismanFistSkill implements ISkillHandler {
  public readonly skillId: number = 1

  private scene: Phaser.Scene
  private player: PlayerEntity
  private projectilePool: ProjectilePool

  // หมัดลอยประจำการที่ไหล่ซ้ายและขวา
  private socketWeapon: SocketWeapon
  private nextFistSide: 'left' | 'right' = 'left'

  constructor(scene: Phaser.Scene, player: PlayerEntity, projectilePool: ProjectilePool) {
    this.scene = scene
    this.player = player
    this.projectilePool = projectilePool

    // เริ่มต้นสร้างหมัดคู่ลอยที่ไหล่
    this.socketWeapon = this.createSocketFists()
  }

  /**
   * สร้างสไปรต์หมัดลอยประจำการที่ไหล่ซ้ายและขวา
   */
  private createSocketFists(): SocketWeapon {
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

    return {
      leftFist,
      rightFist,
      bobTimer: 0,
    }
  }

  /**
   * อัปเดตตำแหน่งหมัดลอยให้เกาะติดกับตัวละครและเคลื่อนไหวลอยขึ้นลงเบาๆ (Floating Bobbing)
   * Zero-GC
   */
  public update(deltaMs: number): void {
    const cx = this.player.hitboxCenterX
    const cy = this.player.hitboxCenterY
    const bw = this.player.hitboxWidth
    const bh = this.player.hitboxHeight
    const p = SKILL_PARAMS.SOCKETS

    this.socketWeapon.bobTimer += deltaMs * p.BOB_SPEED_RAD
    const bobOffset = Math.sin(this.socketWeapon.bobTimer) * p.BOB_AMPLITUDE

    // ไหล่ซ้าย
    this.socketWeapon.leftFist.setPosition(
      cx + bw * p.FIST_LEFT.OFFSET_X_RATIO,
      cy + bh * p.FIST_LEFT.OFFSET_Y_RATIO + bobOffset
    )

    // ไหล่ขวา (ขยับสวนทางเพื่อให้ดูมีชีวิตชีวา)
    this.socketWeapon.rightFist.setPosition(
      cx + bw * p.FIST_RIGHT.OFFSET_X_RATIO,
      cy + bh * p.FIST_RIGHT.OFFSET_Y_RATIO - bobOffset
    )
  }

  /**
   * คำสั่งร่ายสกิลหมัดพันยันต์:
   * - ตรวจสอบเลเวลจาก Context เพื่อเลือกรูปแบบการชก (Pattern)
   * - ดึงดาเมจจริงจาก Back-End SkillService
   */
  public cast(context: SkillExecutionContext): void {
    const { targetX, targetY, level } = context

    // 2. แยกพฤติกรรมตามเลเวล
    if (level >= 5) {
      // 🌟 เลเวล 5 (Max Level Combo): หมัดคู่เกือบพร้อมกัน
      // หมัดแรก (ซ้าย): ดาเมจเต็ม 100% (damageMultiplier: 1.0)
      this.strikeSingleFist('left', targetX, targetY, 1.0)

      // หมัดสอง (ขวา): ดีเลย์ 80ms, ดาเมจ 50% (damageMultiplier: 0.5)
      this.scene.time.delayedCall(80, () => {
        if (!this.player.active) return
        this.strikeSingleFist('right', targetX, targetY, 0.5)
      })
    } else {
      // 🥊 เลเวล 1 - 4: ต่อยสลับข้างทีละหมัด (ดาเมจเต็ม 100%)
      const side = this.nextFistSide
      this.nextFistSide = side === 'left' ? 'right' : 'left'
      this.strikeSingleFist(side, targetX, targetY, 1.0)
    }
  }

  /**
   * ปล่อยหมัดพุ่งออกไป 1 หมัดพร้อมเล่นแอนิเมชันและตั้งค่า Hitbox
   */
  private strikeSingleFist(
    side: 'left' | 'right',
    targetX?: number,
    targetY?: number,
    damageMultiplier: number = 1.0
  ): void {
    const startFist = side === 'left' ? this.socketWeapon.leftFist : this.socketWeapon.rightFist
    const startX = startFist.x
    const startY = startFist.y
    const cx = this.player.hitboxCenterX
    const cy = this.player.hitboxCenterY

    // คำนวณมุมและปลายทาง 360 องศา
    let destX: number
    let destY: number
    let angleRad: number

    if (targetX !== undefined && targetY !== undefined) {
      angleRad = Phaser.Math.Angle.Between(cx, cy, targetX, targetY)
      destX = cx + Math.cos(angleRad) * SKILL_PARAMS.MELEE_FIST.RADIAL_RANGE
      destY = cy + Math.sin(angleRad) * SKILL_PARAMS.MELEE_FIST.RADIAL_RANGE
    } else {
      const facingSign = this.player.facingSign // 1 = Right, -1 = Left
      angleRad = facingSign === 1 ? 0 : Math.PI
      destX = cx + facingSign * SKILL_PARAMS.MELEE_FIST.PUNCH_DISTANCE
      destY = cy - 15
    }

    // ขอยืม Entity หมัดจาก ProjectilePool (ส่ง damageMultiplier ไปให้ CombatSystem คำนวณ)
    const flyingFist = this.projectilePool.spawn(startX, startY, 0, 0, this.skillId, {
      speed: 0,
      lifespanMs: SKILL_PARAMS.MELEE_FIST.FADE_OUT_DURATION_MS,
      damage: 0,
      damageMultiplier,
      scale: SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE,
    })

    if (!flyingFist) return

    // เล่นแอนิเมชันของหมัด (Visual & Tween)
    this.playPunchTween(flyingFist, startFist, destX, destY, angleRad)
  }

  /**
   * จัดการแอนิเมชัน Tween หมัดพุ่ง จางหาย และการเด้งคืนรูปที่ไหล่
   */
  private playPunchTween(
    flyingFist: Phaser.GameObjects.Sprite,
    socketFist: Phaser.GameObjects.Sprite,
    destX: number,
    destY: number,
    angleRad: number
  ): void {
    const scale = SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE

    // 1. ซ่อนหมัดที่ไหล่ชั่วคราว
    socketFist.setVisible(false)

    // 2. ตั้งค่าหมัดพุ่ง
    flyingFist.setFrame(1) // Frame 1 = หมัดพุ่ง
    flyingFist.setDepth(SKILL_PARAMS.MELEE_FIST.DEPTH)
    flyingFist.setAlpha(SKILL_PARAMS.MELEE_FIST.ALPHA)
    flyingFist.setScale(scale)
    flyingFist.setRotation(angleRad)

    // 3. แอนิเมชันพุ่งกระแทก
    this.scene.tweens.add({
      targets: flyingFist,
      x: destX,
      y: destY,
      alpha: 0,
      scaleX: scale * 1.35,
      scaleY: scale * 1.35,
      duration: SKILL_PARAMS.MELEE_FIST.FADE_OUT_DURATION_MS,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        // คืนหมัดเข้า Pool
        if ('deactivate' in flyingFist && typeof (flyingFist as any).deactivate === 'function') {
          ;(flyingFist as any).deactivate()
        } else {
          flyingFist.setActive(false).setVisible(false)
        }

        // หมัดที่ไหล่กลับมาปรากฏพร้อมเด้งสปริง (Back.easeOut)
        socketFist.setVisible(true)
        socketFist.setScale(SKILL_PARAMS.MELEE_FIST.IDLE_SCALE * 0.6)
        this.scene.tweens.add({
          targets: socketFist,
          scaleX: SKILL_PARAMS.MELEE_FIST.IDLE_SCALE,
          scaleY: SKILL_PARAMS.MELEE_FIST.IDLE_SCALE,
          duration: 90,
          ease: 'Back.easeOut',
        })
      },
    })
  }

  /**
   * ทำลาย Game Objects เมื่อปิดฉาก
   */
  public destroy(): void {
    this.socketWeapon.leftFist.destroy()
    this.socketWeapon.rightFist.destroy()
  }
}

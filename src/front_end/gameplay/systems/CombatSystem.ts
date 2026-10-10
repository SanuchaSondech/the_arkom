import Phaser from 'phaser'
import { CombatService, GameService, WaveService } from '../../../back_end/services'
import { PlayerEntity } from '../entities/PlayerEntity'
import { ProjectilePool } from '../pools/ProjectilePool'
import { EnemyPool } from '../pools/EnemyPool'
import { DamageTextPool } from '../pools/DamageTextPool'
import { ExpGemPool } from '../pools/ExpGemPool'

/**
 * CombatSystem — ประมวลผลการต่อสู้ การชน การคิดดาเมจ และเอฟเฟกต์ตอบสนองทั้งหมด
 * 
 * ยึดมั่นตามกฎ Clean Architecture และ Zero-GC (120 FPS):
 * - ตรวจจับ Overlap จาก Hitbox กายภาพจริง (ไม่ชนในอากาศ)
 * - ส่งคำนวณผ่าน CombatService และ GameService ของ Back-End
 * - แสดง Floating Damage Text, Red Tint Flash, Knockback, และดรอป EXP Gem
 */
export class CombatSystem {
  public readonly damageTextPool: DamageTextPool
  public readonly expGemPool: ExpGemPool

  private scene: Phaser.Scene
  private player: PlayerEntity
  private projectilePool: ProjectilePool
  private enemyPool: EnemyPool

  constructor(
    scene: Phaser.Scene,
    player: PlayerEntity,
    projectilePool: ProjectilePool,
    enemyPool: EnemyPool
  ) {
    this.scene = scene
    this.player = player
    this.projectilePool = projectilePool
    this.enemyPool = enemyPool

    this.damageTextPool = new DamageTextPool(scene)
    this.expGemPool = new ExpGemPool(scene)
  }

  /**
   * ลูปประมวลผลการต่อสู้ประจำเฟรม (Zero-GC)
   */
  public update(deltaMs: number): void {
    // 1. ตรวจจับการปะทะ: สกิล/หมัดผู้เล่น ➜ ศัตรู
    this.processProjectileCollisions()

    // 2. ตรวจจับการปะทะ: ศัตรู ➜ ผู้เล่น
    this.processEnemyPlayerCollisions()

    // 3. อัปเดตตัวเลขดาเมจลอย
    this.damageTextPool.update(deltaMs)

    // 4. อัปเดตและตรวจจับการดูดเก็บดวงวิญญาณ EXP
    this.expGemPool.update(deltaMs, this.player.x, this.player.y, (_xpValue) => {
      // EXP ถูกคำนวณและบันทึกลง Session ผ่าน onEnemyKilled เรียบร้อยแล้ว
    })
  }

  /**
   * ตรวจสอบการชนระหว่างกระสุน/หมัด กับศัตรู
   * Zero Allocation
   */
  private processProjectileCollisions(): void {
    const projectiles = this.projectilePool.getActiveEntities()
    const enemies = this.enemyPool.getEntities()

    for (let pIdx = 0; pIdx < projectiles.length; pIdx++) {
      const proj = projectiles[pIdx]
      if (!proj.active) continue

      for (let eIdx = 0; eIdx < enemies.length; eIdx++) {
        const enemy = enemies[eIdx]
        if (!enemy.active || enemy.isDying) continue

        // ตรวจสอบว่าศัตรูตัวนี้เคยโดนหมัดจังหวะนี้ไปแล้วหรือยัง (ป้องกันโดนซ้ำทุกเฟรมใน 1 หมัด)
        if (proj.hitTargets.has(enemy.instanceId)) continue

        // ตรวจสอบการ Overlap ระหว่าง Hitbox จริงของหมัดและตัวศัตรู
        if (this.scene.physics.overlap(proj, enemy)) {
          proj.hitTargets.add(enemy.instanceId)
          this.applyPlayerStrike(proj.skillId, enemy, proj.x, proj.y, proj.damageMultiplier)
        }
      }
    }
  }

  /**
   * ประมวลผลเมื่อสกิลผู้เล่นโจมตีโดนศัตรู 1 ตัว
   */
  private applyPlayerStrike(
    skillId: number,
    enemy: import('../entities/EnemyEntity').EnemyEntity,
    strikeSourceX: number,
    strikeSourceY: number,
    damageMultiplier: number = 1.0
  ): void {
    // 1. ส่งคำขอคำนวณไปยัง Back-End CombatService
    const hitResult = CombatService.processPlayerHit(skillId, enemy.enemyId)
    if (!hitResult) return

    // นำดาเมจจริงจาก Back-End มาคูณด้วยตัวคูณจังหวะคอมโบของสกิล (เช่น หมัดซ้าย 100%, หมัดขวา 50%)
    const rawDamage = hitResult.damage.finalDamage * damageMultiplier
    const damage = Math.max(1, Math.round(rawDamage))
    const isCrit = hitResult.damage.isCritical
    const prevHp = enemy.currentHp
    const maxHp = enemy.maxHp

    // 2. คำนวณมุมผลัก Knockback ออกจากจุดชก
    const knockbackAngle = Phaser.Math.Angle.Between(
      strikeSourceX,
      strikeSourceY,
      enemy.x,
      enemy.y
    )

    // 3. มอนสเตอร์รับดาเมจ แสดง Red Flash และกระเด็น
    const isKilled = enemy.takeHit(damage, isCrit, knockbackAngle)

    console.log(
      `%c[CombatSystem] 👊 กล้าหาญโจมตี (Skill #${skillId}) ➔ ผี #${enemy.instanceId} (${enemy.animPrefix}, ID: ${enemy.enemyId}) | ดาเมจที่กล้าหาญทำ: ${damage} (Crit: ${isCrit}) | เลือดผีก่อนโดน: ${prevHp}/${maxHp} | เลือดผีหลังโดน: ${enemy.currentHp}/${maxHp} | ตาย: ${isKilled ? '💀 ตายแล้ว' : '❤️ ยังรอด'}`,
      'color: #f39c12; font-weight: bold; background: #1a1a1a; padding: 2px 6px; border-radius: 4px;'
    )

    // 4. สปอนตัวเลขดาเมจลอย (Floating Damage Text)
    this.damageTextPool.spawn(enemy.x, enemy.y - 30, damage, isCrit)

    // 5. หากมอนสเตอร์ตาย
    if (isKilled) {
      if (enemy.isBoss) {
        WaveService.notifyBossDefeated()
      }

      const killResult = GameService.onEnemyKilled(enemy.enemyId)
      const droppedXp = killResult ? killResult.xp : enemy.xpReward

      // ดรอปดวงวิญญาณ EXP บนพื้น
      this.expGemPool.spawn(enemy.x, enemy.y, droppedXp)

      // ตรวจสอบว่าเลเวลอัปหรือไม่ หากเลเวลอัป ส่ง Event แจ้งเตือน RunScene
      if (killResult && killResult.levelUps > 0) {
        this.scene.events.emit('LEVEL_UP', { pendingLevels: killResult.levelUps })
      }
    }
  }

  /**
   * ตรวจสอบการชนระหว่างศัตรู กับผู้เล่น
   * Zero Allocation
   */
  private processEnemyPlayerCollisions(): void {
    const enemies = this.enemyPool.getEntities()

    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i]
      if (!enemy.active || enemy.isDying) continue

      // โจมตีเมื่อคูลดาวน์ของศัตรูพร้อม
      if (enemy.timeSinceLastAttackMs >= enemy.attackCooldownMs) {
        if (this.scene.physics.overlap(enemy, this.player)) {
          enemy.timeSinceLastAttackMs = 0

          // ส่งคำนวณไปยัง Back-End CombatService
          const hitResult = CombatService.processEnemyHit(enemy.enemyId)
          if (hitResult) {
            if (!hitResult.blocked) {
              // ผู้เล่นกระพริบสีแดง (Red Tint Flash)
              this.player.takeDamageFlash(false)
            }
            if (hitResult.isDead) {
              this.scene.events.emit('PLAYER_DIED')
            }
          }
        }
      }
    }
  }

  /**
   * ล้างทรัพยากรเมื่อปิดฉาก
   */
  public destroy(): void {
    this.damageTextPool.clear()
    this.expGemPool.clear()
  }
}

import Phaser from 'phaser'
import { TEXTURE_KEYS } from '../../core/assetPaths'
import { SkillService } from '../../core/backend'
import { SKILL_PARAMS } from '../../core/parameters'
import { PlayerEntity } from '../entities/PlayerEntity'
import { ProjectilePool } from '../pools/ProjectilePool'

/**
 * SkillSystem — Manages front-end visual execution of skills:
 * - Queries SkillService.tickCooldowns(dt) each frame
 * - Triggers visual animations and spawns projectiles/effects
 * - Updates active projectiles with zero garbage collection
 */
export class SkillSystem {
  private scene: Phaser.Scene
  private player: PlayerEntity
  private fistPool: ProjectilePool

  constructor(scene: Phaser.Scene, player: PlayerEntity) {
    this.scene = scene
    this.player = player

    // Initialize projectile pool for Talisman Fist VFX
    this.fistPool = new ProjectilePool(scene, TEXTURE_KEYS.BULLET_FIST_VFX)
  }

  /**
   * Called every frame in RunScene.update(time, delta)
   * Zero allocation in update loop.
   */
  public update(deltaMs: number): void {
    // 1. Tick cooldowns in SkillService (delta in seconds)
    const deltaSec = deltaMs / 1000
    const readySkills = SkillService.tickCooldowns(deltaSec)

    // 2. Fire any skill whose cooldown elapsed
    if (readySkills.length > 0) {
      for (let i = 0; i < readySkills.length; i++) {
        this.castSkill(readySkills[i])
      }
    }

    // 3. Update active projectiles
    this.fistPool.update(deltaMs)
  }

  /**
   * Casts a visual skill based on its ID.
   */
  private castSkill(skillId: number): void {
    if (skillId === 1) {
      // Skill 1: หมัดพันยันต์ (Talisman Fist Melee Strike)
      this.castTalismanFist()
    }
  }

  /**
   * Executes visual VFX for หมัดพันยันต์ (Talisman Fist)
   */
  private castTalismanFist(): void {
    const facingSign = this.player.facingSign // 1 = Right, -1 = Left
    const fistX = this.player.x + facingSign * SKILL_PARAMS.MELEE_FIST.OFFSET_FORWARD
    const fistY = this.player.y + SKILL_PARAMS.MELEE_FIST.OFFSET_Y

    // Spawn fist from pool
    const fist = this.fistPool.spawn(fistX, fistY, facingSign * 80, 0, 1, {
      speed: 80,
      lifespanMs: 250,
      damage: 25,
      scale: SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE,
    })

    if (fist) {
      fist.setDepth(SKILL_PARAMS.MELEE_FIST.DEPTH)
      fist.setAlpha(SKILL_PARAMS.MELEE_FIST.ALPHA)

      // Flip fist to match player's facing direction
      if (facingSign === 1) {
        fist.setFlipX(true) // Face Right
      } else {
        fist.setFlipX(false) // Face Left
      }

      // Tween punch impact (punch forward then fade)
      this.scene.tweens.add({
        targets: fist,
        alpha: 0,
        scaleX: SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE * 1.15,
        scaleY: SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE * 1.15,
        duration: SKILL_PARAMS.MELEE_FIST.FADE_OUT_DURATION_MS,
        ease: 'Quad.easeOut',
      })
    }
  }

  public getProjectilePool(): ProjectilePool {
    return this.fistPool
  }
}

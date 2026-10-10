import Phaser from 'phaser'
import { ANIMATION_KEYS, TEXTURE_KEYS } from '../../../core/assetPaths'
import { ENEMY_PARAMS } from '../../../core/parameters'

/**
 * PretAnimation - จัดการลงทะเบียนแอนิเมชันของพญาเปรต (Boss ID: 6)
 * กริด 12 เฟรม:
 * - Idle: เฟรม 0, 1, 2
 * - Attack: เฟรม 3, 4, 5
 * - Skill: เฟรม 6, 7, 8
 * - Death: เฟรม 9, 10, 11
 */
export class PretAnimation {
  public static readonly KEY_IDLE = ANIMATION_KEYS.BOSS_IDLE('pret')
  public static readonly KEY_ATTACK = ANIMATION_KEYS.BOSS_ATTACK('pret')
  public static readonly KEY_SKILL = ANIMATION_KEYS.BOSS_SKILL('pret')
  public static readonly KEY_DEATH = ANIMATION_KEYS.BOSS_DEATH('pret')

  public static registerAnimations(animManager: Phaser.Animations.AnimationManager): void {
    const cfg = ENEMY_PARAMS.BOSS.ANIMATION

    // 1. ท่ายืนข่มขวัญ Idle (0 -> 2)
    if (!animManager.exists(this.KEY_IDLE)) {
      animManager.create({
        key: this.KEY_IDLE,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_PRET, {
          frames: [...cfg.IDLE_FRAMES],
        }),
        frameRate: cfg.IDLE_FPS,
        repeat: -1,
      })
    }

    // 2. ท่าฟาดฝ่ามือ Attack (3 -> 5)
    if (!animManager.exists(this.KEY_ATTACK)) {
      animManager.create({
        key: this.KEY_ATTACK,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_PRET, {
          frames: [...cfg.ATTACK_FRAMES],
        }),
        frameRate: cfg.ATTACK_FPS,
        repeat: 0,
      })
    }

    // 3. ท่าปล่อยคลื่นเปรต Skill (6 -> 8)
    if (!animManager.exists(this.KEY_SKILL)) {
      animManager.create({
        key: this.KEY_SKILL,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_PRET, {
          frames: [...cfg.SKILL_FRAMES],
        }),
        frameRate: cfg.SKILL_FPS,
        repeat: 0,
      })
    }

    // 4. ท่าสลายวิญญาณสู่ดิน Death (9 -> 11)
    if (!animManager.exists(this.KEY_DEATH)) {
      animManager.create({
        key: this.KEY_DEATH,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_PRET, {
          frames: [...cfg.DEATH_FRAMES],
        }),
        frameRate: cfg.DEATH_FPS,
        repeat: 0,
      })
    }
  }
}

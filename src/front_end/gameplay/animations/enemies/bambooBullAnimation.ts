import Phaser from 'phaser'
import { ANIMATION_KEYS, TEXTURE_KEYS } from '../../../core/assetPaths'
import { ENEMY_PARAMS } from '../../../core/parameters'

/**
 * BambooBullAnimation — จัดการลงทะเบียนแอนิเมชันของควายธนูไม้ไผ่ (Minion ID: 4)
 * (Walk: Frames 0->1, Attack: Frame 2, Death: Frame 3)
 */
export class BambooBullAnimation {
  public static readonly KEY_WALK = ANIMATION_KEYS.MINION_WALK('bamboo_bull')
  public static readonly KEY_ATTACK = ANIMATION_KEYS.MINION_ATTACK('bamboo_bull')
  public static readonly KEY_DEATH = ANIMATION_KEYS.MINION_DEATH('bamboo_bull')

  public static registerAnimations(animManager: Phaser.Animations.AnimationManager): void {
    const p = ENEMY_PARAMS.ANIMATION

    // 1. เดิน Walk (0 -> 1)
    if (!animManager.exists(this.KEY_WALK)) {
      animManager.create({
        key: this.KEY_WALK,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_BAMBOO_BULL, {
          frames: [...p.WALK_FRAMES],
        }),
        frameRate: p.WALK_FPS,
        repeat: -1,
      })
    }

    // 2. โจมตี Attack (2)
    if (!animManager.exists(this.KEY_ATTACK)) {
      animManager.create({
        key: this.KEY_ATTACK,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_BAMBOO_BULL, {
          frames: [...p.ATTACK_FRAMES],
        }),
        frameRate: p.ATTACK_FPS,
        repeat: 0,
      })
    }

    // 3. สลายวิญญาณ Death (3)
    if (!animManager.exists(this.KEY_DEATH)) {
      animManager.create({
        key: this.KEY_DEATH,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.ENEMY_BAMBOO_BULL, {
          frames: [...p.DEATH_FRAMES],
        }),
        frameRate: p.DEATH_FPS,
        repeat: 0,
      })
    }
  }
}

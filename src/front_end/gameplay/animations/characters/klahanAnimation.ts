import Phaser from 'phaser'
import { ANIMATION_KEYS, TEXTURE_KEYS } from '../../../core/assetPaths'
import { HERO_PARAMS } from '../../../core/parameters'

/**
 * KlahanAnimation — จัดการลงทะเบียนและควบคุมแอนิเมชันของตัวละครกล้าหาญ
 * (Idle หายใจเบาๆ 3 FPS, Walk Ping-pong 8 FPS)
 */
export class KlahanAnimation {
  public static registerAnimations(animManager: Phaser.Animations.AnimationManager): void {
    // 1. ท่ายืน Idle: Row 0 (Stand_0, Stand_1)
    if (!animManager.exists(ANIMATION_KEYS.KLAHAN_IDLE)) {
      animManager.create({
        key: ANIMATION_KEYS.KLAHAN_IDLE,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.CHAR_KLAHAN, {
          frames: [...HERO_PARAMS.ANIMATION.IDLE_FRAMES],
        }),
        frameRate: HERO_PARAMS.ANIMATION.IDLE_FPS,
        repeat: -1,
      })
    }

    // 2. ท่าเดิน Walk: Row 1 (Frames 3 -> 4 -> 5 -> 4)
    if (!animManager.exists(ANIMATION_KEYS.KLAHAN_WALK)) {
      animManager.create({
        key: ANIMATION_KEYS.KLAHAN_WALK,
        frames: animManager.generateFrameNumbers(TEXTURE_KEYS.CHAR_KLAHAN, {
          frames: [...HERO_PARAMS.ANIMATION.WALK_FRAMES],
        }),
        frameRate: HERO_PARAMS.ANIMATION.WALK_FPS,
        repeat: -1,
      })
    }
  }
}

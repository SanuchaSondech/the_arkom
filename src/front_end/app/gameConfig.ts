import Phaser from 'phaser'
import { SCENE_REGISTRY } from './sceneRegistry'
import { THEME_COLORS } from '../ui-kit/theme/tokens'

/**
 * gameConfig — การตั้งค่าระบบเกมหลัก (Phaser GameConfig)
 * กำหนดขนาดหน้าจออ้างอิงระดับ Full HD 1920x1080 (16:9)
 * พร้อมระบบ Auto Scale FIT ย่อลงหน้าจอมือถือได้คมชัด
 */
export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1920,
  height: 1080,
  parent: 'game-container',
  backgroundColor: THEME_COLORS.BG_DARK,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: SCENE_REGISTRY,
}

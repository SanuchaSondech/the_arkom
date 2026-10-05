import type Phaser from 'phaser'

/**
 * 🎬 PunchAnimationConfig — พารามิเตอร์สำหรับแอนิเมชันชกหมัดอาคม (Talisman Fist Strike)
 * 
 * ความหมาย: พารามิเตอร์กำหนดสไปรต์ พิกัดเริ่มต้น พิกัดเป้าหมาย และมุมการหมุนของหมัด
 * การนำไปใช้: TalismanFistAnimation และระบบสกิลเรียกใช้เพื่อเล่น Tween พุ่งโจมตี 360 องศา
 */
export interface PunchAnimationConfig {
  scene: Phaser.Scene
  flyingFist: Phaser.GameObjects.Sprite
  socketFist: Phaser.GameObjects.Sprite
  startX: number
  startY: number
  destX: number
  destY: number
  angleRad: number
  scale?: number
}

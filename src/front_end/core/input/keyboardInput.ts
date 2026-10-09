import Phaser from 'phaser'
import type { InputState, CustomKeys } from '../../../types'

/**
 * KeyboardInput — รับและแปลงอินพุตจากแป้นพิมพ์ (Keyboard) เป็น Action กลาง
 * - รองรับ WASD + Arrow Keys สำหรับการเคลื่อนที่ 8 ทิศทาง
 * - รองรับปุ่ม Action: J/Space (โจมตี), T (Auto-Attack), B (Hitbox), H/C (Debug Hit), Esc/P (Pause), N (Spawn Enemy), K (Toggle Wave)
 * - Zero-GC: เขียนลง InputState เดิมทุกเฟรมโดยไม่สร้าง Object ใหม่
 */
export class KeyboardInput {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null
  private keys: CustomKeys | null = null

  constructor(scene: Phaser.Scene) {
    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys()
      this.keys = scene.input.keyboard.addKeys('W,A,S,D,J,T,B,H,C,ESC,P,SPACE,N,K,U') as CustomKeys
    }
  }


  /**
   * อ่านค่าคีย์บอร์ดแล้วเขียนลงใน InputState ที่ส่งเข้ามา (Zero-GC)
   */
  public poll(state: InputState): void {
    if (!this.cursors && !this.keys) return

    // 1. ตรวจสอบการเคลื่อนที่แกน X
    let moveX = 0
    if (this.cursors?.left.isDown || this.keys?.A.isDown) {
      moveX -= 1
    }
    if (this.cursors?.right.isDown || this.keys?.D.isDown) {
      moveX += 1
    }

    // 2. ตรวจสอบการเคลื่อนที่แกน Y
    let moveY = 0
    if (this.cursors?.up.isDown || this.keys?.W.isDown) {
      moveY -= 1
    }
    if (this.cursors?.down.isDown || this.keys?.S.isDown) {
      moveY += 1
    }

    state.moveX = moveX
    state.moveY = moveY

    // 3. ตรวจสอบปุ่ม Action แบบ Just Down (กดครั้งเดียวในเฟรมนั้น)
    if (this.keys) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.J) || Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
        state.isAttackPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.T)) {
        state.isToggleAutoAttackPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.B)) {
        state.isDebugHitboxPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.H)) {
        state.isDebugNormalHitPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.C)) {
        state.isDebugCritHitPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.N)) {
        state.isSpawnEnemyPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.K)) {
        state.isToggleWavePressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.U)) {
        state.isDebugLevelUpPressed = true
      }
      if (Phaser.Input.Keyboard.JustDown(this.keys.ESC) || Phaser.Input.Keyboard.JustDown(this.keys.P)) {
        state.isPausePressed = true
      }
    }
  }
}


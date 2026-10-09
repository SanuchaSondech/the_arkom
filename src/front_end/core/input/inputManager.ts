import Phaser from 'phaser'
import type { InputState } from '../../../types'

import { KeyboardInput } from './keyboardInput'

/**
 * InputManager — ศูนย์รวมและแปลงอินพุตจากทุกอุปกรณ์ (Keyboard, Gamepad, Touch, Pointer)
 * - รวบรวมข้อมูลให้อยู่ในรูปแบบ InputState เดียว เพื่อให้ Gameplay ไม่ต้องผูกติดกับอุปกรณ์เฉพาะ
 * - คืนค่าออบเจกต์ InputState ตัวเดิมทุกเฟรมเพื่อประสิทธิภาพสูงสุด (Zero GC / 120 FPS standard)
 */
export class InputManager {
  private scene: Phaser.Scene
  private keyboard: KeyboardInput

  // State object ที่นำกลับมาใช้ใหม่ทุกเฟรม (Zero Heap Allocations)
  private state: InputState = {
    moveX: 0,
    moveY: 0,
    isAttackPressed: false,
    isToggleAutoAttackPressed: false,
    isPausePressed: false,
    isDebugHitboxPressed: false,
    isDebugNormalHitPressed: false,
    isDebugCritHitPressed: false,
    isSpawnEnemyPressed: false,
    isToggleWavePressed: false,
    isPointerDown: false,
    pointerWorldX: undefined,
    pointerWorldY: undefined,
  }

  // Pointer event flags
  private pendingPointerDown: boolean = false
  private pointerWorldX: number = 0
  private pointerWorldY: number = 0

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.keyboard = new KeyboardInput(scene)

    // ผูก Event Pointer (คลิกเมาส์ หรือแตะหน้าจอ)
    this.scene.input.on('pointerdown', this.onPointerDown, this)
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    const worldPoint = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y)
    this.pointerWorldX = worldPoint.x
    this.pointerWorldY = worldPoint.y
    this.pendingPointerDown = true
  }

  /**
   * ดึงสถานะ Input รวมของเฟรมปัจจุบัน (เรียกจาก Scene.update())
   * คืนค่า instance ตัวเดิมซ้ำทุกเฟรมเพื่อป้องกัน Garbage Collection
   */
  public poll(): InputState {
    // 1. รีเซ็ตสถานะ Action แบบชั่วขณะ (One-shot flags)
    this.state.isAttackPressed = false
    this.state.isToggleAutoAttackPressed = false
    this.state.isPausePressed = false
    this.state.isDebugHitboxPressed = false
    this.state.isDebugNormalHitPressed = false
    this.state.isDebugCritHitPressed = false
    this.state.isSpawnEnemyPressed = false
    this.state.isToggleWavePressed = false
    this.state.isDebugLevelUpPressed = false
    this.state.isPointerDown = false
    this.state.pointerWorldX = undefined
    this.state.pointerWorldY = undefined


    // 2. ประมวลผลจากคีย์บอร์ด
    this.keyboard.poll(this.state)

    // 3. ประมวลผลจาก Pointer / แตะหน้าจอ
    if (this.pendingPointerDown) {
      this.state.isPointerDown = true
      this.state.pointerWorldX = this.pointerWorldX
      this.state.pointerWorldY = this.pointerWorldY
      this.pendingPointerDown = false
    }

    return this.state
  }

  /**
   * ล้าง Event Listeners เมื่อปิดฉาก
   */
  public destroy(): void {
    this.scene.input.off('pointerdown', this.onPointerDown, this)
  }
}

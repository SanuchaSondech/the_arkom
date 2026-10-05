import Phaser from 'phaser'
import type { PunchAnimationConfig } from '../../../../types'
import { SKILL_PARAMS } from '../../../core/parameters'

export type { PunchAnimationConfig }



/**
 * TalismanFistAnimation — จัดการแอนิเมชันของสกิลหมัดพันยันต์โดยเฉพาะ
 * - คุมการหมุน 360 องศา, ความเร่งการพุ่ง (Ease Out), การขยาย Shockwave
 * - คุมการเด้งรีคอยล์ (Juice Recoil) ของหมัดประจำการที่ไหล่
 */
export class TalismanFistAnimation {
  /**
   * เล่นแอนิเมชันชกหมัดอาคมพุ่งไปข้างหน้า (Punch Strike Tween)
   */
  public static playPunch(config: PunchAnimationConfig): void {
    const {
      scene,
      flyingFist,
      socketFist,
      destX,
      destY,
      angleRad,
      scale = SKILL_PARAMS.MELEE_FIST.VISUAL_SCALE,
    } = config

    // 1. ซ่อนร่างหลักที่ไหล่ทันทีขณะโจมตี เพื่อให้เห็นว่าหมัดข้างนั้นพุ่งออกไปจริง
    socketFist.setVisible(false)

    // 2. ตั้งค่าการแสดงผลของหมัดพุ่ง (Flying Fist)
    flyingFist.setFrame(1) // Frame 1: Flying Fist
    flyingFist.setDepth(SKILL_PARAMS.MELEE_FIST.DEPTH)
    flyingFist.setAlpha(SKILL_PARAMS.MELEE_FIST.ALPHA)
    flyingFist.setScale(scale)
    flyingFist.setRotation(angleRad)

    // 3. แอนิเมชันพุ่งชกไปข้างหน้าพร้อมคลื่นกระแทก
    scene.tweens.add({
      targets: flyingFist,
      x: destX,
      y: destY,
      alpha: 0,
      scaleX: scale * 1.35,
      scaleY: scale * 1.35,
      duration: SKILL_PARAMS.MELEE_FIST.FADE_OUT_DURATION_MS,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        // 4. ส่ง flyingFist กลับเข้า Pool ทันทีที่จางหายเสร็จสิ้น
        if ('deactivate' in flyingFist && typeof (flyingFist as any).deactivate === 'function') {
          ;(flyingFist as any).deactivate()
        } else {
          flyingFist.setActive(false).setVisible(false)
        }

        // 5. เมื่อชกเสร็จสิ้น: ร่างหลักกลับมาปรากฏที่ตำแหน่งเดิมพร้อมเอฟเฟกต์เด้งคืนรูป
        socketFist.setVisible(true)
        socketFist.setScale(SKILL_PARAMS.MELEE_FIST.IDLE_SCALE * 0.6)
        scene.tweens.add({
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
   * คำนวณระยะการลอยขึ้นลงเบาๆ ของหมัดประจำการ (Floating Bobbing)
   */
  public static calcBobOffset(bobTimer: number): number {
    return Math.sin(bobTimer) * SKILL_PARAMS.SOCKETS.BOB_AMPLITUDE
  }
}

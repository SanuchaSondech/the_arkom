import Phaser from 'phaser'
import { SceneKey } from '../../app/sceneKeys'
import type { SceneParams } from './navigationTypes'

/**
 * SceneNavigator — ตัวจัดการเปลี่ยนหน้าจอ (Navigation Facade)
 * ช่วยให้การเปลี่ยน Scene และการเปิด-ปิด Modal มีความแน่นอน มี Type-Safe และไม่เกิดข้อผิดพลาดจาก String
 */
export class SceneNavigator {
  /**
   * สลับหน้าจอหลัก (หยุดฉากเดิม แล้วเริ่มฉากใหม่)
   */
  public static goTo<K extends SceneKey>(
    currentScene: Phaser.Scene,
    key: K,
    data?: SceneParams[K]
  ): void {
    console.log(`[Navigator] Go to: ${key}`, data || '')
    currentScene.scene.start(key, data)
  }

  /**
   * เปิดฉากซ้อนทับ (Overlay/Modal) โดยไม่ปิดฉากหลัก
   */
  public static openOverlay<K extends SceneKey>(
    currentScene: Phaser.Scene,
    key: K,
    data?: SceneParams[K]
  ): void {
    console.log(`[Navigator] Open overlay: ${key}`, data || '')
    currentScene.scene.launch(key, data)
    currentScene.scene.bringToTop(key)
  }

  /**
   * ปิดฉากซ้อนทับ (Overlay/Modal)
   */
  public static closeOverlay(currentScene: Phaser.Scene, key: SceneKey): void {
    console.log(`[Navigator] Close overlay: ${key}`)
    currentScene.scene.stop(key)
  }
}

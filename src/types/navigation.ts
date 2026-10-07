/**
 * 🗺️ SceneKey — รวมชื่อคีย์ของ Scene ทั้งหมดในเกม Arkom
 * 
 * ความหมาย: ค่าระบุเอกลักษณ์ของแต่ละฉากใน Phaser เพื่อนำทางและควบคุมวงจรชีวิต
 * การนำไปใช้: SceneNavigator, sceneRegistry, และ SceneParams
 */
export enum SceneKey {
  BOOT = 'BootScene',
  MAIN_MENU = 'MainMenuScene',
  CHAR_SELECT = 'CharSelectScene',
  MAP_SELECT = 'MapSelectScene',
  RUN = 'RunScene',
  HUD = 'HudScene',
  LEVEL_UP = 'LevelUpModal',
  CHEST = 'ChestModal',
  PAUSE = 'PauseModal',
  SETTINGS = 'SettingsScene',
  RESULT = 'ResultScene',
}

/**
 * 🧭 SceneParams — พารามิเตอร์ส่งต่อระหว่าง Scene ตอนเปิดฉาก (Type-Safe Navigation Contract)
 * 
 * ความหมาย: โครงสร้างข้อมูล Typed Parameters ที่ส่งผ่าน scene.start() หรือ scene.launch()
 * การนำไปใช้: SceneNavigator.goTo() และ SceneNavigator.openOverlay()
 */
export interface SceneParams {
  [SceneKey.BOOT]: undefined
  [SceneKey.MAIN_MENU]: undefined
  [SceneKey.CHAR_SELECT]: undefined
  [SceneKey.MAP_SELECT]: {
    characterId: number
  }
  [SceneKey.RUN]: {
    characterId: number
    mapId: number
  }
  [SceneKey.HUD]: undefined
  [SceneKey.LEVEL_UP]: {
    levelUps: number
  }
  [SceneKey.CHEST]: {
    chestType: number
  }
  [SceneKey.PAUSE]: undefined
  [SceneKey.SETTINGS]: {
    fromOverlay?: boolean
  }
  [SceneKey.RESULT]: {
    isWin: boolean
  }
}

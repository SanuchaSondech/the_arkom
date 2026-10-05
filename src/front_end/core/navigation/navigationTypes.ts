import { SceneKey } from '../../app/sceneKeys'

/** พารามิเตอร์ที่แต่ละ Scene รับตอนเปิดฉาก */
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

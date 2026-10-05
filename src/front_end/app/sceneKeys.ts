/**
 * SceneKey — รวมชื่อคีย์ของ Scene ทั้งหมดในเกม Arkom ไว้ที่เดียว
 * ป้องกันการพิมพ์ string ลอยๆ และรองรับ Type-Safe Navigation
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

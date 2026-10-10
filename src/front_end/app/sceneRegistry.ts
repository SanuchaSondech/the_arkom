import type Phaser from 'phaser'
import { BootScene } from '../screens/boot/BootScene'
import { MainMenuScene } from '../screens/main-menu/MainMenuScene'
import { CharSelectScene } from '../screens/char-select/CharSelectScene'
import { MapSelectScene } from '../screens/map-select/MapSelectScene'
import { RunScene } from '../screens/run/RunScene'
import { HudScene } from '../screens/run/hud/HudScene'
import { LevelUpModal } from '../screens/run/level-up/LevelUpModal'
import { ChestModal } from '../screens/chest/ChestModal'
import { PauseModal } from '../screens/pause/PauseModal'
import { SettingsScene } from '../screens/settings/SettingsScene'
import { ResultScene } from '../screens/result/ResultScene'

/**
 * sceneRegistry — รวบรวม Scene Class ทั้งหมดที่จะลงทะเบียนใน Phaser.Game
 * ช่วยให้การเพิ่มหรือจัดลำดับ Scene ทำได้ที่จุดเดียวอย่างเป็นระเบียบ
 */
export const SCENE_REGISTRY: (new () => Phaser.Scene)[] = [
  BootScene,
  MainMenuScene,
  CharSelectScene,
  MapSelectScene,
  RunScene,
  HudScene,
  LevelUpModal,
  ChestModal,
  PauseModal,
  SettingsScene,
  ResultScene,
]


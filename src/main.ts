import Phaser from 'phaser'
import { BootScene } from './front_end/scenes/boot/BootScene'
import { MainMenuScene } from './front_end/scenes/menu/MainMenuScene'
import { CharSelectScene } from './front_end/scenes/menu/CharSelectScene'
import { MapSelectScene } from './front_end/scenes/menu/MapSelectScene'
import { GameScene } from './front_end/scenes/game/GameScene'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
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
  scene: [
    BootScene,
    MainMenuScene,
    CharSelectScene,
    MapSelectScene,
    GameScene,
  ],
}

new Phaser.Game(config)

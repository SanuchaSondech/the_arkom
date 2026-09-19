import { MasterDataManager, SaveManager, GameSessionManager } from '../../../data_base/database_services'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload(): void {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    const loadingText = this.add.text(width / 2, height / 2 - 50, 'กำลังโหลดข้อมูลเกม...', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5)

    const progressBar = this.add.rectangle(width / 2 - 150, height / 2, 0, 20, 0x3498db).setOrigin(0, 0.5)
    this.add.rectangle(width / 2, height / 2, 304, 24).setStrokeStyle(2, 0xffffff).setOrigin(0.5)

    this.load.on('progress', (value: number) => {
      progressBar.width = 300 * value
    })

    this.load.on('complete', () => {
      loadingText.setText('โหลดข้อมูลเรียบร้อย!')
    })

    this.load.json('classes', 'data/character/classes.json')
    this.load.json('characters', 'data/character/characters.json')
    this.load.json('skills', 'data/skill/skills.json')
    this.load.json('skill_branches', 'data/skill/skill_branches.json')
    this.load.json('enemies', 'data/enemy/enemies.json')
    this.load.json('items', 'data/item/items.json')
    this.load.json('chest_types', 'data/item/chest_types.json')
    this.load.json('maps', 'data/map/maps.json')
    this.load.json('rarities', 'data/lookup/rarity.json')

    this.load.image('map-test', 'assets/maps/map-test.webp')
  }

  create(): void {
    MasterDataManager.init(this)
    SaveManager.load()
    SaveManager.initAutoSaveListener(() => GameSessionManager.getSnapshot())

    console.log('🚀 [BootScene] Boot completed in front_end. Starting MainMenuScene...')
    this.scene.start('MainMenuScene')
  }
}

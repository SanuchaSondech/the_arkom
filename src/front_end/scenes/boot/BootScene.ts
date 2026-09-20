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

    // Lookup
    this.load.json('stat_types', 'data/lookup/stat_types.json')
    this.load.json('rarities', 'data/lookup/rarities.json')
    this.load.json('ai_types', 'data/lookup/ai_types.json')
    this.load.json('enemy_types', 'data/lookup/enemy_types.json')
    this.load.json('skill_types', 'data/lookup/skill_types.json')
    this.load.json('item_categories', 'data/lookup/item_categories.json')

    // Character
    this.load.json('classes', 'data/character/classes.json')
    this.load.json('characters', 'data/character/characters.json')

    // Skill
    this.load.json('skills', 'data/skill/skills.json')
    this.load.json('skill_branches', 'data/skill/skill_branches.json')
    this.load.json('damage_scales', 'data/skill/damage_scales.json')
    this.load.json('bullets', 'data/skill/bullets.json')
    this.load.json('skill_effects', 'data/skill/skill_effects.json')
    this.load.json('skill_effect_scales', 'data/skill/skill_effect_scales.json')

    // Item
    this.load.json('items', 'data/item/items.json')
    this.load.json('chest_types', 'data/item/chest_types.json')
    this.load.json('item_effects', 'data/item/item_effects.json')

    // Enemy & Wave
    this.load.json('enemies', 'data/enemy/enemies.json')
    this.load.json('waves', 'data/enemy/waves.json')
    this.load.json('wave_enemies', 'data/enemy/wave_enemies.json')

    // Map
    this.load.json('maps', 'data/map/maps.json')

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

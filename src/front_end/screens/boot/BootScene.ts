import Phaser from 'phaser'
import { SceneKey } from '../../app/sceneKeys'
import { GameService } from '../../core/backend'
import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKey.BOOT })
  }

  preload(): void {
    const { width, height } = this.scale

    // ข้อความโหลด
    const loadingText = this.add.text(width / 2, height / 2 - 60, 'กำลังปลุกเสกและโหลดข้อมูลเกม...', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '28px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)

    // กรอบหลอดดาวน์โหลด
    const barWidth = 480
    const barHeight = 24
    const barX = width / 2 - barWidth / 2
    const barY = height / 2

    const bgBar = this.add.rectangle(width / 2, barY, barWidth + 8, barHeight + 8, THEME_COLORS.PANEL_BG)
    bgBar.setStrokeStyle(2, THEME_COLORS.GOLD_DARK)

    const fillBar = this.add.rectangle(barX, barY, 0, barHeight, THEME_COLORS.GOLD_BASE).setOrigin(0, 0.5)

    this.load.on('progress', (value: number) => {
      fillBar.width = barWidth * value
    })

    this.load.on('complete', () => {
      loadingText.setText('พร้อมเข้าสู่อาคม!')
    })

    // 1. โหลด Master Data JSONs ทั้งหมด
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

    // 2. โหลด Asset กราฟิกพื้นฐาน
    this.load.image('grass_1', 'assets/maps/grass_1.webp')
    this.load.spritesheet('klahan_spritesheet', 'assets/characters/Klahan/klahan_spritesheet.webp', {
      frameWidth: 1080,
      frameHeight: 1080,
    })
  }

  create(): void {
    console.log('🚀 [BootScene] Preload finished. Calling GameService.boot...')
    // โหลดฐานข้อมูลเข้า RAM และเซฟระบบ
    GameService.boot(this)

    // สลับไปยังหน้าเมนูหลักผ่าน SceneNavigator
    SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
  }
}

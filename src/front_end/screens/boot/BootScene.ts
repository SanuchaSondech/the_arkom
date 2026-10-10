import Phaser from 'phaser'
import { SceneKey } from '../../../types'
import { GameService } from '../../../back_end/services'

import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { ASSET_PATHS, TEXTURE_KEYS } from '../../core/assetPaths'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import {
  KlahanAnimation,
  PhraiAnimation,
  KrahangAnimation,
  PobAnimation,
  BambooBullAnimation,
  PretAnimation,
} from '../../gameplay/animations'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKey.BOOT })
  }

  preload(): void {
    const { width, height } = this.scale

    // Loading Label
    const loadingText = this.add.text(width / 2, height / 2 - 60, 'กำลังปลุกเสกและโหลดข้อมูลเกม...', {
      ...TYPOGRAPHY.HEADER,
      fontSize: '28px',
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(0.5)

    // Loading Progress Bar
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

    // 1. Master Data JSONs
    this.load.json('stat_types', 'data/lookup/stat_types.json')
    this.load.json('rarities', 'data/lookup/rarities.json')
    this.load.json('ai_types', 'data/lookup/ai_types.json')
    this.load.json('enemy_types', 'data/lookup/enemy_types.json')
    this.load.json('skill_types', 'data/lookup/skill_types.json')
    this.load.json('item_categories', 'data/lookup/item_categories.json')

    this.load.json('classes', 'data/character/classes.json')
    this.load.json('characters', 'data/character/characters.json')

    this.load.json('skills', 'data/skill/skills.json')
    this.load.json('skill_branches', 'data/skill/skill_branches.json')
    this.load.json('damage_scales', 'data/skill/damage_scales.json')
    this.load.json('bullets', 'data/skill/bullets.json')
    this.load.json('skill_effects', 'data/skill/skill_effects.json')
    this.load.json('skill_effect_scales', 'data/skill/skill_effect_scales.json')

    this.load.json('items', 'data/item/items.json')
    this.load.json('chest_types', 'data/item/chest_types.json')
    this.load.json('item_effects', 'data/item/item_effects.json')

    this.load.json('enemies', 'data/enemy/enemies.json')
    this.load.json('waves', 'data/enemy/waves.json')
    this.load.json('wave_enemies', 'data/enemy/wave_enemies.json')

    this.load.json('maps', 'data/map/maps.json')

    // 2. Real Assets via Central Registry
    this.load.spritesheet(TEXTURE_KEYS.CHAR_KLAHAN, ASSET_PATHS.CHARACTERS.KLAHAN, {
      frameWidth: 1080,
      frameHeight: 1080,
    })
    this.load.image(TEXTURE_KEYS.MAP_GRASS_1, ASSET_PATHS.MAPS.GRASS_1)

    // 3. SVG Mockups via Central Registry (Used until Phase 9)
    this.load.spritesheet(TEXTURE_KEYS.ENEMY_PHRAI, ASSET_PATHS.ENEMIES.PHRAI, { frameWidth: 1080, frameHeight: 1080 })
    this.load.spritesheet(TEXTURE_KEYS.ENEMY_KRAHANG, ASSET_PATHS.ENEMIES.KRAHANG, { frameWidth: 1080, frameHeight: 1080 })
    this.load.spritesheet(TEXTURE_KEYS.ENEMY_POB, ASSET_PATHS.ENEMIES.POB, { frameWidth: 1080, frameHeight: 1080 })
    this.load.spritesheet(TEXTURE_KEYS.ENEMY_BAMBOO_BULL, ASSET_PATHS.ENEMIES.BAMBOO_BULL, { frameWidth: 1080, frameHeight: 1080 })

    this.load.spritesheet(TEXTURE_KEYS.ENEMY_KRASUE, ASSET_PATHS.ENEMIES.KRASUE, { frameWidth: 1080, frameHeight: 1080 })
    this.load.spritesheet(TEXTURE_KEYS.ENEMY_PRET, ASSET_PATHS.ENEMIES.PRET, { frameWidth: 1080, frameHeight: 1080 })

    this.load.image(TEXTURE_KEYS.SKILL_TALISMAN_FIST_ICON, ASSET_PATHS.SKILLS.TALISMAN_FIST_ICON)
    this.load.spritesheet(TEXTURE_KEYS.BULLET_FIST_VFX, ASSET_PATHS.SKILLS.BULLET_FIST_VFX, { frameWidth: 1080, frameHeight: 1080 })

    this.load.spritesheet(TEXTURE_KEYS.PROP_CHEST, ASSET_PATHS.PROPS.CHEST, { frameWidth: 1080, frameHeight: 1080 })
    this.load.image(TEXTURE_KEYS.PROP_GRAVE, ASSET_PATHS.PROPS.GRAVE)
    this.load.image(TEXTURE_KEYS.PROP_PILLAR, ASSET_PATHS.PROPS.PILLAR)
    this.load.image(TEXTURE_KEYS.PROP_EXP_GEM, ASSET_PATHS.PROPS.EXP_GEM)
  }

  create(): void {
    console.log('🚀 [BootScene] Preload finished. Registering animations and booting backend...')

    // Register Global Animations
    this.registerGlobalAnimations()

    // โหลดฐานข้อมูลเข้า RAM และเซฟระบบ
    GameService.boot(this)

    // สลับไปยังหน้าเมนูหลักผ่าน SceneNavigator
    SceneNavigator.goTo(this, SceneKey.MAIN_MENU)
  }

  private registerGlobalAnimations(): void {
    // 👤 ตัวละครกล้าหาญ (Klahan Animation Module)
    KlahanAnimation.registerAnimations(this.anims)

    // 👹 ศัตรูลูกน้องทั้ง 4 ชนิด (Phrai, Krahang, Pob, Bamboo Bull)
    PhraiAnimation.registerAnimations(this.anims)
    KrahangAnimation.registerAnimations(this.anims)
    PobAnimation.registerAnimations(this.anims)
    BambooBullAnimation.registerAnimations(this.anims)

    // บอสพญาเปรต (Pret Boss Animation Module)
    PretAnimation.registerAnimations(this.anims)
  }
}



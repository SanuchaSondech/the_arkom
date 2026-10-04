import type { SpriteSheetConfig } from '../../../types/sprite'
import type { CharacterMasterData, EnemyMasterData, ChestTypeMasterData } from '../../../types/masterData'

/**
 * Standard 2D Hand-Drawn Character Animation Configuration (2x2 Grid / 4 Frames)
 * Master Asset 1080x1080 px per frame as specified in DESIGN_RULES.md
 */
export function getCharacterSpriteConfig(character?: CharacterMasterData): SpriteSheetConfig {
  const assetKey = character?.name ? `character_${character.name.toLowerCase()}` : 'character_default'
  return {
    textureKey: assetKey,
    imagePath: character?.image_path,
    frameWidth: 1080,
    frameHeight: 1080,
    totalFrames: 4,
    animations: [
      { key: `${assetKey}_idle`, frames: [0, 1], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_walk`, frames: [2, 3], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_walk_down`, frames: [2, 3], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_walk_up`, frames: [2, 3], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_walk_left`, frames: [2, 3], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_walk_right`, frames: [2, 3], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_attack`, frames: [0], frameRate: 1, repeat: 0 },
      { key: `${assetKey}_hurt`, frames: [0], frameRate: 1, repeat: 0 },
    ],
  }
}

/**
 * Standard Enemy Animation Configuration according to rank/type:
 * - Boss: 256x256 px, 14 frames
 * - Elite: 128x128 px, 11 frames
 * - Minion/Normal: 128x128 px, 4 frames
 */
export function getEnemySpriteConfig(enemy: EnemyMasterData, enemyTypeName?: string): SpriteSheetConfig {
  const assetKey = enemy.name ? `enemy_${enemy.name.toLowerCase()}` : `enemy_${enemy.id}`
  const typeLower = (enemyTypeName || '').toLowerCase()
  const isBoss = typeLower.includes('boss')
  const isElite = typeLower.includes('elite')

  if (isBoss) {
    return {
      textureKey: assetKey,
      imagePath: enemy.image_path,
      frameWidth: 256,
      frameHeight: 256,
      totalFrames: 14,
      animations: [
        { key: `${assetKey}_idle`, frames: [0, 1, 2], frameRate: 6, repeat: -1 },
        { key: `${assetKey}_move`, frames: [0, 1, 2], frameRate: 6, repeat: -1 },
        { key: `${assetKey}_attack_1`, frames: [3, 4, 5], frameRate: 8, repeat: 0 },
        { key: `${assetKey}_attack_2`, frames: [6, 7, 8], frameRate: 8, repeat: 0 },
        { key: `${assetKey}_hurt`, frames: [9, 10], frameRate: 10, repeat: 0 },
        { key: `${assetKey}_death`, frames: [11, 12, 13], frameRate: 8, repeat: 0 },
      ],
    }
  }

  if (isElite) {
    return {
      textureKey: assetKey,
      imagePath: enemy.image_path,
      frameWidth: 128,
      frameHeight: 128,
      totalFrames: 11,
      animations: [
        { key: `${assetKey}_idle`, frames: [0, 1, 2], frameRate: 8, repeat: -1 },
        { key: `${assetKey}_move`, frames: [0, 1, 2], frameRate: 8, repeat: -1 },
        { key: `${assetKey}_attack`, frames: [3, 4, 5], frameRate: 8, repeat: 0 },
        { key: `${assetKey}_hurt`, frames: [6, 7], frameRate: 10, repeat: 0 },
        { key: `${assetKey}_death`, frames: [8, 9, 10], frameRate: 8, repeat: 0 },
      ],
    }
  }

  // Standard Minion (Normal Mob) - 4 Frames
  return {
    textureKey: assetKey,
    imagePath: enemy.image_path,
    frameWidth: 128,
    frameHeight: 128,
    totalFrames: 4,
    animations: [
      { key: `${assetKey}_idle`, frames: [0, 1], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_move`, frames: [0, 1], frameRate: 6, repeat: -1 },
      { key: `${assetKey}_attack`, frames: [2], frameRate: 8, repeat: 0 },
      { key: `${assetKey}_death`, frames: [3], frameRate: 1, repeat: 0 },
    ],
  }
}

/**
 * Standard Universal 128x128 Chest Animation Configuration (2 Frames)
 */
export function getChestSpriteConfig(chest?: ChestTypeMasterData): SpriteSheetConfig {
  const assetKey = chest?.name ? `chest_${chest.name.toLowerCase()}` : 'chest_default'
  return {
    textureKey: assetKey,
    imagePath: chest?.image_path,
    frameWidth: 128,
    frameHeight: 128,
    totalFrames: 2,
    animations: [
      { key: `${assetKey}_closed`, frames: [0], frameRate: 1, repeat: 0 },
      { key: `${assetKey}_open`, frames: [1], frameRate: 1, repeat: 0 },
      { key: `${assetKey}_opening`, frames: [0, 1], frameRate: 6, repeat: 0 },
    ],
  }
}

/**
 * Standard Universal 128x128 Bullet Configuration
 */
export function getBulletSpriteConfig(bulletAssetKey: string, isAnimated = false): SpriteSheetConfig {
  return {
    textureKey: bulletAssetKey,
    frameWidth: 128,
    frameHeight: 128,
    totalFrames: isAnimated ? 3 : 1,
    animations: isAnimated
      ? [
          { key: `${bulletAssetKey}_fly`, frames: [0, 1, 2], frameRate: 10, repeat: -1 },
        ]
      : [],
  }
}

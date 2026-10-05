/**
 * Central Asset Registry (Single Source of Truth for all Game Assets)
 * 
 * DESIGN_RULES SSOT:
 * - Never hardcode asset paths inside Scenes or Game Entities.
 * - All multi-frame characters/monsters use modular folders with an index.webp (or index.svg mockup).
 * - Real assets are used for Klahan; mockups are used for pending assets until Phase 9.
 */

export const ASSET_PATHS = {
  // --- Hero Characters (1080p Master 2x2 Grid) ---
  CHARACTERS: {
    KLAHAN: 'assets/characters/Klahan/index.webp',
    KLAHAN_STAND_PREVIEW: 'assets/characters/Klahan/Stand_0.png',
  },

  // --- Maps & Environment ---
  MAPS: {
    GRASS_1: 'assets/maps/grass_1.webp',
  },

  // --- Enemies & Bosses (Mockups until Phase 9) ---
  ENEMIES: {
    // Minions (4 frames: 2 walk, 1 attack, 1 death)
    PHRAI: 'assets/mockups/enemies/phrai/index.svg',
    KRAHANG: 'assets/mockups/enemies/krahang/index.svg',
    POB: 'assets/mockups/enemies/pob/index.svg',
    BAMBOO_BULL: 'assets/mockups/enemies/bamboo_bull/index.svg',

    // Mini-Bosses (7 frames)
    KRASUE: 'assets/mockups/enemies/krasue/index.svg',

    // Bosses (12 frames)
    PRET: 'assets/mockups/enemies/pret/index.svg',
  },

  // --- Skills & Projectiles VFX ---
  SKILLS: {
    TALISMAN_FIST_ICON: 'assets/mockups/skills/skill_talisman_fist.svg',
    BULLET_FIST_VFX: 'assets/mockups/skills/bullet_fist_vfx.svg',
  },

  // --- Props & Chests ---
  PROPS: {
    CHEST: 'assets/mockups/props/chest.svg',
    GRAVE: 'assets/mockups/props/prop_grave.svg',
    PILLAR: 'assets/mockups/props/prop_pillar.svg',
    EXP_GEM: 'assets/mockups/props/exp_gem.svg',
  },
} as const;

/**
 * Phaser Texture Keys
 */
export const TEXTURE_KEYS = {
  // Characters
  CHAR_KLAHAN: 'char_klahan',
  CHAR_KLAHAN_PREVIEW: 'char_klahan_preview',

  // Maps
  MAP_GRASS_1: 'map_grass_1',

  // Enemies
  ENEMY_PHRAI: 'enemy_phrai',
  ENEMY_KRAHANG: 'enemy_krahang',
  ENEMY_POB: 'enemy_pob',
  ENEMY_BAMBOO_BULL: 'enemy_bamboo_bull',
  ENEMY_KRASUE: 'enemy_krasue',
  ENEMY_PRET: 'enemy_pret',

  // Skills & VFX
  SKILL_TALISMAN_FIST_ICON: 'skill_talisman_fist_icon',
  BULLET_FIST_VFX: 'bullet_fist_vfx',

  // Props
  PROP_CHEST: 'prop_chest',
  PROP_GRAVE: 'prop_grave',
  PROP_PILLAR: 'prop_pillar',
  PROP_EXP_GEM: 'prop_exp_gem',
} as const;


/**
 * Phaser Animation Keys
 */
export const ANIMATION_KEYS = {
  KLAHAN_IDLE: 'klahan_idle',
  KLAHAN_WALK: 'klahan_walk',

  // Minions
  MINION_WALK: (name: string) => `${name}_walk`,
  MINION_ATTACK: (name: string) => `${name}_attack`,
  MINION_DEATH: (name: string) => `${name}_death`,

  // Bosses
  BOSS_IDLE: (name: string) => `${name}_idle`,
  BOSS_ATTACK: (name: string) => `${name}_attack`,
  BOSS_SKILL: (name: string) => `${name}_skill`,
  BOSS_DEATH: (name: string) => `${name}_death`,
} as const;

/**
 * combatParameters.ts — ค่าคงที่ระบบต่อสู้ ตัวเลขดาเมจลอย และดวงวิญญาณ EXP
 * ปราศจากการใส่ตัวเลขลอยๆ (No Magic Numbers)
 */
export const COMBAT_PARAMS = {
  // พูลและการแสดงผลตัวเลขดาเมจลอย (Floating Damage Text)
  DAMAGE_TEXT: {
    POOL_INITIAL_SIZE: 40,
    POOL_MAX_SIZE: 100,
    DEPTH: 1000,
    NORMAL_FONT_SIZE: 24,
    CRIT_FONT_SIZE: 34,
    NORMAL_COLOR: '#ffffff',
    CRIT_COLOR: '#ffe600',
    STROKE_COLOR: '#000000',
    NORMAL_STROKE_THICKNESS: 5,
    CRIT_STROKE_THICKNESS: 8,
    DRIFT_Y: -50,
    DURATION_MS: 600,
    CRIT_DURATION_MS: 800,
  },

  // พูลและการทำงานของดวงวิญญาณ EXP (ExpGemPool)
  EXP_GEM: {
    POOL_INITIAL_SIZE: 50,
    POOL_MAX_SIZE: 150,
    DEPTH: 8,
    VISUAL_SCALE: 0.16,
    PICKUP_RADIUS: 140,
    COLLECT_RADIUS: 28,
    MAGNET_SPEED: 420,
    FLOAT_AMPLITUDE: 5,
    FLOAT_SPEED_RAD: 0.006,
  },

  // การตรวจจับการชนและการโจมตีระหว่าง Entity
  COLLISION: {
    DEFAULT_ATTACK_COOLDOWN_MS: 800,
  },
} as const

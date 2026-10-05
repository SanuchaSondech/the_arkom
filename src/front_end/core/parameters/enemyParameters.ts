/**
 * enemyParameters.ts — ค่าคงที่สเกลศัตรู Hitbox และพฤติกรรมของมอนสเตอร์
 * ปราศจากการใส่ตัวเลขลอยๆ (No Magic Numbers)
 */
export const ENEMY_PARAMS = {
  // สเกลภาพแสดงผลของลูกน้องทั่วไป (Minions 1080p SVG Mockup)
  VISUAL_SCALE: 0.18,

  // ขนาด Master Asset Frame ของมอนสเตอร์
  MASTER_FRAME_SIZE: 1080,

  // สัดส่วนกล่องชน Hitbox จาก Bounding Box ของเนื้อตัวจริง (ครอบตัวและเท้าจริง ไม่รวมช่องว่างรอบนอก)
  HITBOX: {
    WIDTH_RATIO: 0.75,
    HEIGHT_RATIO: 0.85,
  },

  // ความเร็วรอบแอนิเมชันของลูกน้อง
  ANIMATION: {
    WALK_FPS: 6,
    WALK_FRAMES: [0, 1],
    ATTACK_FPS: 8,
    ATTACK_FRAMES: [2],
    DEATH_FPS: 6,
    DEATH_FRAMES: [3],
    DEATH_DURATION_MS: 300,
  },

  // การตอบสนองเมื่อถูกโจมตี (Universal Red Tint Flash & Knockback)
  FEEDBACK: {
    TINT_COLOR: 0xff0000,
    FLASH_DURATION_MS: 90,
    KNOCKBACK_FORCE: 160,
    KNOCKBACK_DURATION_MS: 120,
  },

  // การสปอนและการจัดสรรหน่วยความจำ Pool
  SPAWN: {
    DISTANCE_MIN: 420,
    DISTANCE_MAX: 580,
    POOL_INITIAL_SIZE: 60,
    POOL_MAX_SIZE: 150,
    BOUNDS_PADDING: 40,
  },
} as const

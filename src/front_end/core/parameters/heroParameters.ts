/**
 * heroParameters.ts — ค่าคงที่สเกลตัวละครหลัก ความเร็ว Hitbox และการตอบสนอง
 */
export const HERO_PARAMS = {
  // สเกลภาพแสดงผลของตัวละครหลักบนหน้าจอ (คุมทั้งภาพและขนาดกล่องชนในค่าเดียว)
  VISUAL_SCALE: 0.2,

  // การเคลื่อนที่
  MOVEMENT: {
    DEFAULT_SPEED: 280, // พิกเซลต่อวินาที
    DIAGONAL_NORMALIZATION_FACTOR: 0.70710678118, // 1 / sqrt(2)
  },

  // ขนาด Master Asset Frame
  MASTER_FRAME_SIZE: 1080,

  // สัดส่วนกล่องชนจาก Bounding Box ของภาพจริง (Auto-detected silhouette bounds)
  HITBOX: {
    // สัดส่วนขนาดของ Hitbox เทียบกับภาพวาดจริง (0.85 = 85% คลุมลำตัวพอดี ป้องกันโดนชนปลายเส้นผม)
    WIDTH_RATIO: 0.85,
    HEIGHT_RATIO: 0.95,
  },

  // แอนิเมชัน
  ANIMATION: {
    IDLE_FPS: 3,
    IDLE_FRAMES: [0, 1],
    WALK_FPS: 8,
    WALK_FRAMES: [3, 4, 5, 4], // ลูปเดิน Ping-pong (Walk_0 -> Walk_1 -> Walk_2 -> Walk_1)
  },

  // Universal Red Tint Flash (การตอบสนองเมื่อได้รับดาเมจ)
  FEEDBACK: {
    NORMAL: {
      TINT_COLOR: 0xff0000,
      DURATION_MS: 90,
      SHAKE_DURATION_MS: 60,
      SHAKE_INTENSITY: 0.0025,
    },
    CRITICAL: {
      FILL_WHITE_COLOR: 0xffffff,
      FLASH_WHITE_MS: 40,
      TINT_RED_COLOR: 0xff0000,
      FLASH_RED_MS: 80,
      SHAKE_DURATION_MS: 100,
      SHAKE_INTENSITY: 0.006,
    },
  },
} as const

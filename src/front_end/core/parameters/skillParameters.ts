/**
 * skillParameters.ts — ค่าคงที่สำหรับการแสดงผลสกิล กระสุน อาวุธโคจร และ VFX
 * 1 ไฟล์ = 1 หมวดหมู่: ปราศจากการใส่ตัวเลขลอยๆ (No Magic Numbers)
 */
export const SKILL_PARAMS = {
  // จุดจองพื้นที่ของอวัยวะและเครื่องรางรอบกาย (อ้างอิงตำแหน่งจริงจาก Bounding Box / Hitbox)
  // ไม่มีการ Flip ตามตัวละคร — อาวุธเป็นอิสระต่อบุคคล
  SOCKETS: {
    // หมัดพันยันต์ (ลอยประจำการที่ไหล่ซ้ายและไหล่ขวา)
    FIST_LEFT: {
      OFFSET_X_RATIO: -0.55, // เยื้องซ้ายเทียบกับความกว้าง Hitbox
      OFFSET_Y_RATIO: -0.28, // อยู่ระดับหัวไหล่
    },
    FIST_RIGHT: {
      OFFSET_X_RATIO: 0.55,  // เยื้องขวาเทียบกับความกว้าง Hitbox
      OFFSET_Y_RATIO: -0.28, // อยู่ระดับหัวไหล่
    },
    // การลอยหายใจเบาๆ (Bobbing floating motion)
    BOB_AMPLITUDE: 6,
    BOB_SPEED_RAD: 0.003,
  },

  // สเกลและการจัดระยะกระสุน/เอฟเฟกต์หมัดอาคม (Talisman Fist / Melee VFX)
  MELEE_FIST: {
    VISUAL_SCALE: 0.10,
    IDLE_SCALE: 0.10,   // ขนาดตอนลอยอยู่ตรงไหล่
    FADE_OUT_DURATION_MS: 160, // ระยะเวลาจางหายหลังชกเสร็จ
    ALPHA: 0.95,
    DEPTH: 15, // แสดงอยู่หน้าตัวละคร
    PUNCH_DISTANCE: 220, // ระยะหมัดพุ่งชกออกไป (px)
    // รัศมีการตรวจจับศัตรูรอบตัว (อิงจากจุดกึ่งกลาง Hitbox)
    RADIAL_RANGE: 280,
  },

  // อาวุธลอย/หมุนโคจรรอบตัว (Orbital / Floating Weapons)
  ORBITAL: {
    DEFAULT_RADIUS: 110,       // รัศมีวงโคจรรอบตัวผู้เล่น (px)
    ROTATION_SPEED_RAD: 3.14,  // ความเร็วเชิงมุม (เรเดียนต่อวินาที = ครึ่งรอบ/วิ)
    FLOAT_AMPLITUDE: 8,        // ระยะลอยขึ้นลงเบาๆ (px)
    FLOAT_SPEED: 0.004,        // ความถี่ในการลอย
    VISUAL_SCALE: 0.18,
    DEPTH: 12,
  },

  // ขีปนาวุธพุ่งตรง (Linear Projectiles)
  PROJECTILE: {
    DEFAULT_SPEED: 400,
    MAX_LIFETIME_MS: 3000,
    POOL_INITIAL_SIZE: 30,     // ขนาดตั้งต้นของ Pool กระสุน
    POOL_MAX_SIZE: 150,        // ขนาดสูงสุดที่ยอมให้ขยายใน RAM
  },
} as const

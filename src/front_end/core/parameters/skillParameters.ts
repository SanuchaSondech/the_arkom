/**
 * skillParameters.ts — ค่าคงที่สำหรับการแสดงผลสกิล กระสุน อาวุธโคจร และ VFX
 * 1 ไฟล์ = 1 หมวดหมู่: ปราศจากการใส่ตัวเลขลอยๆ (No Magic Numbers)
 */
export const SKILL_PARAMS = {
  // สเกลและการจัดระยะกระสุน/เอฟเฟกต์หมัดอาคม (Talisman Fist / Melee VFX)
  MELEE_FIST: {
    VISUAL_SCALE: 0.22,
    OFFSET_FORWARD: 65, // ระยะเยื้องไปข้างหน้าทิศที่ตัวละครหัน (px)
    OFFSET_Y: -20,      // ระยะเยื้องแนวตั้งให้อยู่ระดับอก/กำปั้น (px)
    FADE_OUT_DURATION_MS: 120, // ระยะเวลาจางหายหลังชกเสร็จ
    ALPHA: 0.95,
    DEPTH: 15, // แสดงอยู่หน้าตัวละคร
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

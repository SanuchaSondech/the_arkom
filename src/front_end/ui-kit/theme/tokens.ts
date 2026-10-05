/**
 * UI Theme Tokens — โทนสีและค่ามาตรฐานด้านความสวยงาม (Dark Fantasy / Thai Horror Folk)
 * Single Source of Truth สำหรับงานกราฟิกและ UI ทุกคอมโพเนนต์
 */
export const THEME_COLORS = {
  // พื้นหลังและกรอบหน้าต่าง
  BG_DARK: 0x0a0a0c,
  PANEL_BG: 0x141017,
  PANEL_BG_LIGHT: 0x1e1922,
  PANEL_BORDER: 0x3d3244,
  
  // สีทองโบราณ / ยันต์อาคม (Gold & Arcane)
  GOLD_DARK: 0x8a6a2b,
  GOLD_BASE: 0xc29947,
  GOLD_BRIGHT: 0xf5d07a,
  
  // สีแดงเลือด / ดาเมจ / อันตราย (Blood Crimson)
  BLOOD_DARK: 0x540b16,
  BLOOD_BASE: 0xa4161a,
  BLOOD_BRIGHT: 0xe5383b,
  
  // สีวิญญาณ / พราย / EXP (Ghost Green)
  GHOST_DARK: 0x0f4c3a,
  GHOST_BASE: 0x2ec4b6,
  GHOST_BRIGHT: 0x52b788,
  
  // ตัวหนังสือ (Text Colors)
  TEXT_PRIMARY: '#f8f9fa',
  TEXT_MUTED: '#a098a6',
  TEXT_GOLD: '#f5d07a',
  TEXT_CRIMSON: '#ff4d6d',
  TEXT_STROKE: '#050305',
}

export const DEPTHS = {
  GROUND: 0,
  DROPS: 10,
  CHARACTERS: 50,
  PROJECTILES: 80,
  EFFECTS: 100,
  HUD: 500,
  MODAL_BACKDROP: 900,
  MODAL: 1000,
  TOAST: 2000,
}

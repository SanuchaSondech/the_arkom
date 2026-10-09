/**
 * uiParameters.ts — ค่าคงที่สำหรับขนาด ตำแหน่ง และแอนิเมชันของส่วนติดต่อผู้ใช้ (UI Elements)
 */
export const UI_PARAMS = {
  // ปุ่มกดพร้อมสัมผัส (Tactile Button Standards)
  BUTTON: {
    DEFAULT_WIDTH: 320,
    DEFAULT_HEIGHT: 60,
    SCALE_HOVER: 1.05,
    SCALE_DOWN: 0.95,
    TWEEN_HOVER_MS: 100,
    TWEEN_DOWN_MS: 60,
    TWEEN_UP_MS: 140,
    BORDER_WIDTH: 2,
    BORDER_WIDTH_HOVER: 3,
  },

  // หน้าเลือกหมอผี (Character Select Scene)
  CHAR_SELECT: {
    TITLE_Y: 60,
    DETAIL_PANEL: {
      Y_RATIO: 0.36,
      WIDTH: 1200,
      HEIGHT: 320,
      STROKE_WIDTH: 3,
    },
    PORTRAIT_FRAME: {
      OFFSET_X_FROM_CENTER: -440,
      WIDTH: 220,
      HEIGHT: 270,
      PADDING_RATIO: 0.9,
    },
    TEXT_OFFSETS: {
      NAME_OFFSET_X: -300,
      DESC_Y_RATIO: 0.23,
      STATS_Y_RATIO: 0.29,
      STATS_LINE_SPACING: 8,
    },
    CARDS: {
      Y_RATIO: 0.68,
      WIDTH: 280,
      HEIGHT: 160,
      SPACING_X: 320,
    },
    NAV_BUTTONS: {
      BOTTOM_MARGIN: 80,
      CONFIRM_OFFSET_X: 200,
      CONFIRM_WIDTH: 320,
      BACK_OFFSET_X: -200,
      BACK_WIDTH: 240,
    },
  },

  // หน้าจอสนามรบ HUD (In-Game HUD & Ghost Bar)
  HUD: {
    DEPTH: 500,
    PADDING: {
      X: 32,
      Y: 24,
    },
    HP_BAR: {
      WIDTH: 360,
      HEIGHT: 26,
      BORDER_WIDTH: 2,
      GHOST_DELAY_MS: 300,
      GHOST_DURATION_MS: 400,
      LOW_HP_THRESHOLD: 0.25,
      PULSE_DURATION_MS: 450,
      FILL_COLOR: 0xa4161a,
      GHOST_COLOR: 0xf77f00,
      BG_COLOR: 0x141017,
      BORDER_COLOR: 0xc29947,
    },
    EXP_BAR: {
      WIDTH: 360,
      HEIGHT: 12,
      BORDER_WIDTH: 1.5,
      FILL_COLOR: 0x2ec4b6,
      DEBT_COLOR: 0x7209b7,
      BG_COLOR: 0x141017,
      BORDER_COLOR: 0x52b788,
    },
    WAVE_TRACKER: {
      WIDTH: 260,
      HEIGHT: 54,
      BORDER_WIDTH: 2,
      BG_ALPHA: 0.9,
    },
    GOLD_COUNTER: {
      WIDTH: 140,
      HEIGHT: 44,
      BORDER_WIDTH: 2,
      OFFSET_RIGHT: 120,
    },
    PAUSE_BUTTON: {
      WIDTH: 52,
      HEIGHT: 44,
      BORDER_WIDTH: 2,
      OFFSET_RIGHT: 40,
    },
    BOSS_HP_BAR: {
      WIDTH: 800,
      HEIGHT: 28,
      BORDER_WIDTH: 2,
      BOTTOM_MARGIN: 40,
    },
  },

  // หน้าจอสนามรบ HUD (Run Scene HUD Overlay)
  RUN_HUD: {
    DEPTH: 1000,
    INFO_PANEL: {
      Y: 75,
      WIDTH: 1260,
      HEIGHT: 110,
      ALPHA: 0.92,
      STROKE_WIDTH: 2,
    },
    TEXT_Y: {
      TITLE: 40,
      GUIDE: 72,
      STATUS: 102,
    },
    BACK_BUTTON: {
      OFFSET_RIGHT: 150,
      Y: 75,
      WIDTH: 200,
      HEIGHT: 48,
    },
    NOTIFICATION: {
      SPAWN_Y: 160,
      TARGET_Y: 135,
      DURATION_MS: 1200,
    },
  },

  // หน้าต่างเลเวลอัปและการ์ดสกิล (Level-Up Cards Modal)
  LEVEL_UP: {
    DEPTH: 2000,
    VIGNETTE_ALPHA: 0.82,
    CARD: {
      WIDTH: 240,
      HEIGHT: 380,
      SPACING_X: 270,
      Y: 460,
      BORDER_WIDTH: 2.5,
      SCALE_HOVER: 1.05,
      STAGGER_DELAY_MS: 85,
      TWEEN_SPRING_MS: 480,
    },
    DETAIL_MODAL: {
      WIDTH: 1040,
      HEIGHT: 520,
      LEFT_CARD_WIDTH: 320,
      LEFT_CARD_HEIGHT: 440,
      RIGHT_BOX_WIDTH: 640,
      RIGHT_BOX_HEIGHT: 320,
      BORDER_WIDTH: 3,
    },
    BUTTONS: {
      REROLL_WIDTH: 240,
      SKIP_WIDTH: 240,
      HEIGHT: 54,
      BOTTOM_OFFSET_Y: 130,
    },
  },
} as const


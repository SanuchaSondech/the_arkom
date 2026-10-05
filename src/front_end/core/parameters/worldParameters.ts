/**
 * worldParameters.ts — ค่าคงที่สำหรับแผนที่ สนามรบ การปูพื้น และพิกัดฉาก
 */
export const WORLD_PARAMS = {
  // แผ่นพื้นขนาด 1080p
  TILE_SIZE: 1080,

  // ขนาดตารางสนามรบ (9x9 แผ่น)
  GRID_COLS: 9,
  GRID_ROWS: 9,

  // ขนาดพื้นที่สนามรบรวม (9720 x 9720 px)
  get TOTAL_WIDTH(): number {
    return this.TILE_SIZE * this.GRID_COLS
  },
  get TOTAL_HEIGHT(): number {
    return this.TILE_SIZE * this.GRID_ROWS
  },

  // จุดเกิดมาตรฐานกึ่งกลางสนามรบ
  get DEFAULT_SPAWN_X(): number {
    return this.TOTAL_WIDTH / 2
  },
  get DEFAULT_SPAWN_Y(): number {
    return this.TOTAL_HEIGHT / 2
  },

  // แท่นอาคมมาร์กเกอร์จุดเกิด
  SPAWN_MARKER: {
    RADIUS: 50,
    STROKE_THICKNESS: 3,
    ALPHA: 0.25,
  },
} as const

/**
 * displayParameters.ts — ค่าคงที่สำหรับการแสดงผล หน้าจอ กล้อง และ Safe Area
 */
export const DISPLAY_PARAMS = {
  // ความละเอียดอ้างอิงระดับ Full HD (16:9)
  GAME_WIDTH: 1920,
  GAME_HEIGHT: 1080,
  CENTER_X: 960,
  CENTER_Y: 540,

  // ระยะ Safe Area ขอบจอ
  SAFE_PADDING: 32,

  // การทำงานของกล้อง (Camera)
  CAMERA: {
    LERP_X: 0.08,
    LERP_Y: 0.08,
    MANUAL_PAN_SPEED: 1200, // ความเร็วเลื่อนกล้องด้วยมือ (px/s)
  },
} as const

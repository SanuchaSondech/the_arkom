/**
 * 🎬 Sprite & Animation Type Definitions (ตามมาตรฐาน DESIGN_RULES.md)
 * 
 * ความหมาย: โครงสร้างข้อมูลสำหรับกำหนดขนาดเฟรม สไปรต์ชีต และรายการแอนิเมชันของวัตถุในเกม
 * มาตรฐานภาพ: 128x128 px สเกลหลัก (บอส 256x256 px) นามสกุล .webp
 */

export interface FrameAnimationDef {
  /** ชื่อคีย์ของแอนิเมชัน เช่น 'idle', 'walk_down', 'move', 'attack', 'hurt', 'death' */
  key: string
  /** ลำดับหมายเลขเฟรม เช่น [0, 1, 2, 1] สำหรับลูป Ping-Pong */
  frames: number[]
  /** ความเร็วในการเล่นแอนิเมชัน (เฟรมต่อวินาที) */
  frameRate: number
  /** การวนลูป (-1 = วนลูปไม่รู้จบ, 0 = เล่นครั้งเดียวจบ) */
  repeat: number
}

export interface SpriteSheetConfig {
  /** คีย์ชื่อ Texture ใน Phaser Cache */
  textureKey: string
  /** Path ของไฟล์รูปภาพ (.webp) */
  imagePath?: string
  /** ความกว้างต่อ 1 เฟรม (พิกเซล) มาตรฐานคือ 128 (บอส 256) */
  frameWidth: number
  /** ความสูงต่อ 1 เฟรม (พิกเซล) มาตรฐานคือ 128 (บอส 256) */
  frameHeight: number
  /** จำนวนเฟรมทั้งหมด */
  totalFrames?: number
  /** รายการแอนิเมชันสำเร็จรูปสำหรับเรียก scene.anims.create() */
  animations: FrameAnimationDef[]
}

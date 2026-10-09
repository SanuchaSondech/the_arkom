/**
 * 🔘 TactileButtonOptions — ตัวเลือกสำหรับปุ่มกด Tactile UI
 * 
 * ความหมาย: ค่ากำหนดขนาด สี ฟอนต์ และการตอบสนองเมื่อกดปุ่ม
 * การนำไปใช้: TactileButton นำไปสร้างปุ่มกดพร้อมเอฟเฟกต์การกด ยุบตัว และเสียง
 */
export interface TactileButtonOptions {
  width?: number
  height?: number
  bgColor?: number
  borderColor?: number
  backgroundColor?: number
  hoverColor?: number
  textColor?: string
  fontSize?: string
  fontFamily?: string
  onClick?: () => void
}


/**
 * 📐 SilhouetteBounds — ขอบเขตตำแหน่งและจุดอ้างอิงภาพเงาตัวละคร
 * 
 * ความหมาย: จุดกึ่งกลางและฐานรองตัวละครสำหรับจัดวาง UI หรือประกบเอฟเฟกต์
 * การนำไปใช้: ระบบจัด Layout ในหน้าจอต่างๆ (เช่น CharSelect, HUD)
 */
export interface SilhouetteBounds {
  x: number
  y: number
  width: number
  height: number
  centerX: number
  centerY: number
  bottomY?: number
}

/**
 * 🩸 GhostBarOptions — ตัวเลือกสำหรับคอมโพเนนต์หลอดเลือด 2 ชั้น (Ghost Damage Bar)
 * 
 * ความหมาย: ค่ากำหนดขนาด สี และระยะเวลาหน่วงของแถบเลือดและแถบ Ghost Bar
 * การนำไปใช้: GhostBar ใน ui-kit/feedback/
 */
export interface GhostBarOptions {
  width: number
  height: number
  fillColor?: number
  ghostColor?: number
  bgColor?: number
  borderColor?: number
  borderWidth?: number
  ghostDelayMs?: number
  ghostDurationMs?: number
  lowHpThreshold?: number
  showText?: boolean
  label?: string
}

/**
 * 🔮 ExpBarOptions — ตัวเลือกสำหรับคอมโพเนนต์หลอด EXP และแถบหนี้ติดลบ
 * 
 * ความหมาย: ค่ากำหนดขนาด สี และการแสดงผลหลอดวิญญาณ EXP
 * การนำไปใช้: ExpBar ใน ui-kit/feedback/
 */
export interface ExpBarOptions {
  width: number
  height: number
  fillColor?: number
  debtColor?: number
  bgColor?: number
  borderColor?: number
  borderWidth?: number
  showText?: boolean
}

/**
 * 🃏 LevelUpCardViewData — ข้อมูลสำหรับการ์ดแสดงผลในหน้าเลเวลอัป
 */
export interface LevelUpCardViewData {
  id: number | string
  title: string
  subtitle: string
  description: string
  iconKey?: string
  levelText: string
  isMaxLevel?: boolean
  kind: 'skill' | 'heal' | 'gold'
  rawSkillId?: number
}

/**
 * 🎴 LevelUpModalOptions — ตัวเลือกสำหรับหน้าต่าง Level-Up Modal
 */
export interface LevelUpModalOptions {
  onCardSelected?: (skillId: number) => void
  onFallbackSelected?: (kind: 'heal' | 'gold') => void
  onReroll?: () => void
  onSkip?: () => void
  onClose?: () => void
}


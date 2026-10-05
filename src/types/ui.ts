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


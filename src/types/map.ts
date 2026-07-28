import type { MapMasterData } from './masterData'

/**
 * 🗺️ DetailedMapDTO — ข้อมูลแผนที่แบบรายละเอียดครบถ้วน
 * 
 * ความหมาย: รวบรวมข้อมูลแผนที่ทั้งหมด (ชื่อ, คำอธิบาย, รูปภาพ, ความกว้าง, ความสูง)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดหน้าเลือกแมพ และสร้างขอบเขตฉากการเล่นใน Phaser
 */
export interface DetailedMapDTO extends MapMasterData {}

/**
 * 🔊 SettingsData — โครงสร้างข้อมูลการตั้งค่าเกม
 * 
 * ความหมาย: ค่าความดังเสียงเอฟเฟกต์และเสียงเพลงประกอบ
 * การนำไปใช้: SaveManager และหน้า UI Setting ใช้อ่าน/ปรับเสียงเกม
 */
export interface SettingsData {
  sfxVolume: number
  bgmVolume: number
}

/**
 * 💾 PermanentSaveData — ข้อมูลเซฟถาวรของผู้เล่น
 * 
 * ความหมาย: ข้อมูลสะสมระยะยาวที่ไม่หายเมื่อเล่นจบ เช่น เงินสะสม, ตัวละคร/คลาส/แมพที่ปลดล็อกแล้ว
 * การนำไปใช้: SaveManager ใช้อ่าน/เขียนลง LocalStorage ถาวร และหน้า Menu ใช้อ่านสถานะการปลดล็อก
 */
export interface PermanentSaveData {
  gold: number
  unlockedCharacters: number[]
  unlockedClasses: number[]
  unlockedMaps: number[]
  settings: SettingsData
}

/**
 * 📸 ActiveRunSnapshot — ข้อมูลเซฟชั่วคราวขณะเล่นในด่าน
 * 
 * ความหมาย: ภาพรวมสถานะเกมขณะเล่นค้างอยู่ (ตำแหน่ง X/Y, HP, Wave, XP, ไอเทมที่ถือ)
 * การนำไปใช้: SaveManager ใช้ออโต้เซฟเมื่อพับจอ/ปิดแอป และใช้ดึงข้อมูลกลับมาเล่นต่อเมื่อผู้เล่นกด Continue
 */
export interface ActiveRunSnapshot {
  timestamp: number
  mapId: number
  characterId: number
  currentWave: number
  playerHp: number
  playerXP: number
  playerLevel: number
  playerX: number
  playerY: number
  equippedSkillIds: number[]
  inventoryItemIds: number[]
}

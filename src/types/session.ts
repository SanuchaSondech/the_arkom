/**
 * 🕹️ GamePhase — สถานะเฟสการเล่นปัจจุบันในด่าน
 */
export enum GamePhase {
  /** อยู่ในกลุ่มหน้าเมนู ยังไม่มีรอบการเล่นที่ active */
  MAIN_MENU = 'MAIN_MENU',
  /** กำลังเดินสู้ในด่านตามปกติ */
  RUNNING = 'RUNNING',
  /** หยุดเกมเพื่อเลือกการ์ดสกิลเมื่อเลเวลอัป */
  PAUSED_LEVEL_UP = 'PAUSED_LEVEL_UP',
  /** หยุดเกมเพื่อเปิดหีบบอสสุ่มไอเทม */
  PAUSED_CHEST = 'PAUSED_CHEST',
  /** จบรอบการเล่นด้วยความพ่ายแพ้ */
  GAME_OVER = 'GAME_OVER',
  /** จบรอบการเล่นด้วยชัยชนะ */
  VICTORY = 'VICTORY',
}

/**
 * 🎮 InitialSessionConfig — โครงสร้างข้อมูลตั้งค่าเริ่มต้นเมื่อเริ่มรอบการเล่นใหม่
 * ความหมาย: ข้อมูลตั้งค่าเริ่มต้นของรอบการเล่น (ตัวละคร, แมพ, เลือดเริ่มต้น)
 * การนำไปใช้: Back-End (`CharacterService`) ส่งให้ Data Layer (`GameSessionManager.startNewSession`) เพื่อตั้งค่าเริ่มต้นใน RAM
 */
export interface InitialSessionConfig {
  characterId: number
  mapId: number
  initialHp: number
}

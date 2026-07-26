import type {
  ActiveRunSnapshot,
  ActiveStatusEffectSnapshot,
  InitialSessionConfig,
  GamePhase,
  SkillCooldownSnapshot,
} from '../../types'

export type {
  ActiveStatusEffectSnapshot,
  InitialSessionConfig,
  GamePhase,
  SkillCooldownSnapshot,
}

/**
 * 🎮 IGameSessionManager — Interface สำหรับถือ Pure Runtime State (Spring Boot Style Contract)
 */
export interface IGameSessionManager {
  /**
   * Input: config - ค่าเริ่มต้นของการเล่นรอบใหม่ (characterId, mapId, initialHp)
   * Process: ตั้งค่าเริ่มต้นทั้งหมดใน Session ใหม่ (wave=1, level=1, xp=0, active=true, phase=RUNNING)
   * Output: void
   */
  startNewSession(config: InitialSessionConfig): void

  /**
   * Input: snapshot - ข้อมูลสถานะการเล่นที่เคยบันทึกไว้ค้างอยู่
   * Process: คืนค่าตำแหน่ง, HP, wave, เลเวล และไอเทม จาก Snapshot กลับเข้า Session
   * Output: void
   */
  restoreFromSnapshot(snapshot: ActiveRunSnapshot): void

  /**
   * Input: ไม่มี
   * Process: ถ่ายภาพรวมสถานะปัจจุบันของเกมในด่านส่งออกไปเพื่อออโต้เซฟ
   * Output: ActiveRunSnapshot (ถ้าระบบเล่นอยู่) หรือ null (ถ้าไม่ได้เล่น)
   */
  getSnapshot(): ActiveRunSnapshot | null

  /**
   * Input: ไม่มี
   * Process: สั่งจบ Session ปรับสถานะ active เป็น false โดยไม่เปลี่ยน GamePhase
   *          เหตุผลของการจบ Session ต้องถูกกำหนดและอนุมัติโดย Back-End ก่อน
   * Output: void
   */
  endSession(): void

  /**
   * Input: ไม่มี
   * Process: ตรวจสอบว่าขณะนี้กำลังอยู่ในด่าน/รันการเล่นหรือไม่
   * Output: boolean (true = กำลังเล่น, false = ไม่ได้เล่น)
   */
  isSessionActive(): boolean

  /**
   * Input: ไม่มี
   * Process: ดึงเฟสสถานะการเล่นปัจจุบันของเกม (เช่น RUNNING, PAUSED_LEVEL_UP, GAME_OVER)
   * Output: GamePhase
   */
  getGamePhase(): GamePhase

  /**
   * Input: phase - เฟสสถานะการเล่นใหม่
   * Process: อัปเดตเฟสสถานะการเล่นใน Session
   * Output: void
   */
  setGamePhase(phase: GamePhase): void

  /**
   * Input: ไม่มี
   * Process: ดึง ID ตัวละครที่เลือกเล่นในรอบปัจจุบัน
   * Output: number (Character ID)
   */
  getSelectedCharacterId(): number

  /**
   * Input: ไม่มี
   * Process: ดึง ID แผนที่ที่เลือกเล่นในรอบปัจจุบัน
   * Output: number (Map ID)
   */
  getSelectedMapId(): number

  /**
   * Input: ไม่มี
   * Process: ดึงหมายเลข Wave ปัจจุบันที่กำลังเล่น
   * Output: number (Wave number)
   */
  getCurrentWave(): number

  /**
   * Input: wave - หมายเลข Wave ใหม่
   * Process: อัปเดตหมายเลข Wave ใน Session
   * Output: void
   */
  setCurrentWave(wave: number): void

  /**
   * Input: ไม่มี
   * Process: ดึงค่า HP ปัจจุบันของผู้เล่น
   * Output: number (Current HP)
   */
  getPlayerHp(): number

  /**
   * Input: hp - ค่า HP ใหม่
   * Process: อัปเดตค่า HP ปัจจุบันของผู้เล่นใน Session
   * Output: void
   */
  setPlayerHp(hp: number): void

  /**
   * Input: x - พิกัดแนวนอน, y - พิกัดแนวตั้ง
   * Process: อัปเดตพิกัดตำแหน่งของผู้เล่นบนแผนที่
   * Output: void
   */
  setPlayerPosition(x: number, y: number): void

  /**
   * Input: ไม่มี
   * Process: ดึงพิกัดตำแหน่ง X และ Y ปัจจุบันของผู้เล่น
   * Output: { x: number; y: number }
   */
  getPlayerPosition(): { x: number; y: number }

  /**
   * Input: ไม่มี
   * Process: ดึงรายชื่อ ID สกิลทั้งหมดที่ผู้เล่นติดตั้งอยู่
   * Output: number[] (Array ของ Skill ID)
   */
  getEquippedSkillIds(): number[]

  /**
   * Input: skillIds - รายชื่อ ID สกิลที่ผู้เล่นติดตั้ง
   * Process: แทนที่รายการสกิลใน Runtime State โดยไม่คำนวณ Stat
   * Output: void
   */
  setEquippedSkillIds(skillIds: number[]): void

  /**
   * Input: ไม่มี
   * Process: ดึงรายชื่อ ID ไอเทมทั้งหมดที่ผู้เล่นถืออยู่
   * Output: number[] (Array ของ Item ID)
   */
  getInventoryItemIds(): number[]

  /**
   * Input: itemIds - รายชื่อ ID ไอเทมที่ผู้เล่นถืออยู่
   * Process: แทนที่รายการไอเทมใน Runtime State โดยไม่คำนวณ Stat
   * Output: void
   */
  setInventoryItemIds(itemIds: number[]): void

  /**
   * ดึง/แทนที่คูลดาวน์ที่เหลืออยู่ของสกิลใน Runtime State
   */
  getSkillCooldowns(): SkillCooldownSnapshot[]
  setSkillCooldowns(cooldowns: SkillCooldownSnapshot[]): void

  /**
   * ดึง/แทนที่สถานะที่กำลังมีผลกับผู้เล่นใน Runtime State
   */
  getActiveStatusEffects(): ActiveStatusEffectSnapshot[]
  setActiveStatusEffects(effects: ActiveStatusEffectSnapshot[]): void
}

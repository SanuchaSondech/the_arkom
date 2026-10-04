export * from '../../types'

import type {
  ActiveRunSnapshot,
  ActiveStatusEffectSnapshot,
  InitialSessionConfig,
  GamePhase,
  SkillCooldownSnapshot,
  EquippedSkillEntry,
  WaveSubPhase,
} from '../../types'

/**
 * 🎮 IGameSessionManager — Interface สำหรับถือ Pure Runtime State ของรอบการเล่น (In-Memory Session)
 */
export interface IGameSessionManager {
  // ==========================================
  // 🔄 SESSION LIFECYCLE & GAME PHASE
  // ==========================================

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

  // ==========================================
  // 🌊 WAVE PROGRESSION STATE
  // ==========================================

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
   * Process: ดึงเวลาที่ผ่านไปใน Wave ปัจจุบัน (วินาที)
   * Output: number
   */
  getWaveElapsedSec(): number

  /**
   * Input: seconds - เวลาที่ผ่านไป (วินาที)
   * Process: อัปเดตเวลาที่ผ่านไปใน Wave ปัจจุบัน
   * Output: void
   */
  setWaveElapsedSec(seconds: number): void

  /**
   * Input: deltaSeconds - เวลาที่เพิ่มขึ้น (วินาที)
   * Process: บวกเพิ่มเวลาที่ผ่านไปใน Wave
   * Output: number (เวลาสะสมล่าสุด)
   */
  addWaveElapsedSec(deltaSeconds: number): number

  /**
   * Input: ไม่มี
   * Process: ดึงเฟสย่อยของ Wave ปัจจุบัน (เช่น SPAWNING, BOSS_ARRIVED)
   * Output: WaveSubPhase
   */
  getWavePhase(): WaveSubPhase

  /**
   * Input: phase - เฟสย่อยใหม่ของ Wave
   * Process: อัปเดตเฟสย่อยของ Wave ใน Session
   * Output: void
   */
  setWavePhase(phase: WaveSubPhase): void

  // ==========================================
  // 👤 PLAYER RUNTIME STATE (HP, XP, Position)
  // ==========================================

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
   * Input: ไม่มี
   * Process: ดึงค่า XP ปัจจุบันของผู้เล่นในรอบการเล่น
   * Output: number (Current XP)
   */
  getPlayerXp(): number

  /**
   * Input: xp - ค่า XP ใหม่
   * Process: อัปเดตค่า XP ปัจจุบันของผู้เล่นใน Session
   * Output: void
   */
  setPlayerXp(xp: number): void

  /**
   * Input: amount - จำนวน XP ที่ได้รับเพิ่ม
   * Process: บวกเพิ่ม XP สะสมใน Session
   * Output: number (XP รวมล่าสุด)
   */
  addPlayerXp(amount: number): number

  /**
   * Input: ไม่มี
   * Process: ดึงระดับเลเวลปัจจุบันของผู้เล่นในรอบการเล่น
   * Output: number (Current Level)
   */
  getPlayerLevel(): number

  /**
   * Input: level - ระดับเลเวลใหม่
   * Process: อัปเดตระดับเลเวลของผู้เล่นใน Session
   * Output: void
   */
  setPlayerLevel(level: number): void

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

  // ==========================================
  // 🎒 INVENTORY & SKILL LOADOUT STATE
  // ==========================================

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
   * Process: ดึงรายการสกิลที่ติดตั้งอยู่พร้อมเลเวลปัจจุบันทั้งหมด
   * Output: EquippedSkillEntry[]
   */
  getEquippedSkills(): EquippedSkillEntry[]

  /**
   * Input: skills - รายการสกิลพร้อมเลเวลที่จะติดตั้ง
   * Process: แทนที่รายการสกิลและเลเวลใน Session
   * Output: void
   */
  setEquippedSkills(skills: EquippedSkillEntry[]): void

  /**
   * Input: skillId - รหัสสกิลที่ต้องการเพิ่มหรืออัปเกรด
   * Process: หากยังไม่มีจะเพิ่มเป็นเลเวล 1 หากมีอยู่แล้วจะบวกเลเวลขึ้น 1
   * Output: number (เลเวลใหม่ของสกิลนี้)
   */
  addOrUpgradeSkill(skillId: number): number

  /**
   * Input: skillId - รหัสสกิล
   * Process: ตรวจสอบเลเวลของสกิลที่ติดตั้งอยู่
   * Output: number (เลเวลของสกิล, คืน 0 หากยังไม่ได้ติดตั้ง)
   */
  getSkillLevel(skillId: number): number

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
   * Input: ไม่มี
   * Process: ดึงรายการคูลดาวน์ที่เหลืออยู่ของแต่ละสกิลใน Runtime State
   * Output: SkillCooldownSnapshot[]
   */
  getSkillCooldowns(): SkillCooldownSnapshot[]

  /**
   * Input: cooldowns - รายการคูลดาวน์สกิลที่จะอัปเดต
   * Process: แทนที่สถานะคูลดาวน์สกิลทั้งหมดใน Session
   * Output: void
   */
  setSkillCooldowns(cooldowns: SkillCooldownSnapshot[]): void

  /**
   * Input: ไม่มี
   * Process: ดึงรายการสถานะบัฟ/ดีบัฟที่กำลังมีผลกับผู้เล่นใน Runtime State
   * Output: ActiveStatusEffectSnapshot[]
   */
  getActiveStatusEffects(): ActiveStatusEffectSnapshot[]

  /**
   * Input: effects - รายการสถานะเอฟเฟกต์ที่จะอัปเดต
   * Process: แทนที่สถานะบัฟ/ดีบัฟทั้งหมดใน Session
   * Output: void
   */
  setActiveStatusEffects(effects: ActiveStatusEffectSnapshot[]): void

  // ── Rerolls, Skips & Run Gold ─────────────────────────────────────────────

  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนครั้งที่ใช้สุ่มการ์ดใหม่ (Reroll) ในรอบการเล่นปัจจุบัน
   * Output: number
   */
  getRerollsUsed(): number

  /**
   * Input: count - จำนวนครั้งที่สุ่มใหม่
   * Process: อัปเดตจำนวนครั้งที่ใช้สุ่มการ์ดใหม่ใน Session
   * Output: void
   */
  setRerollsUsed(count: number): void

  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนครั้งที่กดข้ามไม่รับสกิล (Skip) ในรอบการเล่นปัจจุบัน
   * Output: number
   */
  getSkipsUsed(): number

  /**
   * Input: count - จำนวนครั้งที่กดข้าม
   * Process: อัปเดตจำนวนครั้งที่กดข้ามไม่รับสกิลใน Session
   * Output: void
   */
  setSkipsUsed(count: number): void

  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนเงินทองที่เก็บสะสมได้ในรอบการเล่นปัจจุบัน
   * Output: number
   */
  getRunGold(): number

  /**
   * Input: amount - จำนวนเงินในรอบการเล่น
   * Process: อัปเดตยอดเงินสะสมของรอบการเล่นปัจจุบันใน Session
   * Output: void
   */
  setRunGold(amount: number): void
}

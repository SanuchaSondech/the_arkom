import type { GamePhase } from './session'
import type { EquippedSkillEntry } from './skill'
import type { WaveSubPhase } from './wave'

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
 * ⏱️ SkillCooldownSnapshot — คูลดาวน์ที่เหลืออยู่ของสกิลหนึ่งรายการ
 *
 * เก็บเฉพาะ Runtime State ที่จำเป็นต่อการเล่นต่อ ส่วนค่าคูลดาวน์เต็ม
 * และการลดคูลดาวน์จาก Stat ให้ Back-End คำนวณจาก Master Data
 */
export interface SkillCooldownSnapshot {
  skillId: number
  remainingMs: number
}

/**
 * 🌀 ActiveStatusEffectSnapshot — สถานะที่กำลังมีผลกับผู้เล่น
 *
 * effectId อ้างอิง Master Data ส่วนค่าที่คำนวณแล้วไม่บันทึกซ้ำ
 * sourceId เป็น optional เพราะบางสถานะอาจไม่ได้เกิดจาก Entity ที่ต้องติดตาม
 */
export interface ActiveStatusEffectSnapshot {
  effectId: number
  remainingMs: number
  stacks: number
  sourceId?: number
}

/**
 * 📸 ActiveRunSnapshot — ข้อมูลเซฟชั่วคราวขณะเล่นในด่าน
 * 
 * ความหมาย: Runtime State ดิบที่จำเป็นต่อการเล่นต่อ
 * ไม่เก็บ Stat ที่คำนวณแล้ว เช่น maxHp, attack หรือ cooldown เต็ม
 * การนำไปใช้: SaveManager ใช้ออโต้เซฟเมื่อพับจอ/ปิดแอป และใช้ดึงข้อมูลกลับมาเล่นต่อเมื่อผู้เล่นกด Continue
 */
export interface ActiveRunSnapshot {
  timestamp: number
  phase: GamePhase
  mapId: number
  characterId: number
  currentWave: number
  playerHp: number
  playerXP: number
  playerLevel: number
  playerX: number
  playerY: number
  equippedSkillIds: number[]
  /** สกิลที่ติดตั้งพร้อมเลเวลปัจจุบัน */
  equippedSkills?: EquippedSkillEntry[]
  inventoryItemIds: number[]
  skillCooldowns: SkillCooldownSnapshot[]
  activeStatusEffects: ActiveStatusEffectSnapshot[]
  /** เวลาที่ผ่านไปใน Wave ปัจจุบัน (วินาที) */
  waveElapsedSec?: number
  /** เฟสย่อยใน Wave เช่น SPAWNING, BOSS_ARRIVED */
  wavePhase?: WaveSubPhase
  /** จำนวนครั้งที่ใช้สุ่มการ์ดใหม่ (Reroll) ไปแล้วในรอบนี้ */
  rerollsUsed?: number
  /** จำนวนครั้งที่กดข้ามไม่รับสกิล (Skip) ไปแล้วในรอบนี้ */
  skipsUsed?: number
  /** เงินทองที่สะสมได้เฉพาะในรอบการเล่นนี้ */
  runGold?: number
}

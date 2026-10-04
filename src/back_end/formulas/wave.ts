import { WAVE_CONFIG } from '../config/gameConfig'
import { rollChance, type RandomFn, defaultRng } from './rng'

/**
 * wave — สูตรและสถานะของระบบคลื่นศัตรู 
 *
 * Loop ตาม requirement.md:
 *   เริ่ม wave → ครบเวลา → ลูกน้องหายหมด → บอสเกิด → บอสตาย → หีบบอส → wave ถัดไป
 * ไฟล์นี้ถือ "กติกาของ loop" ส่วนการเก็บสถานะจริงเป็นหน้าที่ของ GameSessionManager
 */

/** เฟสย่อยภายใน wave หนึ่งรอบ */
export enum WavePhase {
  /** กำลังสปอนลูกน้องตามเวลาปกติ */
  SPAWNING = 'SPAWNING',
  /** หมดเวลา wave แล้ว กำลังเคลียร์ลูกน้องออกจากจอ */
  CLEARING = 'CLEARING',
  /** บอสอยู่บนจอ กำลังสู้กับบอส */
  BOSS_FIGHT = 'BOSS_FIGHT',
  /** บอสตายแล้ว หีบเปิดรอผู้เล่นเลือกไอเทม */
  CHEST_OPEN = 'CHEST_OPEN',
  /** จบ wave นี้เรียบร้อย พร้อมขึ้น wave ถัดไป */
  COMPLETED = 'COMPLETED',
}

/**
 * Input: waveNumber - หมายเลข wave (เริ่มที่ 1)
 * Process: ความยาว wave = min(MAX, FIRST + STEP × (wave - 1))
 *          ตาม requirement "ยิ่ง wave สูงยิ่งใช้เวลานาน" → 60, 80, 100 … 200 วินาทีที่ wave 8
 * Output: วินาที (number)
 */
export function calcWaveDuration(waveNumber: number): number {
  const { FIRST_WAVE_DURATION_SEC, DURATION_STEP_SEC, MAX_WAVE_DURATION_SEC } = WAVE_CONFIG
  const w = Math.max(1, waveNumber)
  return Math.min(MAX_WAVE_DURATION_SEC, FIRST_WAVE_DURATION_SEC + DURATION_STEP_SEC * (w - 1))
}

/**
 * Input: waveNumber - หมายเลข wave, linear, quad - ค่าคงที่ของเส้นโค้ง
 * Process: 1 + linear × (w - 1) + quad × (w - 1)² — wave 1 = 1.0 เสมอ
 * Output: number (ตัวคูณ)
 */
function waveCurve(waveNumber: number, linear: number, quad: number): number {
  const n = Math.max(1, waveNumber) - 1
  return 1 + linear * n + quad * n * n
}

/**
 * Input: waveNumber - หมายเลข wave
 * Process: ตัวคูณเลือดศัตรูแบบเร่งช่วงท้าย (wave 8 = ×5.6)
 * Output: number
 */
export function calcWaveHpMultiplier(waveNumber: number): number {
  return waveCurve(waveNumber, WAVE_CONFIG.HP_LINEAR, WAVE_CONFIG.HP_QUAD)
}

/**
 * Input: waveNumber - หมายเลข wave
 * Process: ตัวคูณพลังโจมตีศัตรู โตช้ากว่าเลือด เพื่อไม่ให้ผู้เล่นตายทันทีช่วงท้าย (wave 8 = ×3.3)
 * Output: number
 */
export function calcWaveAttackMultiplier(waveNumber: number): number {
  return waveCurve(waveNumber, WAVE_CONFIG.ATK_LINEAR, WAVE_CONFIG.ATK_QUAD)
}

/**
 * Input: waveNumber - หมายเลข wave
 * Process: ตัวคูณอัตราการเกิดผี โตแบบเส้นตรง (wave 8 = ×3.1)
 * Output: number
 */
export function calcWaveSpawnMultiplier(waveNumber: number): number {
  return waveCurve(waveNumber, WAVE_CONFIG.SPAWN_LINEAR, 0)
}

/**
 * Input: waveNumber - หมายเลข wave
 * Process: ตัวคูณ EXP ต่อผี โตแบบเส้นตรง (wave 8 = ×1.7)
 * Output: number
 */
export function calcWaveXpMultiplier(waveNumber: number): number {
  return waveCurve(waveNumber, WAVE_CONFIG.XP_LINEAR, 0)
}

/**
 * Input: elapsedSec - เวลาที่ผ่านไปใน wave, durationSec - ความยาว wave
 * Process: ผีเกิดถี่ขึ้นเรื่อยๆ ระหว่าง wave: 1 + RAMP × (elapsed / duration) → ต้น wave ×1.0 ปลาย wave ×1.5
 * Output: number (ตัวคูณอัตราการเกิด ณ เวลานั้น)
 */
export function calcSpawnRampMultiplier(elapsedSec: number, durationSec: number): number {
  if (durationSec <= 0) return 1
  const progress = Math.min(1, Math.max(0, elapsedSec / durationSec))
  return 1 + WAVE_CONFIG.SPAWN_RAMP_IN_WAVE * progress
}

/**
 * Input: baseHp - HP พื้นฐานของศัตรู, hpMultiplier - ตัวคูณประจำ wave
 * Process: สเกล HP ตามความยากของ wave
 * Output: ปริมาณเลือดของ monster (number)
 */
export function calcEnemyHp(baseHp: number, hpMultiplier: number): number {
  return Math.max(1, Math.floor(baseHp * hpMultiplier))
}

/**
 * Input: baseAttack - พลังโจมตีพื้นฐาน, attackMultiplier - ตัวคูณประจำ wave
 * Process: สเกลพลังโจมตีตามความยากของ wave
 * Output: พลังโจมตีของ monster (number)
 */
export function calcEnemyAttack(baseAttack: number, attackMultiplier: number): number {
  return Math.max(0, Math.floor(baseAttack * attackMultiplier))
}

/**
 * Input: spawnRate - อัตราการเกิด (ตัวต่อวินาที ตาม note ใน database.dbml ที่คูณตัวคูณ wave แล้ว)
 * Process: แปลงอัตราการเกิดเป็นระยะเวลาระหว่างการสปอนแต่ละตัว
 * Output: วินาที, Infinity เมื่อ spawnRate <= 0 = ไม่สปอนเลย (number)
 */
export function calcSpawnInterval(spawnRate: number): number {
  if (spawnRate <= 0) return Infinity
  return 1 / spawnRate
}

/**
 * Input: elapsedSec - เวลาที่ผ่านไปใน wave, durationSec - ความยาว wave
 * Process: ตรวจว่าหมดเวลา wave แล้วหรือยัง
 * Output: หมดเวฟ/ยังไม่หมด (boolean)
 */
export function isWaveTimeUp(elapsedSec: number, durationSec: number): boolean {
  return elapsedSec >= durationSec
}

/**
 * Input: deltaSec - เวลาที่ผ่านไปตั้งแต่เฟรมก่อน, secSinceLastElite - เวลาตั้งแต่หัวหน้าตัวก่อน, rng - ตัวสุ่ม
 * Process: ทอยว่าจะสปอนหัวหน้า (elite) ระหว่าง wave หรือไม่
 *          โดยเว้นระยะขั้นต่ำไม่ให้หัวหน้าโผล่ติดกันรัวๆ
 * Output: การเกิดของ monster elite (boolean)
 */
export function shouldSpawnElite(
  deltaSec: number,
  secSinceLastElite: number,
  rng: RandomFn = defaultRng
): boolean {
  if (secSinceLastElite < WAVE_CONFIG.ELITE_MIN_INTERVAL_SEC) return false
  return rollChance(WAVE_CONFIG.ELITE_SPAWN_CHANCE_PER_SEC * deltaSec, rng)
}


/** สัญญาณที่ใช้ขับ state machine ของ wave จากฝั่งผู้เรียก */
export interface WaveTransitionInput {
  phase: WavePhase
  elapsedSec: number
  durationSec: number
  /** ยังมีลูกน้องเหลือบนจอหรือไม่ (front_end เป็นคนนับแล้วส่งเข้ามา) */
  hasAliveMinions: boolean
  /** บอสถูกฆ่าแล้วหรือยัง */
  isBossDefeated: boolean
  /** ผู้เล่นเลือกไอเทมจากหีบแล้วหรือยัง */
  isChestResolved: boolean
}

/**
 * Input: input - สถานะปัจจุบันของ wave
 * Process: ตัดสินว่าเฟสถัดไปควรเป็นอะไร ตาม loop ใน requirement.md
 *          ฟังก์ชันนี้ไม่เก็บสถานะเอง เรียกกี่ครั้งด้วย input เดิมก็ได้ผลเดิมเสมอ
 * Output: WavePhase (คืนเฟสเดิมถ้ายังไม่ถึงเงื่อนไขเปลี่ยน)
 */
export function nextWavePhase(input: WaveTransitionInput): WavePhase {
  switch (input.phase) {
    case WavePhase.SPAWNING:
      return isWaveTimeUp(input.elapsedSec, input.durationSec)
        ? WavePhase.CLEARING
        : WavePhase.SPAWNING

    case WavePhase.CLEARING:
      // ลูกน้องต้องหายหมดจอก่อน บอสถึงจะเกิด
      return input.hasAliveMinions ? WavePhase.CLEARING : WavePhase.BOSS_FIGHT

    case WavePhase.BOSS_FIGHT:
      return input.isBossDefeated ? WavePhase.CHEST_OPEN : WavePhase.BOSS_FIGHT

    case WavePhase.CHEST_OPEN:
      return input.isChestResolved ? WavePhase.COMPLETED : WavePhase.CHEST_OPEN

    case WavePhase.COMPLETED:
      return WavePhase.COMPLETED
  }
}

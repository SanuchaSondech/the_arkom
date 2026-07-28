import type { DetailedEnemyDTO } from '../../data_base/database_services'
import type { WavePhase } from '../formulas'
import type { SpawnPlanEntry } from '../helpers'

export type { WavePhase, SpawnPlanEntry }

/** เหตุการณ์ที่ Back-End สั่งให้ front_end ลงมือทำ */
export enum WaveEventType {
  /** ถึงเวลาสปอนหัวหน้า (elite) ระหว่าง wave */
  SPAWN_ELITE = 'SPAWN_ELITE',
  /** หมดเวลา wave — ให้เคลียร์ลูกน้องออกจากจอทั้งหมด */
  CLEAR_MINIONS = 'CLEAR_MINIONS',
  /** ลูกน้องหมดจอแล้ว — ให้สปอนบอส */
  SPAWN_BOSS = 'SPAWN_BOSS',
  /** บอสตายแล้ว — ให้หยุดเกมและเปิดหีบบอส */
  OPEN_BOSS_CHEST = 'OPEN_BOSS_CHEST',
  /** จบ wave เรียบร้อย — ขึ้น wave ถัดไปได้ */
  WAVE_COMPLETED = 'WAVE_COMPLETED',
}

export interface WaveEvent {
  type: WaveEventType
  /** ศัตรูที่เกี่ยวข้องกับเหตุการณ์ (เช่น บอสหรือหัวหน้าที่ต้องสปอน) */
  enemy?: DetailedEnemyDTO
}

/**
 * REQUEST (data_base): GameSessionManager ยังไม่มีที่เก็บเวลาที่ผ่านไปใน wave
 * และเฟสย่อยของ wave → ตอนนี้ผู้เรียกต้องถือค่าพวกนี้เองแล้วส่งเข้ามาทุกเฟรม
 * ขอเพิ่ม `getWaveElapsedSec/setWaveElapsedSec` และ `getWavePhase/setWavePhase`
 * แล้วจะย้ายมาอ่าน/เขียนใน service ได้ทันทีโดยไม่ต้องแก้ signature
 */
export interface WaveTickInput {
  waveNumber: number
  phase: WavePhase
  /** เวลาที่ผ่านไปใน wave นี้ (วินาที) */
  elapsedSec: number
  /** เวลาที่ผ่านไปตั้งแต่เฟรมก่อน (วินาที) */
  deltaSec: number
  /** เวลาตั้งแต่หัวหน้าตัวล่าสุดเกิด (วินาที) */
  secSinceLastElite: number
  hasAliveMinions: boolean
  isBossDefeated: boolean
  isChestResolved: boolean
}

export interface WaveTickResult {
  /** เฟสหลังประมวลผลเฟรมนี้ — ผู้เรียกต้องเก็บไปใช้เฟรมถัดไป */
  phase: WavePhase
  /** สิ่งที่ต้องลงมือทำในเฟรมนี้ */
  events: WaveEvent[]
  durationSec: number
  remainingSec: number
}

/**
 * IWaveService — บริการควบคุม loop ของ wave
 *
 * ออกแบบเป็น "ฟังก์ชันตัดสินใจ" ที่ไม่เก็บ state เอง
 * front_end เรียก tick() ทุกเฟรมแล้วทำตาม event ที่ได้กลับมา
 */
export interface IWaveService {
  /**
   * Input: input - สถานะ wave ปัจจุบันของเฟรมนี้
   * Process: เดิน state machine ของ wave แล้วสรุปว่าต้องทำอะไรบ้าง
   * Output: WaveTickResult
   */
  tick(input: WaveTickInput): WaveTickResult

  /**
   * Input: waveNumber - หมายเลข wave
   * Process: คำนวณความยาวของ wave (จาก master data ถ้ามี ไม่มีก็ใช้สูตร 1-4 นาที)
   * Output: วินาที
   */
  getWaveDuration(waveNumber: number): number

  /**
   * Input: waveNumber - หมายเลข wave
   * Process: สร้างแผนการสปอนลูกน้องของ wave นั้น (บอสไม่รวมอยู่ในแผน)
   * Output: SpawnPlanEntry[]
   */
  getSpawnPlan(waveNumber: number): SpawnPlanEntry[]

  /**
   * Input: waveNumber - หมายเลข wave
   * Process: หาบอสประจำ wave นั้น
   * Output: DetailedEnemyDTO | null
   */
  getBoss(waveNumber: number): DetailedEnemyDTO | null

  /**
   * Input: ไม่มี
   * Process: เลื่อนไป wave ถัดไปแล้วเขียนกลับเข้า GameSessionManager
   * Output: หมายเลข wave ใหม่
   */
  advanceWave(): number
}

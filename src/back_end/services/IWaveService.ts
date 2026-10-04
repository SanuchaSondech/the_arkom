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
  /** จบ wave เรียบร้อย — เรียก advanceWave() เพื่อขึ้น wave ถัดไป */
  WAVE_COMPLETED = 'WAVE_COMPLETED',
}

export interface WaveEvent {
  type: WaveEventType
  /** ศัตรูที่เกี่ยวข้องกับเหตุการณ์ (เช่น บอสหรือหัวหน้าที่ต้องสปอน) */
  enemy?: DetailedEnemyDTO
}

/**
 * ผลลัพธ์ของ tick() 1 เฟรม
 *
 * ออบเจกต์นี้และ events ถูกใช้ซ้ำทุกเฟรม (ไม่สร้างใหม่ เพื่อไม่ให้เกิด GC)
 * อ่านค่าให้เสร็จภายในเฟรมนั้น ห้ามเก็บ reference ไว้ใช้เฟรมถัดไป
 */
export interface WaveTickResult {
  waveNumber: number
  phase: WavePhase
  /** สิ่งที่ต้องลงมือทำในเฟรมนี้ (ส่วนใหญ่ว่าง) */
  events: readonly WaveEvent[]
  durationSec: number
  remainingSec: number
  /**
   * ตัวคูณระยะห่างการสปอน ณ เฟรมนี้ (1.0 ต้น wave → ประมาณ 0.67 ปลาย wave = ผีเกิดถี่ขึ้น)
   * ช่วงเวลาสปอนจริง = SpawnPlanEntry.intervalSec × spawnIntervalScale
   */
  spawnIntervalScale: number
}

/**
 * IWaveService — บริการควบคุม loop ของ wave
 *
 * เลข wave, เวลาที่ผ่านไป และเฟส back_end เก็บเอง (session + runtime/WaveLoop)
 * front_end เรียก tick() ทุกเฟรม แล้วทำตาม events ที่ได้กลับมา
 */
export interface IWaveService {
  /**
   * Input: deltaSec - เวลาตั้งแต่เฟรมก่อน (วินาที), aliveMinions - จำนวนลูกน้องที่ยังอยู่บนจอ
   * Process: เดินเวลา wave → ทอยสปอนหัวหน้า → เดิน state machine → สรุปเหตุการณ์ที่เกิดตอนเปลี่ยนเฟส
   * Output: WaveTickResult (ออบเจกต์ใช้ซ้ำทุกเฟรม)
   */
  tick(deltaSec: number, aliveMinions: number): WaveTickResult

  /**
   * Input: ไม่มี
   * Process: แจ้งว่าบอสของ wave นี้ตายแล้ว tick() ถัดไปจะส่ง OPEN_BOSS_CHEST
   * Output: void
   */
  notifyBossDefeated(): void

  /**
   * Input: ไม่มี
   * Process: แจ้งว่าผู้เล่นเลือกไอเทมจากหีบบอสแล้ว tick() ถัดไปจะส่ง WAVE_COMPLETED
   * Output: void
   */
  notifyChestResolved(): void

  /**
   * Input: ไม่มี
   * Process: อ่านหมายเลข wave ปัจจุบันจาก session
   * Output: หมายเลข wave (เริ่มที่ 1)
   */
  getCurrentWave(): number

  /**
   * Input: waveNumber - หมายเลข wave (ไม่ส่ง = wave ปัจจุบัน)
   * Process: คำนวณความยาวของ wave (จาก master data ถ้ามี ไม่มีก็ใช้สูตร)
   * Output: วินาที
   */
  getWaveDuration(waveNumber?: number): number

  /**
   * Input: waveNumber - หมายเลข wave (ไม่ส่ง = wave ปัจจุบัน)
   * Process: สร้างแผนการสปอนลูกน้องของ wave นั้น คูณอัตราเกิดตามเลข wave แล้ว (บอสไม่รวมอยู่ในแผน)
   * Output: SpawnPlanEntry[]
   */
  getSpawnPlan(waveNumber?: number): SpawnPlanEntry[]

  /**
   * Input: waveNumber - หมายเลข wave (ไม่ส่ง = wave ปัจจุบัน)
   * Process: หาบอสประจำ wave นั้น
   * Output: DetailedEnemyDTO | null
   */
  getBoss(waveNumber?: number): DetailedEnemyDTO | null

  /**
   * Input: ไม่มี
   * Process: เลื่อนไป wave ถัดไป รีเซ็ตเวลาและเฟส แล้วเขียนกลับเข้า GameSessionManager
   *          และเรียก special tag ON_WAVE_START
   * Output: หมายเลข wave ใหม่
   */
  advanceWave(): number
}

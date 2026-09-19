import type { WaveMasterData, WaveEnemyMasterData } from './masterData'
import type { DetailedEnemyDTO } from './enemy'

/**
 * 🌊 WaveSubPhase — เฟสย่อยของการดำเนินไปใน Wave แต่ละรอบ
 */
export enum WaveSubPhase {
  /** ช่วงเวลาที่มอนสเตอร์ลูกน้องสปอนตามเวลา */
  SPAWNING = 'SPAWNING',
  /** ครบเวลา Wave ลูกน้องหายไป บอสปรากฏตัว */
  BOSS_ARRIVED = 'BOSS_ARRIVED',
  /** บอสถูกกำจัด หยุดเกมเปิดหีบรับรางวัล */
  BOSS_DEFEATED = 'BOSS_DEFEATED',
  /** จบ Wave สมบูรณ์เตรียมเริ่ม Wave ถัดไป */
  COMPLETED = 'COMPLETED',
}

/**
 * 🌊 WaveEnemyDetail — ข้อมูลอัตราการเกิดผีประจำ Wave พร้อมข้อมูลผีแบบฉบับเต็ม
 */
export interface WaveEnemyDetail extends WaveEnemyMasterData {
  /** ข้อมูลผีแบบรายละเอียดฉบับเต็ม (DetailedEnemyDTO) */
  enemy?: DetailedEnemyDTO
}

/**
 * 🌊 DetailedWaveDTO — ข้อมูล Wave แบบรายละเอียดครบถ้วน
 * 
 * ความหมาย: รวบรวมข้อมูล Wave (ชื่อ, เวลาเริ่ม/จบ, ตัวคูณสเกล HP/Atk, รายการผีที่จะเกิดพร้อม spawn_rate)
 * การนำไปใช้: Back-End (`WaveService`, `spawnHelper`) นำไปใช้นับถอยหลังเวลา และสปอนผีในด่านตามจังหวะเวลา
 */
export interface DetailedWaveDTO extends WaveMasterData {
  /** รายการศัตรู/ผีที่จะสปอนใน Wave นี้ พร้อมอัตราการเกิด (spawn_rate) */
  enemies: WaveEnemyDetail[]
}

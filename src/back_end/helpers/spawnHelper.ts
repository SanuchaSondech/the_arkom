import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedEnemyDTO, DetailedWaveDTO } from '../../data_base/database_services'
import { WAVE_CONFIG } from '../config/gameConfig'
import { calcEnemyAttack, calcEnemyHp, calcSpawnInterval } from '../formulas'

/**
 * spawnHelper — เตรียมข้อมูลศัตรูและแผนการสปอนประจำ wave
 */

/**
 * เก็บ sorted wave ไว้ที่ระดับ module เพื่อไม่ต้อง sort ซ้ำทุกเฟรม (240 ครั้ง/วินาทีที่ 120 FPS)
 * null = ยังไม่ได้สร้าง cache ครั้งแรก
 */
let _cachedSortedWaves: DetailedWaveDTO[] | null = null

/** ชื่อประเภทศัตรูตามที่ database.dbml ระบุไว้ */
const ENEMY_TYPE_ELITE = 'elite'
const ENEMY_TYPE_BOSS = 'boss'

/** สเตตัสศัตรูที่สเกลตามความยากของ wave เรียบร้อยแล้ว */
export interface EnemyRuntimeStats {
  enemyId: number
  maxHp: number
  defense: number
  speed: number
  attack: number
  attackCooldown: number
  xpReward: number
  knockbackResist: number
}

/** แผนการสปอนศัตรู 1 ชนิดใน wave หนึ่ง */
export interface SpawnPlanEntry {
  enemyId: number
  /** เว้นกี่วินาทีต่อการเกิด 1 ตัว (Infinity = ไม่สปอน) */
  intervalSec: number
  maxOnScreen: number
}

/**
 * Input: enemy - ข้อมูลศัตรูฉบับเต็ม
 * Process: ตรวจว่าศัตรูตัวนี้เป็นบอสหรือไม่ โดยเทียบชื่อประเภทแบบไม่สนตัวพิมพ์
 * Output: boolean
 */
export function isBoss(enemy: DetailedEnemyDTO): boolean {
  return enemy.enemyType?.name.toLowerCase() === ENEMY_TYPE_BOSS
}

/**
 * Input: enemy - ข้อมูลศัตรูฉบับเต็ม
 * Process: ตรวจว่าศัตรูตัวนี้เป็นหัวหน้า (elite) หรือไม่
 * Output: boolean
 */
export function isElite(enemy: DetailedEnemyDTO): boolean {
  return enemy.enemyType?.name.toLowerCase() === ENEMY_TYPE_ELITE
}

/**
 * Input: ไม่มี
 * Process: ล้าง cache wave เพื่อบังคับโหลดใหม่ครั้งถัดไป ควรเรียกตอนเริ่ม session ใหม่ทุกครั้ง
 * Output: void
 */
export function clearWaveCache(): void {
  _cachedSortedWaves = null
}

/**
 * Input: ไม่มี (internal) — รับประกันว่ามี cache แล้วคืนค่ามา
 * Process: ถ้ายังไม่มี cache จะดึงข้อมูลจาก MasterDataManager และ sort ครั้งเดียว
 * Output: DetailedWaveDTO[] (อาจเป็น [] ถ้ายังไม่มีข้อมูล)
 */
function getSortedWaves(): DetailedWaveDTO[] {
  if (!_cachedSortedWaves) {
    const waves = MasterDataManager.waves.getAll()
    _cachedSortedWaves = [...waves].sort((a, b) => a.time_start - b.time_start)
  }
  return _cachedSortedWaves
}

/**
 * Input: ไม่มี
 * Process: นับจำนวน wave ที่มีข้อมูลจริงใน master data
 *          ใช้แยกว่า wave นั้น "มีข้อมูลของตัวเอง" หรือกำลังเล่นเลยข้อมูลไปแล้ว
 * Output: number
 */
export function getWaveCount(): number {
  return getSortedWaves().length
}

/**
 * Input: waveNumber - หมายเลข wave (เริ่มที่ 1)
 * Process: ใช้ cached sorted waves (sort เพียงครั้งแรกใน session) แล้วหยิบตามลำดับ
 *          (ไม่ใช้ id ตรงๆ เพราะ id ใน master data ไม่รับประกันว่าเรียงตามเวลา)
 *          ถ้า waveNumber เกินจำนวนที่มี จะวนใช้ wave สุดท้ายเพื่อให้เล่นต่อได้ไม่รู้จบ
 * Output: DetailedWaveDTO | null (null เมื่อยังไม่มีข้อมูล wave เลย)
 */
export function getWaveByNumber(waveNumber: number): DetailedWaveDTO | null {
  const sorted = getSortedWaves()
  if (sorted.length === 0) return null
  const index = Math.min(Math.max(0, waveNumber - 1), sorted.length - 1)
  return sorted[index]
}

/**
 * Input: enemyId - ศัตรูที่จะเกิด, wave - wave ปัจจุบัน (null = ยังไม่มีข้อมูล wave)
 * Process: ดึงสเตตัสพื้นฐานของศัตรูแล้วคูณตัวสเกลความยากประจำ wave
 * Output: EnemyRuntimeStats | null (null เมื่อหาศัตรูไม่เจอ)
 */
export function buildEnemyStats(
  enemyId: number,
  wave: DetailedWaveDTO | null
): EnemyRuntimeStats | null {
  const enemy = MasterDataManager.enemies.getRaw(enemyId)
  if (!enemy) return null

  const hpMultiplier = wave?.hp_multiplier ?? WAVE_CONFIG.FALLBACK_HP_MULTIPLIER
  const attackMultiplier = wave?.attack_multiplier ?? WAVE_CONFIG.FALLBACK_ATTACK_MULTIPLIER

  return {
    enemyId: enemy.id,
    maxHp: calcEnemyHp(enemy.hp, hpMultiplier),
    defense: enemy.defense,
    speed: enemy.speed,
    attack: calcEnemyAttack(enemy.attack, attackMultiplier),
    attackCooldown: enemy.attack_cooldown,
    xpReward: enemy.xp_reward,
    knockbackResist: enemy.knockback_resist,
  }
}

/**
 * Input: wave - wave ปัจจุบัน
 * Process: แปลง spawn_rate ของศัตรูแต่ละชนิดเป็นระยะห่างเวลา และเติมเพดานบนจอถ้าไม่ได้ระบุ
 *          ตัดบอสออกจากแผน เพราะบอสเกิดตอนหมดเวลา wave ไม่ได้เกิดระหว่างทาง
 * Output: SpawnPlanEntry[]
 */
export function buildSpawnPlan(wave: DetailedWaveDTO | null): SpawnPlanEntry[] {
  if (!wave) return []

  return wave.enemies
    .filter((entry) => !entry.enemy || !isBoss(entry.enemy))
    .map((entry) => ({
      enemyId: entry.enemy_id,
      intervalSec: calcSpawnInterval(entry.spawn_rate),
      maxOnScreen: entry.max_on_screen ?? WAVE_CONFIG.DEFAULT_MAX_ON_SCREEN,
    }))
    .filter((entry) => Number.isFinite(entry.intervalSec))
}

/**
 * Input: wave - wave ปัจจุบัน
 * Process: หาบอสประจำ wave จากรายการศัตรูที่ผูกกับ wave นั้น
 * Output: DetailedEnemyDTO | null
 */
export function findWaveBoss(wave: DetailedWaveDTO | null): DetailedEnemyDTO | null {
  if (!wave) return null
  const entry = wave.enemies.find((e) => e.enemy && isBoss(e.enemy))
  return entry?.enemy ?? null
}

/**
 * Input: wave - wave ปัจจุบัน
 * Process: รวบรวมหัวหน้า (elite) ทั้งหมดที่มีสิทธิ์โผล่ระหว่าง wave นี้
 * Output: DetailedEnemyDTO[]
 */
export function findWaveElites(wave: DetailedWaveDTO | null): DetailedEnemyDTO[] {
  if (!wave) return []
  return wave.enemies
    .map((e) => e.enemy)
    .filter((e): e is DetailedEnemyDTO => e !== undefined && isElite(e))
}

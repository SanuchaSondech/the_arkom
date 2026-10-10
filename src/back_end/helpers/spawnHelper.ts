import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedEnemyDTO, DetailedWaveDTO } from '../../data_base/database_services'
import { WAVE_CONFIG } from '../config/gameConfig'
import type { SpriteSheetConfig } from '../../types'
import {
  calcEnemyAttack,
  calcEnemyHp,
  calcSpawnInterval,
  calcWaveAttackMultiplier,
  calcWaveDuration,
  calcWaveHpMultiplier,
  calcWaveSpawnMultiplier,
  calcWaveXpMultiplier,
  type EnemyKind,
} from '../formulas'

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

/** ข้อมูลศัตรูครบชุดพร้อมสร้าง Sprite บนจอ สเตตัสสเกลตามความยากของ wave แล้ว */
export interface EnemyRuntimeStats {
  enemyId: number
  name: string
  /** ธรรมดา / หัวหน้า / บอส — ใช้ตัดสินของดรอปและขนาด sprite */
  kind: EnemyKind
  /** ชื่อรูปแบบ AI เช่น rush, surround, patrol, ranged ('' เมื่อไม่ระบุ) */
  aiType: string
  /** path รูปจาก master data ('' เมื่อไม่ระบุ) */
  imagePath: string
  /** ขนาดเฟรมและแอนิเมชันสำหรับสร้าง sprite (undefined เมื่อ data_base ไม่ได้เตรียมไว้) */
  spriteConfig?: SpriteSheetConfig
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
  /** เว้นกี่วินาทีต่อการเกิด 1 ตัว ณ ต้น wave (คูณ spawnIntervalScale จาก tick() ระหว่าง wave) */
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
 * Input: enemy - ข้อมูลศัตรูฉบับเต็ม
 * Process: แปลงประเภทศัตรูเป็นค่าที่สูตรของดรอปใช้
 * Output: EnemyKind
 */
export function getEnemyKind(enemy: DetailedEnemyDTO): EnemyKind {
  if (isBoss(enemy)) return 'boss'
  if (isElite(enemy)) return 'elite'
  return 'normal'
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
    const waves = MasterDataManager.waves.getAll().filter((w) => w.id > 0)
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
 * Input: enemyId - ศัตรูที่จะเกิด, waveNumber - หมายเลข wave, wave - ข้อมูล wave (null = ยังไม่มีข้อมูล)
 * Process: ดึงข้อมูลศัตรูฉบับเต็ม → คูณตัวคูณความยากตามเลข wave (สูตร) × ตัวคูณของแมพ (ตาราง wave)
 *          → EXP คูณตามเลข wave → แนบข้อมูลสำหรับสร้าง sprite
 * Output: EnemyRuntimeStats | null (null เมื่อหาศัตรูไม่เจอ)
 */
export function buildEnemyStats(
  enemyId: number,
  waveNumber: number,
  wave: DetailedWaveDTO | null
): EnemyRuntimeStats | null {
  const enemy = MasterDataManager.enemies.get(enemyId)
  if (!enemy) return null

  const hpMultiplier =
    calcWaveHpMultiplier(waveNumber) * (wave?.hp_multiplier ?? WAVE_CONFIG.FALLBACK_HP_MULTIPLIER)
  const attackMultiplier =
    calcWaveAttackMultiplier(waveNumber) * (wave?.attack_multiplier ?? WAVE_CONFIG.FALLBACK_ATTACK_MULTIPLIER)

  return {
    enemyId: enemy.id,
    name: enemy.name,
    kind: getEnemyKind(enemy),
    aiType: enemy.aiType?.name ?? '',
    imagePath: enemy.image_path ?? '',
    spriteConfig: enemy.spriteConfig,
    maxHp: calcEnemyHp(enemy.hp, hpMultiplier),
    defense: enemy.defense,
    speed: enemy.speed,
    attack: calcEnemyAttack(enemy.attack, attackMultiplier),
    attackCooldown: enemy.attack_cooldown,
    xpReward: Math.round(enemy.xp_reward * calcWaveXpMultiplier(waveNumber)),
    knockbackResist: enemy.knockback_resist,
  }
}

/**
 * Input: wave - ข้อมูล wave, waveNumber - หมายเลข wave
 * Process: อัตราการเกิดของศัตรูแต่ละชนิด × ตัวคูณตามเลข wave → แปลงเป็นระยะห่างเวลา
 *          เติมเพดานบนจอถ้าไม่ได้ระบุ และตัดบอสออก เพราะบอสเกิดตอนหมดเวลา wave
 *          (ระหว่าง wave ให้คูณ intervalSec ด้วย WaveTickResult.spawnIntervalScale ของเฟรมนั้น)
 * Output: SpawnPlanEntry[]
 */
export function buildSpawnPlan(wave: DetailedWaveDTO | null, waveNumber: number): SpawnPlanEntry[] {
  if (!wave) return []
  const spawnMultiplier = calcWaveSpawnMultiplier(waveNumber)

  return wave.enemies
    .filter((entry) => !entry.enemy || !isBoss(entry.enemy))
    .map((entry) => ({
      enemyId: entry.enemy_id,
      intervalSec: calcSpawnInterval(entry.spawn_rate * spawnMultiplier),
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
  if (entry?.enemy) return entry.enemy
  const allBosses = MasterDataManager.enemies.getAll().filter((e) => isBoss(e))
  return allBosses[0] ?? null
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

/**
 * Input: waveNumber - หมายเลข wave
 * Process: ใช้ความยาวจาก master data (time_end - time_start) ถ้ามี
 *          ถ้าไม่มี หรือเล่นเลยจำนวน wave ที่มีข้อมูลไปแล้ว ให้ใช้สูตร
 *          (ไม่ยืมเวลาของ wave สุดท้ายมาใช้ซ้ำ เพราะจะขัดกับ "ยิ่ง wave สูงยิ่งใช้เวลานาน")
 * Output: วินาที
 */
export function resolveWaveDurationSec(waveNumber: number): number {
  if (waveNumber > getWaveCount()) return calcWaveDuration(waveNumber)

  const wave = getWaveByNumber(waveNumber)
  if (wave && wave.time_end !== undefined && wave.time_end !== null) {
    const duration = wave.time_end - wave.time_start
    if (duration > 0) return duration
  }

  return calcWaveDuration(waveNumber)
}

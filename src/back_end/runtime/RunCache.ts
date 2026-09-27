import type { CharacterStats } from '../../types'
import { GameSessionManager, MasterDataManager, SaveManager } from '../../data_base/database_services'
import { WavePhase } from '../formulas'
import { buildEnemyStats, buildPlayerStats, getWaveByNumber, type EnemyRuntimeStats } from '../helpers'
import { getSpecialTagHandler } from '../special_tags'
import { SkillCooldowns } from './SkillCooldowns'

/** tag ที่เตือนไปแล้ว — เตือนครั้งเดียวต่อชื่อ ไม่รก console */
const warnedUnknownTags = new Set<string>()

/**
 * RunCache — ค่าที่ back_end คำนวณแล้วจำไว้ระหว่างรอบการเล่น
 *
 * ทุกค่าในไฟล์นี้ "คำนวณซ้ำได้เสมอ" จาก GameSessionManager + master data
 * จึงไม่ใช่ state จริงของเกม เป็นแค่แคชเพื่อไม่ต้องคำนวณใหม่ทุกครั้งที่ตีโดนหรือทุกเฟรม
 * ถ้าล้างแคชทิ้ง (เช่นตอนโหลดเซฟ) ระบบจะสร้างใหม่เองในครั้งถัดไปที่ถูกเรียก
 *
 * เหตุผลที่ต้องมี: GameSessionManager (data_base) ไม่มีช่องเก็บสเตตัสที่คำนวณแล้ว
 * และ back_end แก้ data_base ไม่ได้ จึงเก็บค่าที่ derive ได้ไว้ฝั่งนี้แทน
 */

/** สถานะ loop ของ wave ที่ละเอียดกว่า WaveSubPhase ใน session */
interface WaveLoopState {
  /** wave ที่ state ชุดนี้เป็นของ (0 = ยังไม่ sync) */
  waveNumber: number
  phase: WavePhase
  durationSec: number
  secSinceLastElite: number
  bossDefeated: boolean
  chestResolved: boolean
}

let playerStats: CharacterStats | null = null
let activeTags: string[] | null = null

/**
 * ตรารับรองว่าแคชสเตตัส/tag เป็นของ session และกระเป๋าชุดไหน
 * session สร้าง array กระเป๋าใหม่ทุกครั้งที่ไอเทมเปลี่ยน เริ่มรอบใหม่ หรือโหลดเซฟ
 * จึงเทียบ reference ได้ใน O(1) ว่าแคชยังใช้ได้ไหม (กันกรณี front_end โหลดเซฟเองตรงๆ)
 */
let stampInventory: readonly number[] | null = null
let stampCharacterId = -1

/**
 * นาฬิกาของรอบ (ms) เดินเมื่อ front_end เรียก GameService.tickPlayer() ทุกเฟรม
 * ใช้กับช่วงอมตะหลังโดนตี และเพดานดูดเลือดต่อวินาที
 * ถ้า front_end ยังไม่เรียก tickPlayer (clockRunning = false) กติกาที่ต้องใช้เวลาจะถูกปิดไว้
 * เพื่อไม่ให้ผู้เล่นอมตะค้างหรือดูดเลือดไม่ได้เลย
 */
let clockMs = 0
let clockRunning = false
let lastHitAtMs = Number.NEGATIVE_INFINITY
let lifestealWindowStartMs = 0
let lifestealHealedInWindow = 0
/** เวลาสะสมที่ยังไม่ครบรอบของ tag ON_INTERVAL (วินาที) */
let tagIntervalAccSec = 0

/**
 * Reroll / Skip — session ยังไม่มีช่องเก็บ (ขอ data_base ไว้ใน DB_REQUESTS.md ข้อ 4)
 * จึงเก็บไว้ฝั่งนี้ก่อน: ปิดเกมแล้วกด "เล่นต่อ" จำนวนครั้งและหนี้ EXP จะรีเซ็ต
 */
let rerollsUsed = 0
let skipsUsed = 0
/** EXP ที่ติดหนี้จากการข้าม (session บีบ XP ต่ำสุด 0 จึงเก็บส่วนที่ติดลบไว้ที่นี่) */
let xpDebt = 0
/** skillId ของการ์ดชุดล่าสุดที่ยื่นให้ผู้เล่น (สุ่มใหม่แล้วไม่ให้ซ้ำชุดเดิม) */
const lastDrawnSkillIds = new Set<number>()

/** เงินที่เก็บได้ในรอบนี้ แต่ยังไม่ได้บันทึกลงเซฟถาวร */
let pendingGold = 0
/** เงินที่เก็บได้ทั้งหมดในรอบนี้ (ใช้คิดโบนัสตอนจบรอบ) */
let runGoldTotal = 0

/**
 * Input: ไม่มี
 * Process: ถ้ากระเป๋าหรือตัวละครใน session ไม่ใช่ชุดเดียวกับตอนสร้างแคช ให้ล้างแคชสเตตัสและ tag
 * Output: void
 */
function validatePlayerStamp(): void {
  const inventory = GameSessionManager.getInventoryItemIds()
  const characterId = GameSessionManager.getSelectedCharacterId()
  if (inventory !== stampInventory || characterId !== stampCharacterId) {
    playerStats = null
    activeTags = null
    SkillCooldowns.invalidateIntervals()
    stampInventory = inventory
    stampCharacterId = characterId
  }
}

let enemyCacheWave = 0
const enemyStatsById = new Map<number, EnemyRuntimeStats>()

const waveLoop: WaveLoopState = {
  waveNumber: 0,
  phase: WavePhase.SPAWNING,
  durationSec: 0,
  secSinceLastElite: 0,
  bossDefeated: false,
  chestResolved: false,
}

export const RunCache = {
  /**
   * Input: ไม่มี
   * Process: คืนสเตตัสสุทธิของผู้เล่นจากแคช ถ้ายังไม่มีจะคำนวณจากตัวละครและไอเทมใน session
   * Output: CharacterStats | null (null เมื่อยังไม่มี session หรือหาตัวละครไม่เจอ)
   */
  getPlayerStats(): CharacterStats | null {
    validatePlayerStamp()
    if (!playerStats && GameSessionManager.isSessionActive()) {
      playerStats = buildPlayerStats({
        characterId: GameSessionManager.getSelectedCharacterId(),
        itemIds: GameSessionManager.getInventoryItemIds(),
      })
    }
    return playerStats
  },

  /**
   * Input: ไม่มี
   * Process: คืน special tag ของไอเทมทุกชิ้นที่ถืออยู่ (ไม่ซ้ำกัน) รวบรวมครั้งเดียวแล้วจำไว้
   * Output: readonly string[]
   */
  getActiveTags(): readonly string[] {
    validatePlayerStamp()
    if (!activeTags) {
      const unique = new Set<string>()
      for (const itemId of GameSessionManager.getInventoryItemIds()) {
        const tags = MasterDataManager.items.get(itemId)?.special_tags
        if (!tags) continue
        for (const tag of tags) {
          // ชื่อ tag ต้องตรงกับที่ลงทะเบียนใน special_tags/index.ts เท่านั้น (เช่น fire_burn ไม่ใช่ fire)
          if (!getSpecialTagHandler(tag)) {
            if (!warnedUnknownTags.has(tag)) {
              warnedUnknownTags.add(tag)
              console.warn(`[back_end] ไอเทม ${itemId} มี special tag "${tag}" ที่ไม่รู้จัก — ดูชื่อที่ใช้ได้ใน back_end/special_tags/README.md`)
            }
            continue
          }
          unique.add(tag)
        }
      }
      activeTags = [...unique]
    }
    return activeTags
  },

  /**
   * Input: ไม่มี
   * Process: ล้างสเตตัสและ tag ที่จำไว้ ต้องเรียกทุกครั้งที่ไอเทมในกระเป๋าเปลี่ยน
   * Output: void
   */
  invalidatePlayer(): void {
    playerStats = null
    activeTags = null
    stampInventory = null
    SkillCooldowns.invalidateIntervals()
  },

  /**
   * Input: amount - เงินที่เพิ่งได้
   * Process: สะสมไว้ในแคชก่อน ไม่เขียนดิสก์ทุกครั้งที่ผีตาย (localStorage ช้า)
   *          จะถูกบันทึกจริงตอน flushGold() เช่น ตอนเซฟ checkpoint หรือจบรอบ
   * Output: void
   */
  addRunGold(amount: number): void {
    if (amount <= 0) return
    pendingGold += amount
    runGoldTotal += amount
  },

  /**
   * Input: ไม่มี
   * Process: คืนเงินทั้งหมดที่เก็บได้ในรอบนี้ (รวมส่วนที่บันทึกไปแล้ว)
   * Output: number
   */
  getRunGold(): number {
    return runGoldTotal
  },

  /**
   * Input: extra - เงินโบนัสที่จะบันทึกไปพร้อมกัน (ค่าเริ่มต้น 0)
   * Process: บันทึกเงินที่ค้างอยู่ + โบนัส ลงเซฟถาวรครั้งเดียว
   * Output: number (จำนวนที่เพิ่งบันทึก)
   */
  flushGold(extra: number = 0): number {
    const amount = pendingGold + Math.max(0, extra)
    pendingGold = 0
    if (amount > 0) SaveManager.addGold(amount)
    return amount
  },

  /**
   * Input: enemyId - ศัตรูที่ต้องการ
   * Process: คืนสเตตัสศัตรูที่สเกลตาม wave ปัจจุบันแล้ว (O(1) หลังเตรียมครั้งแรก)
   *          เปลี่ยน wave เมื่อไหร่ จะเตรียมเฉพาะศัตรูที่อยู่ใน wave นั้นใหม่ทั้งชุด
   * Output: EnemyRuntimeStats | null (null เมื่อหาศัตรูไม่เจอ)
   */
  getEnemyStats(enemyId: number): EnemyRuntimeStats | null {
    const waveNumber = GameSessionManager.getCurrentWave()
    const wave = getWaveByNumber(waveNumber)

    if (enemyCacheWave !== waveNumber) {
      enemyStatsById.clear()
      enemyCacheWave = waveNumber
      for (const entry of wave?.enemies ?? []) {
        const stats = buildEnemyStats(entry.enemy_id, waveNumber, wave)
        if (stats) enemyStatsById.set(entry.enemy_id, stats)
      }
    }

    const cached = enemyStatsById.get(enemyId)
    if (cached) return cached

    // ศัตรูที่ไม่ได้ผูกกับ wave นี้ (เช่น เรียกจากสกิลพิเศษ) สร้างแล้วจำไว้เหมือนกัน
    const built = buildEnemyStats(enemyId, waveNumber, wave)
    if (built) enemyStatsById.set(enemyId, built)
    return built
  },

  /**
   * Input: deltaMs - เวลาที่ผ่านไปตั้งแต่เฟรมก่อน
   * Process: เดินนาฬิกาของรอบ และเริ่มหน้าต่างดูดเลือดใหม่ทุก 1 วินาที
   * Output: void
   */
  advanceClock(deltaMs: number): void {
    clockRunning = true
    clockMs += Math.max(0, deltaMs)
    if (clockMs - lifestealWindowStartMs >= 1000) {
      lifestealWindowStartMs = clockMs
      lifestealHealedInWindow = 0
    }
  },

  /**
   * Input: iframeMs - ความยาวช่วงอมตะ
   * Process: ถ้ายังอยู่ในช่วงอมตะจากการโดนตีครั้งก่อน คืน true (ไม่รับดาเมจ)
   *          ถ้าไม่ใช่ บันทึกเวลาโดนตีครั้งนี้แล้วคืน false
   * Output: boolean (true = กันไว้ได้)
   */
  consumeHitIframe(iframeMs: number): boolean {
    if (!clockRunning) return false
    if (clockMs - lastHitAtMs < iframeMs) return true
    lastHitAtMs = clockMs
    return false
  },

  /**
   * Input: heal - เลือดที่ขอดูด, capPerSec - เพดานต่อวินาที
   * Process: ให้ดูดได้ไม่เกินเพดานที่เหลือของวินาทีนี้
   * Output: number (เลือดที่ได้จริง)
   */
  takeLifesteal(heal: number, capPerSec: number): number {
    if (heal <= 0) return 0
    if (!clockRunning) return heal
    const granted = Math.max(0, Math.min(heal, capPerSec - lifestealHealedInWindow))
    lifestealHealedInWindow += granted
    return granted
  },

  /**
   * Input: deltaSec - เวลาที่ผ่านไป, intervalSec - รอบของ tag ON_INTERVAL
   * Process: สะสมเวลา แล้วบอกว่าครบกี่รอบในเฟรมนี้ (ปกติ 0 หรือ 1, เฟรมกระตุกนานอาจมากกว่า)
   * Output: number (จำนวนรอบที่ต้องเรียก ON_INTERVAL)
   */
  takeTagIntervals(deltaSec: number, intervalSec: number): number {
    if (intervalSec <= 0) return 0
    tagIntervalAccSec += Math.max(0, deltaSec)
    const rounds = Math.floor(tagIntervalAccSec / intervalSec)
    tagIntervalAccSec -= rounds * intervalSec
    return rounds
  },

  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนครั้งที่สุ่มการ์ดใหม่ไปแล้วในรอบนี้
   * Output: number
   */
  getRerollsUsed(): number {
    return rerollsUsed
  },

  /**
   * Input: ไม่มี
   * Process: นับการสุ่มการ์ดใหม่เพิ่ม 1 ครั้ง
   * Output: void
   */
  addReroll(): void {
    rerollsUsed++
  },

  /**
   * Input: ไม่มี
   * Process: อ่านจำนวนครั้งที่ไม่รับสกิลไปแล้วในรอบนี้
   * Output: number
   */
  getSkipsUsed(): number {
    return skipsUsed
  },

  /**
   * Input: ไม่มี
   * Process: นับการไม่รับสกิลเพิ่ม 1 ครั้ง
   * Output: void
   */
  addSkip(): void {
    skipsUsed++
  },

  /**
   * Input: ไม่มี
   * Process: อ่าน EXP ที่ยังติดหนี้จากการไม่รับสกิล (ต้องเก็บคืนก่อน EXP ใหม่จะเข้าหลอด)
   * Output: number (0 = ไม่มีหนี้)
   */
  getXpDebt(): number {
    return xpDebt
  },

  /**
   * Input: amount - EXP ที่จะเพิ่มเป็นหนี้ (บวก) หรือจ่ายคืน (ลบ)
   * Process: ปรับยอดหนี้ ไม่ให้ต่ำกว่า 0
   * Output: void
   */
  addXpDebt(amount: number): void {
    xpDebt = Math.max(0, xpDebt + amount)
  },

  /**
   * Input: skillIds - skillId ของการ์ดสกิลที่เพิ่งยื่นให้ผู้เล่น
   * Process: จำชุดล่าสุดไว้ สำหรับสุ่มใหม่ให้ไม่ซ้ำชุดเดิม
   * Output: void
   */
  rememberDrawnSkills(skillIds: readonly number[]): void {
    lastDrawnSkillIds.clear()
    for (const id of skillIds) lastDrawnSkillIds.add(id)
  },

  /**
   * Input: ไม่มี
   * Process: อ่าน skillId ของการ์ดชุดล่าสุดที่ยื่นให้ผู้เล่น (ใช้กันซ้ำตอนสุ่มใหม่)
   * Output: ReadonlySet<number>
   */
  getLastDrawnSkills(): ReadonlySet<number> {
    return lastDrawnSkillIds
  },

  /** สถานะ loop ของ wave ปัจจุบัน (WaveService เป็นคนเดียวที่แก้ค่าในนี้) */
  waveLoop,

  /**
   * Input: waveNumber - wave ใหม่, phase - เฟสเริ่มต้น, durationSec - ความยาว wave
   * Process: ตั้งสถานะ loop ของ wave ใหม่ทั้งหมด
   * Output: void
   */
  resetWaveLoop(waveNumber: number, phase: WavePhase, durationSec: number): void {
    waveLoop.waveNumber = waveNumber
    waveLoop.phase = phase
    waveLoop.durationSec = durationSec
    waveLoop.secSinceLastElite = 0
    waveLoop.bossDefeated = false
    waveLoop.chestResolved = false
  },

  /**
   * Input: ไม่มี
   * Process: ล้างแคชทั้งหมด เรียกตอนเริ่มรอบใหม่ จบรอบ หรือโหลดเซฟกลับมา
   * Output: void
   */
  clear(): void {
    SkillCooldowns.clear()
    playerStats = null
    activeTags = null
    stampInventory = null
    stampCharacterId = -1
    pendingGold = 0
    runGoldTotal = 0
    clockMs = 0
    clockRunning = false
    lastHitAtMs = Number.NEGATIVE_INFINITY
    lifestealWindowStartMs = 0
    lifestealHealedInWindow = 0
    tagIntervalAccSec = 0
    rerollsUsed = 0
    skipsUsed = 0
    xpDebt = 0
    lastDrawnSkillIds.clear()
    enemyCacheWave = 0
    enemyStatsById.clear()
    waveLoop.waveNumber = 0
  },
}

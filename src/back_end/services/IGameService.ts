import type { CharacterStats, SettingsData } from '../../types'
import type {
  DetailedItemDTO,
  DetailedSkillDTO,
  MasterDataManager,
} from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'
import type { XpProgress } from '../formulas'

/**
 * scene ที่ส่งเข้า boot() — ใช้ชนิดเดียวกับ MasterDataManager.init
 * (back_end ไม่ import Phaser เองตามกฎ Engine-Agnostic ใน god.md)
 */
export type BootTarget = Parameters<typeof MasterDataManager.init>[0]

/** ข้อมูลหน้าเมนูหลัก */
export interface MenuInfo {
  gold: number
  /** true = มีเซฟเล่นค้าง ให้แสดงปุ่ม "เล่นต่อ" */
  hasContinue: boolean
  settings: SettingsData
}

/** ข้อมูลทั้งหมดที่ GameScene ต้องใช้ตอน create() */
export interface SceneSetup {
  mapId: number
  mapWidth: number
  mapHeight: number
  /** จุดเกิดผู้เล่น (ตำแหน่งที่เซฟไว้ หรือกลางแมพถ้าเพิ่งเริ่ม) */
  spawnX: number
  spawnY: number
  /** เลือดตอนเข้าฉาก (จำนวนเต็มสำหรับแสดงผล) */
  hp: number
  maxHp: number
  wave: number
  stats: CharacterStats
  xp: XpProgress
}

/**
 * ค่าที่ HUD ต้องวาดทุกเฟรม
 * ออบเจกต์นี้ถูกใช้ซ้ำทุกครั้งที่เรียก getHudState() — อ่านให้เสร็จในเฟรมนั้น ห้ามเก็บไว้
 */
export interface HudState {
  /** เลือดสำหรับแสดงผล — จำนวนเต็มเสมอ ปัดขึ้น (ยังไม่ตายเห็นอย่างน้อย 1) เลือดจริงเก็บทศนิยมใน session */
  hp: number
  maxHp: number
  level: number
  xp: number
  xpNeeded: number
  /** 0.0 - 1.0 สำหรับวาดหลอด XP */
  xpRatio: number
  /** EXP ที่ติดหนี้จากการไม่รับสกิล (0 = ไม่มีหนี้) — แสดงเป็นหลอดติดลบได้ */
  xpDebt: number
  wave: number
  totalWaves: number
  /** วินาทีที่เหลือก่อนบอสมา (0 ระหว่างสู้บอส) */
  waveRemainingSec: number
  /** เงินที่เก็บได้ในรอบนี้ */
  runGold: number
}

/** สกิล 1 ตัวที่แสดงในหน้าพักเกม */
export interface PauseSkillEntry {
  skillId: number
  level: number
  /** ข้อมูลสกิลฉบับเต็ม ณ เลเวลนั้น (null = ไม่พบใน master data) */
  skill: DetailedSkillDTO | null
}

/** ข้อมูลหน้าพักเกม */
export interface PauseInfo {
  stats: CharacterStats | null
  /** เกราะของผู้เล่นลดดาเมจกี่ % (ติดลบ = โดนแรงขึ้น) ไว้โชว์ข้างค่า defense */
  defenseReductionPct: number
  skills: PauseSkillEntry[]
  items: DetailedItemDTO[]
  level: number
  wave: number
  runGold: number
}

/** ผลลัพธ์เมื่อศัตรู 1 ตัวตาย */
export interface EnemyKilledResult {
  xp: number
  gold: number
  /**
   * หีบที่ดรอป (null = ไม่ดรอป)
   * หีบบอสไม่ส่งทางนี้ — มากับ event OPEN_BOSS_CHEST ของ WaveService.tick() แทน
   */
  chest: ChestType | null
  /** จำนวนครั้งที่ต้องเปิดหน้าจอเลือกการ์ด (0 = ไม่เลเวลอัป) */
  levelUps: number
  progress: XpProgress
}

/** สรุปผลตอนจบรอบ สำหรับหน้าจอ Game Over / Victory */
export interface RunSummary {
  isWin: boolean
  wavesCleared: number
  level: number
  /** เงินที่เก็บได้ระหว่างรอบ */
  goldEarned: number
  /** เงินโบนัสจากจำนวน wave ที่ผ่าน และโบนัสชนะ */
  bonusGold: number
  /** ยอดเงินในเซฟถาวรหลังบันทึกแล้ว */
  totalGold: number
}

/**
 * IGameService — ทางเข้าเดียวสำหรับงานระดับ "ทั้งเกม" ของ front_end
 *
 * ครอบทุกอย่างที่ front_end เคยต้องเรียก data_base เอง (เปิดเกม, เมนู, ตั้งค่า, ตั้งฉาก, HUD)
 * และเหตุการณ์ที่ต้องทำหลายระบบพร้อมกัน (ผีตาย = EXP + เงิน + หีบ + เลเวลอัป)
 */
export interface IGameService {
  /**
   * Input: scene - scene ของ BootScene หลังโหลดไฟล์ JSON เสร็จ
   * Process: โหลด master data เข้า RAM → โหลดเซฟถาวร → ตั้งเซฟอัตโนมัติตอนปิดแอป
   * Output: void
   */
  boot(scene: BootTarget): void

  /**
   * Input: ไม่มี
   * Process: อ่านเงิน สถานะเซฟค้าง และการตั้งค่า สำหรับวาดหน้าเมนูหลัก
   * Output: MenuInfo
   */
  getMenuInfo(): MenuInfo

  /**
   * Input: ไม่มี
   * Process: โหลดเซฟเล่นค้างกลับเข้า session แล้วตั้งเฟสเป็นกำลังเล่น
   * Output: boolean (false = ไม่มีเซฟค้าง)
   */
  continueRun(): boolean

  /**
   * Input: settings - ค่าที่ต้องการเปลี่ยน (ส่งเฉพาะช่องที่เปลี่ยน)
   * Process: บันทึกการตั้งค่าลงเซฟถาวร
   * Output: SettingsData (ค่าทั้งหมดหลังบันทึก)
   */
  updateSettings(settings: Partial<SettingsData>): SettingsData

  /**
   * Input: ไม่มี
   * Process: รวบรวมขนาดแมพ จุดเกิด เลือด wave สเตตัส และ EXP ของรอบที่กำลังเล่น
   * Output: SceneSetup | null (null = ไม่มี session ให้กลับไปหน้าเมนู)
   */
  getSceneSetup(): SceneSetup | null

  /**
   * Input: deltaSec - เวลาตั้งแต่เฟรมก่อน (วินาที)
   * Process: เรียกทุกเฟรม — ฟื้นเลือดตาม recovery (recovery / 10 ต่อวินาที)
   *          เดินนาฬิกาที่ใช้กับช่วงอมตะหลังโดนตีและเพดานดูดเลือด
   *          และเรียก special tag ON_INTERVAL ทุก 1 วินาที
   * Output: เลือดปัจจุบันหลังฟื้นฟู (จำนวนเต็มสำหรับแสดงผล)
   */
  tickPlayer(deltaSec: number): number

  /**
   * Input: x, y - ตำแหน่งผู้เล่น
   * Process: บันทึกตำแหน่งลง session (เรียกทุกเฟรมได้ ไม่สร้างออบเจกต์ใหม่)
   * Output: void
   */
  savePlayerPosition(x: number, y: number): void

  /**
   * Input: ไม่มี
   * Process: รวบรวมค่าที่ HUD ต้องวาด (ใช้ออบเจกต์เดิมทุกครั้ง ไม่เกิด GC)
   * Output: HudState
   */
  getHudState(): HudState

  /**
   * Input: ไม่มี
   * Process: รวบรวมสเตตัส สกิลที่ถือ และไอเทมที่ถือ สำหรับหน้าพักเกม
   * Output: PauseInfo
   */
  getPauseInfo(): PauseInfo

  /**
   * Input: enemyId - ศัตรูที่เพิ่งตาย
   * Process: special tag ON_KILL → ให้ EXP (เลเวลอัปกี่ครั้งก็ได้) → ทอยเงิน → ทอยหีบ ตามโชคของผู้เล่น
   *          (gold ที่คืนรวมเงินจาก tag แล้ว)
   *          ถ้าเป็นบอส จะแจ้ง WaveService ให้เองอัตโนมัติ (ไม่ต้องเรียก notifyBossDefeated)
   * Output: EnemyKilledResult | null (null = หาศัตรูไม่เจอ หรือไม่มี session)
   */
  onEnemyKilled(enemyId: number): EnemyKilledResult | null

  /**
   * Input: ไม่มี
   * Process: ตรวจว่า wave ปัจจุบันเป็น wave สุดท้ายของรอบหรือไม่
   *          (ใช้ตัดสินว่าจบ wave นี้แล้วชนะเลย หรือขึ้น wave ถัดไป)
   * Output: boolean
   */
  isFinalWave(): boolean

  /**
   * Input: isWin - true = ชนะครบทุก wave, false = ตาย
   * Process: คิดโบนัสเงิน → บันทึกเงินทั้งหมดลงเซฟถาวร → ลบเซฟค้าง → ปิด session
   * Output: RunSummary | null (null = ไม่มี session)
   */
  endRun(isWin: boolean): RunSummary | null
}

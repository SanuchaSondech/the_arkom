import type { SpecialTagExecutionSummary } from '../../types'
import type { TagSummary } from '../special_tags'
import type { DamageOutcome } from '../formulas'
import type { SkillEffectOutcome } from '../helpers'
import type { EnemyRuntimeStats } from '../helpers'

export type { DamageOutcome, SkillEffectOutcome, EnemyRuntimeStats, SpecialTagExecutionSummary, TagSummary }

/** ผลลัพธ์ครบชุดของการที่สกิลผู้เล่นชนศัตรู 1 ครั้ง */
export interface PlayerHitResult {
  damage: DamageOutcome
  /** เอฟเฟกต์พิเศษที่ติดไปด้วย (null = ไม่ติด หรือสกิลนี้ไม่มีเอฟเฟกต์) */
  effect: SkillEffectOutcome | null
  /**
   * ผลลัพธ์สรุปจาก Special Tags (ON_HIT) เช่น ติดไฟ — finalDamage เท่ากับ damage.finalDamage
   * object นี้ใช้ซ้ำทุกการตี (ไม่สร้างใหม่ทุกครั้ง) อ่านให้เสร็จก่อนตีครั้งถัดไป ห้ามเก็บไว้ใช้ทีหลัง
   */
  tagResult: TagSummary
}

/**
 * สถานะชั่วคราวของผีตัวที่โดนตี ซึ่ง front_end ถือไว้ในออบเจกต์ผีตัวนั้น
 * (เช่น ได้มาจาก hit.effect ของสกิลประเภท debuff) ไม่มีก็ไม่ต้องส่ง
 */
export interface HitTargetModifiers {
  /** % ดาเมจที่ผีตัวนี้รับเพิ่มจาก debuff (20 = รับเพิ่ม 20%) */
  vulnerabilityPct?: number
  /** เกราะที่ผีตัวนี้ถูกเพิ่ม/ลดชั่วคราว (-30 = ลดเกราะ 30 แต้ม ติดลบได้) */
  defenseDelta?: number
}

/** ผลลัพธ์เมื่อศัตรูตีโดนผู้เล่น 1 ครั้ง */
export interface EnemyHitResult {
  /** ดาเมจที่เข้าตัวผู้เล่นจริง (0 เมื่อ blocked) */
  damage: number
  /** true = อยู่ในช่วงอมตะหลังโดนตีครั้งก่อน ไม่เสียเลือด (ต้องเรียก GameService.tickPlayer ทุกเฟรม) */
  blocked: boolean
  /** true = ดาเมจครั้งนี้ควรทำให้ตาย แต่ไอเทม (ON_HURT / ON_LETHAL) ช่วยให้รอด — ไว้เล่นเอฟเฟกต์ */
  preventedDeath: boolean
  /** เลือดผู้เล่นหลังโดนตี สำหรับแสดงผล (จำนวนเต็ม — ใช้ isDead ตัดสินว่าตาย ไม่ใช่ hp) */
  hp: number
  isDead: boolean
}

/**
 * ICombatService — บริการประมวลผลการต่อสู้
 *
 * ข้อมูลผู้เล่น (ตัวละคร, เลเวลสกิล, สเตตัส, เลือด) และ wave ปัจจุบัน
 * back_end อ่านจาก GameSessionManager เอง front_end ส่งมาแค่ "ใครตีใคร"
 */
export interface ICombatService {
  /**
   * Input: skillId - สกิลที่ยิงโดน, enemyId - ศัตรูที่โดน,
   *        target - debuff ที่ผีตัวนี้ติดอยู่ (ไม่ส่ง = ไม่มี)
   * Process: หาเลเวลสกิลและสเตตัสผู้เล่นจาก session → special tag ON_HIT ให้โบนัส %
   *          → คำนวณดาเมจ (ดิบ × โบนัส × รับเพิ่ม × คริ × เกราะ) → ทอยเอฟเฟกต์พิเศษ
   *          → ถ้าเป็นดูดเลือด ฮีลผู้เล่นให้เลย (ไม่เกิน 3% ของเลือดสูงสุดต่อวินาที)
   * Output: PlayerHitResult | null (null เมื่อผู้เล่นไม่มีสกิลนี้ หรือยังไม่มี session)
   */
  processPlayerHit(skillId: number, enemyId: number, target?: HitTargetModifiers): PlayerHitResult | null

  /**
   * Input: enemyId - ศัตรูที่ตีโดนผู้เล่น
   * Process: ตรวจช่วงอมตะ → ใช้พลังโจมตีของศัตรูใน wave นี้ → หัก defense ผู้เล่น → ความสามารถเฉพาะตัว
   *          → special tag ON_HURT → หักเลือด → ถ้าจะตาย ให้ tag ON_LETHAL ช่วยอีกชั้น → เขียนกลับเข้า session
   * Output: EnemyHitResult | null (null เมื่อหาศัตรูไม่เจอ หรือยังไม่มี session)
   */
  processEnemyHit(enemyId: number): EnemyHitResult | null

  /**
   * Input: enemyId - ศัตรู
   * Process: คืนสเตตัสศัตรูที่สเกลตาม wave ปัจจุบันแล้ว สำหรับตั้งค่าตอนสปอน
   * Output: EnemyRuntimeStats | null
   */
  getEnemyStats(enemyId: number): EnemyRuntimeStats | null
}

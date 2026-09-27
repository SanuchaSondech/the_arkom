import type { SpecialTagExecutionSummary } from '../../types'
import type { DamageOutcome } from '../formulas'
import type { SkillEffectOutcome } from '../helpers'
import type { EnemyRuntimeStats } from '../helpers'

export type { DamageOutcome, SkillEffectOutcome, EnemyRuntimeStats, SpecialTagExecutionSummary }

/** ผลลัพธ์ครบชุดของการที่สกิลผู้เล่นชนศัตรู 1 ครั้ง */
export interface PlayerHitResult {
  damage: DamageOutcome
  /** เอฟเฟกต์พิเศษที่ติดไปด้วย (null = ไม่ติด หรือสกิลนี้ไม่มีเอฟเฟกต์) */
  effect: SkillEffectOutcome | null
  /** ผลลัพธ์สรุปจาก Special Tags (ON_HIT) เช่น ติดไฟ, ผลักศัตรู */
  tagResult: SpecialTagExecutionSummary
}

/** ผลลัพธ์เมื่อศัตรูตีโดนผู้เล่น 1 ครั้ง */
export interface EnemyHitResult {
  /** ดาเมจที่เข้าตัวผู้เล่นจริง */
  damage: number
  /** เลือดผู้เล่นหลังโดนตี (เขียนกลับเข้า session แล้ว) */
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
   * Input: skillId - สกิลที่ยิงโดน, enemyId - ศัตรูที่โดน
   * Process: หาเลเวลสกิลและสเตตัสผู้เล่นจาก session → คำนวณดาเมจกับ defense ของศัตรูใน wave นี้
   *          → ทอยเอฟเฟกต์พิเศษ → ผ่าน special tag ON_HIT ของไอเทมที่ถืออยู่
   * Output: PlayerHitResult | null (null เมื่อผู้เล่นไม่มีสกิลนี้ หรือยังไม่มี session)
   */
  processPlayerHit(skillId: number, enemyId: number): PlayerHitResult | null

  /**
   * Input: enemyId - ศัตรูที่ตีโดนผู้เล่น
   * Process: ใช้พลังโจมตีของศัตรูใน wave นี้ → หัก defense ผู้เล่น → ความสามารถเฉพาะตัว
   *          → special tag ON_HURT → หักเลือดแล้วเขียนกลับเข้า session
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

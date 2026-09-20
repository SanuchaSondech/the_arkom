import type { CharacterStats, SpecialTagExecutionSummary } from '../../types'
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
  tagResult?: SpecialTagExecutionSummary
}

/**
 * ICombatService — บริการประมวลผลการต่อสู้
 */
export interface ICombatService {
  /**
   * Input: characterId, skillId, level - สกิลที่ยิง, attackerStats - สเตตัสผู้เล่น, targetDefense - เกราะเป้าหมาย
   * Process: คำนวณดาเมจผ่านสูตรสเกล + คริ + เกราะ แล้วทอยเอฟเฟกต์พิเศษต่อ
   * Output: PlayerHitResult | null (null เมื่อหาสกิลไม่เจอ)
   */
  processPlayerHit(params: {
    characterId: number
    skillId: number
    level: number
    attackerStats: CharacterStats
    targetDefense: number
  }): PlayerHitResult | null

  /**
   * Input: enemyAttack - พลังโจมตีศัตรูที่สเกลแล้ว, characterId - ตัวละคร, playerStats - สเตตัสผู้เล่น
   * Process: หักเกราะผู้เล่นและเปิดช่องให้ความสามารถเฉพาะตัวลดดาเมจ
   * Output: number (ดาเมจที่เข้าตัวผู้เล่นจริง)
   */
  processEnemyHit(params: {
    enemyAttack: number
    characterId: number
    playerStats: CharacterStats
  }): number

  /**
   * Input: enemyId - ศัตรู, waveNumber - wave ปัจจุบัน
   * Process: ดึงสเตตัสศัตรูแล้วสเกลตามความยากของ wave นั้น
   * Output: EnemyRuntimeStats | null
   */
  createEnemyStats(enemyId: number, waveNumber: number): EnemyRuntimeStats | null

  /**
   * Input: currentHp - เลือดปัจจุบัน, damage - ดาเมจที่รับ
   * Process: หักเลือดแล้วเขียนกลับเข้า session พร้อมบอกว่าตายหรือยัง
   * Output: { hp, isDead }
   */
  applyDamageToPlayer(currentHp: number, damage: number): { hp: number; isDead: boolean }
}

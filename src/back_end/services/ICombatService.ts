import type { DamageInput, DamageResult } from '../helpers/damageHelper'
import type { EnemyStats } from '../helpers/spawnHelper'

/**
 * ⚔️ ICombatService — Interface สัญญาบริการประมวลผลการต่อสู้ (Spring Boot Style Contract)
 */
export interface ICombatService {
  /**
   * Input: input - ข้อมูลผู้โจมตี ผู้ถูกโจมตี สเตตัส และประเภทอาวุธ (DamageInput)
   * Process: คำนวณความเสียหาย คริติคอล พลังป้องกัน และตัวคูณแพ้ทางตามสูตรการต่อสู้
   * Output: DamageResult (ผลลัพธ์ความเสียหายสุทธิ, สถานะติดคริติคอล, HP ที่เหลืออยู่)
   */
  processHit(input: DamageInput): DamageResult

  /**
   * Input: enemyId - หมายเลข ID มอนสเตอร์, waveHpMult - ตัวคูณ HP ตาม Wave, waveAtkMult - ตัวคูณ Atk ตาม Wave
   * Process: อ่าน Master Data มอนสเตอร์ และปรับสเกลค่าพลังตามความยากของ Wave ปัจจุบัน
   * Output: EnemyStats | null (สเตตัสสุทธิของมอนสเตอร์พร้อมเกิดในด่าน หรือ null ถ้าไม่พบ ID)
   */
  createEnemyStats(enemyId: number, waveHpMult?: number, waveAtkMult?: number): EnemyStats | null
}

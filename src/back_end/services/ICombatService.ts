import type { DamageInput, DamageResult } from '../helpers/damageHelper'
import type { EnemyStats } from '../helpers/spawnHelper'

/**
 * ⚔️ ICombatService — Interface สัญญาบริการประมวลผลการต่อสู้ (Spring Boot Style Contract)
 */
export interface ICombatService {
  /** คำนวณความเสียหายแบบครบวงจร */
  processHit(input: DamageInput): DamageResult
  /** สร้าง Stats ผีประจำ Wave */
  createEnemyStats(enemyId: number, waveHpMult?: number, waveAtkMult?: number): EnemyStats | null
}

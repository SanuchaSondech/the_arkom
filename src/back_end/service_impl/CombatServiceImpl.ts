import type { ICombatService } from '../services/ICombatService'
import { dealDamage, DamageInput, DamageResult } from '../helpers/damageHelper'
import { buildEnemyStats, EnemyStats } from '../helpers/spawnHelper'
import { MasterDataManager } from '../../data_base/database_services'

export class CombatServiceImpl implements ICombatService {
  public processHit(input: DamageInput): DamageResult {
    return dealDamage(input)
  }

  public createEnemyStats(enemyId: number, waveHpMult: number = 1.0, waveAtkMult: number = 1.0): EnemyStats | null {
    const enemyData = MasterDataManager.getEnemy(enemyId)
    if (!enemyData) return null

    return buildEnemyStats({
      enemyData,
      wave: {
        hp_multiplier: waveHpMult,
        attack_multiplier: waveAtkMult,
      },
    })
  }
}

import type { CharacterStats, HitInfo } from '../IClass'
import { BaseClass } from '../BaseClass'

export class NakMuayClass extends BaseClass {
  readonly id = 1
  readonly name = 'นักมวย'
  readonly description = 'เชี่ยวชาญการต่อสู้ระยะประชิดด้วยแม่ไม้มวยไทย'

  public override modifyStats(stats: CharacterStats): CharacterStats {
    return {
      ...stats,
      physical_attack: Math.floor(stats.physical_attack * 1.3),
    }
  }

  public override onHit(hit: HitInfo): HitInfo {
    if (hit.weaponType === 'barehand') {
      return {
        ...hit,
        damage: Math.floor(hit.damage * 1.5),
      }
    }
    return hit
  }
}

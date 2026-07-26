import type { CharacterStats, HitInfo, IClass } from './IClass'

export abstract class BaseClass implements IClass {
  abstract readonly id: number
  abstract readonly name: string
  abstract readonly description: string

  public modifyStats(stats: CharacterStats): CharacterStats {
    return stats
  }

  public onHit(hit: HitInfo): HitInfo {
    return hit
  }

  public onTakeDamage(damage: number): number {
    return damage
  }
}

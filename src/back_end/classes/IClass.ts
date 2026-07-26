import type { CharacterStats, HitInfo } from '../../types'

export type { CharacterStats, HitInfo }

export interface IClass {
  readonly id: number
  readonly name: string
  readonly description: string

  modifyStats(stats: CharacterStats): CharacterStats
  onHit(hit: HitInfo): HitInfo
  onTakeDamage(damage: number): number
}

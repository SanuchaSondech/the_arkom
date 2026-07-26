import type { CharacterStats } from '../../types'

export function calcActualInterval(baseInterval: number, cooldown: number): number {
  return baseInterval * (1 - cooldown / 100)
}

export function applyItemEffects(
  base: CharacterStats,
  effects: Array<{ stat: keyof CharacterStats; value: number }>
): CharacterStats {
  const result = { ...base }
  for (const e of effects) {
    if (e.stat in result) {
      (result[e.stat] as number) += e.value
    }
  }
  return result
}

export function clampStats(stats: CharacterStats): CharacterStats {
  return {
    ...stats,
    hp:             Math.max(1,    stats.hp),
    maxHp:          Math.max(1,    stats.maxHp),
    defense:        Math.max(0,    stats.defense),
    recovery:       Math.max(0,    stats.recovery),
    physical_attack:Math.max(0,    stats.physical_attack),
    arkom_attack:   Math.max(0,    stats.arkom_attack),
    range:          Math.max(1,    stats.range),
    speed:          Math.max(0,    stats.speed),
    critical_chance:Math.min(1,    Math.max(0, stats.critical_chance)),
    critical_damage:Math.max(1,    stats.critical_damage),
    luck:           Math.max(0,    stats.luck),
    pickup_radius:  Math.max(0,    stats.pickup_radius),
  }
}

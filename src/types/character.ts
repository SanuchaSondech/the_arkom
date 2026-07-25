export interface CharacterStats {
  hp: number
  maxHp: number
  defense: number
  recovery: number
  physical_attack: number
  arkom_attack: number
  merit: number
  demerit: number
  range: number
  cooldown: number
  speed: number
  critical_chance: number
  critical_damage: number
  luck: number
  pickup_radius: number
}

export interface HitInfo {
  damage: number
  isCritical: boolean
  weaponType?: string
}

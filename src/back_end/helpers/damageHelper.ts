import { calcScaledDamage, applyDefense, rollCrit, rollEffectChance } from '../formulas'

export interface DamageInput {
  scales: Array<{ statValue: number; percentage: number }>
  critChance: number
  critDamage: number
  targetDefense: number
  effect?: {
    chance: number
    type: string
    baseValue: number
  }
}

export interface DamageResult {
  finalDamage: number
  isCrit: boolean
  effectTriggered: boolean
  effectType: string | null
}

export function dealDamage(input: DamageInput): DamageResult {
  const rawDamage = calcScaledDamage(input.scales)
  const { finalDamage: afterCrit, isCrit } = rollCrit(rawDamage, input.critChance, input.critDamage)
  const finalDamage = applyDefense(afterCrit, input.targetDefense)

  let effectTriggered = false
  let effectType: string | null = null
  if (input.effect) {
    effectTriggered = rollEffectChance(input.effect.chance)
    if (effectTriggered) effectType = input.effect.type
  }

  return { finalDamage, isCrit, effectTriggered, effectType }
}

import type { CharacterStats } from '../../types'
import { ClassRepository } from '../classes/ClassRepository'
import type { ClassMasterData, EnemyMasterData } from '../../data_base/database_services'
import { applyItemEffects, clampStats, calcEnemyHP, calcEnemyAtk } from '../formulas'

export interface ItemEffectData {
  stat: keyof CharacterStats
  value: number
}

export interface WaveData {
  hp_multiplier: number
  attack_multiplier: number
}

export interface EnemyStats {
  hp: number
  maxHp: number
  defense: number
  speed: number
  attack: number
  attack_cooldown: number
}

/**
 * คำนวณ CharacterStats สุทธิของผู้เล่น (1 call)
 */
export function buildPlayerStats(params: {
  classData: ClassMasterData
  classId: number
  items?: ItemEffectData[]
}): CharacterStats {
  const { classData, classId, items = [] } = params

  const base: CharacterStats = {
    hp:              classData.hp,
    maxHp:           classData.hp,
    defense:         classData.defense,
    recovery:        classData.recovery,
    physical_attack: classData.physical_attack,
    arkom_attack:    classData.arkom_attack,
    merit:           classData.merit,
    demerit:         classData.demerit,
    range:           classData.range,
    cooldown:        classData.cooldown,
    speed:           classData.speed,
    critical_chance: classData.critical_chance,
    critical_damage: classData.critical_damage,
    luck:            classData.luck,
    pickup_radius:   classData.pickup_radius,
  }

  const classInstance = ClassRepository.create(classId)
  const afterClass = classInstance.modifyStats(base)
  const afterItems = applyItemEffects(afterClass, items)

  return clampStats(afterItems)
}

/**
 * คำนวณ EnemyStats สุทธิประจำ Wave (1 call)
 */
export function buildEnemyStats(params: {
  enemyData: EnemyMasterData
  wave: WaveData
}): EnemyStats {
  const { enemyData, wave } = params
  const hp = calcEnemyHP(enemyData.hp, wave.hp_multiplier)
  const atk = calcEnemyAtk(enemyData.attack, wave.attack_multiplier)

  return {
    hp,
    maxHp:           hp,
    defense:         enemyData.defense,
    speed:           enemyData.speed,
    attack:          atk,
    attack_cooldown: enemyData.attack_cooldown,
  }
}

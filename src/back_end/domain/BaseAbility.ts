import type { StatModifier } from '../formulas'
import type { IAbility, SkillDamageContext } from './IAbility'

/**
 * 🧱 BaseAbility — ค่าเริ่มต้นของทุกความสามารถ
 *
 * สืบทอดแล้ว override เฉพาะ hook ที่ตัวละครนั้นใช้จริง
 * ที่เหลือจะเป็น "ไม่มีผลใดๆ" โดยอัตโนมัติ
 */
export abstract class BaseAbility implements IAbility {
  abstract readonly characterId: number
  abstract readonly name: string
  abstract readonly description: string

  public getStatModifiers(): StatModifier[] {
    return []
  }

  public getCooldownBonus(_skillTypeIds: readonly number[]): number {
    return 0
  }

  public getDamageMultiplier(_ctx: SkillDamageContext): number {
    return 1
  }

  public onTakeDamage(damage: number): number {
    return damage
  }
}

/**
 * 🕳️ DefaultAbility — ใช้กับตัวละครที่ยังไม่ได้เขียนความสามารถเฉพาะตัว
 * ทำให้ระบบเดินต่อได้โดยไม่ต้องเช็ก null ทุกจุด
 */
export class DefaultAbility extends BaseAbility {
  readonly characterId: number
  readonly name = 'ไม่มีความสามารถพิเศษ'
  readonly description = 'ตัวละครนี้ยังไม่ได้กำหนดความสามารถเฉพาะตัว'

  constructor(characterId: number) {
    super()
    this.characterId = characterId
  }
}

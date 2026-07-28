import type { IAbility } from './IAbility'
import { DefaultAbility } from './BaseAbility'
import { YodAbility } from './implementations/YodAbility'

/**
 * 📇 AbilityRegistry — ทะเบียนความสามารถเฉพาะตัว แยกตาม character.id
 *
 * เพิ่มตัวละครใหม่ = เขียนคลาส Ability แล้วมาลงทะเบียนบรรทัดเดียวตรงนี้
 * ตัวละครที่ยังไม่ลงทะเบียนจะได้ DefaultAbility ที่ไม่มีผลใดๆ แทนการพัง
 */
export class AbilityRegistry {
  private static readonly registry = new Map<number, () => IAbility>([
    [1, () => new YodAbility()],
  ])

  /**
   * Input: characterId - หมายเลข ID ตัวละคร
   * Process: สร้างอินสแตนซ์ความสามารถของตัวละครนั้น (สร้างใหม่ทุกครั้งเพื่อไม่ให้แชร์ state กัน)
   * Output: IAbility (คืน DefaultAbility ถ้ายังไม่ได้ลงทะเบียน)
   */
  public static create(characterId: number): IAbility {
    const factory = this.registry.get(characterId)
    if (!factory) return new DefaultAbility(characterId)
    return factory()
  }

  /**
   * Input: characterId - หมายเลข ID ตัวละคร
   * Process: ตรวจว่าตัวละครนี้มีความสามารถเฉพาะตัวเขียนไว้แล้วหรือยัง
   * Output: boolean
   */
  public static has(characterId: number): boolean {
    return this.registry.has(characterId)
  }
}

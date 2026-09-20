import type { IAbility } from './IAbility'
import { DefaultAbility } from './BaseAbility'
import { YodAbility } from './implementations/YodAbility'

/**
 * AbilityRegistry — ทะเบียนความสามารถเฉพาะตัว แยกตาม character.id
 *
 * เพิ่มตัวละครใหม่ = เขียนคลาส Ability แล้วมาลงทะเบียนบรรทัดเดียวตรงนี้
 * ตัวละครที่ยังไม่ลงทะเบียนจะได้ DefaultAbility ที่ไม่มีผลใดๆ แทนการพัง
 */
export class AbilityRegistry {
  private static readonly registry = new Map<number, () => IAbility>([
    [1, () => new YodAbility()],
  ])

  private static readonly _instanceCache = new Map<number, IAbility>()

  /**
   * Input: characterId - หมายเลข ID ตัวละคร
   * Process: คืนอินสแตนซ์ความสามารถจากแคช (ถ้ามีแล้ว) หรือสร้างใหม่แล้วเก็บเข้าแคช
   * Output: IAbility (คืน DefaultAbility ถ้ายังไม่ได้ลงทะเบียน)
   */
  public static create(characterId: number): IAbility {
    const cached = this._instanceCache.get(characterId)
    if (cached) return cached

    const factory = this.registry.get(characterId)
    const instance = factory ? factory() : new DefaultAbility(characterId)
    this._instanceCache.set(characterId, instance)
    return instance
  }

  /**
   * Input: ไม่มี
   * Process: ล้าง instance cache ทั้งหมด ควรเรียกตอน session สิ้นสุดเพื่อป้องกัน memory leak
   * Output: void
   */
  public static clearCache(): void {
    this._instanceCache.clear()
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

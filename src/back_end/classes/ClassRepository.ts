import type { IClass } from './IClass'
import { NakMuayClass } from './implementations/NakMuayClass'
import { MockClass } from './implementations/MockClass'

export class ClassRepository {
  private static registry = new Map<number, () => IClass>([
    [1, () => new NakMuayClass()],
    [999, () => new MockClass()],
  ])

  public static create(classId: number): IClass {
    const factory = this.registry.get(classId)
    if (!factory) {
      console.warn(`⚠️ Class ID ${classId} not found in repository. Fallback to MockClass.`)
      return new MockClass()
    }
    return factory()
  }
}

/**
 * ClassRepository.ts
 * Registry กลางที่ map class_id → IClass implementation
 *
 * ภายนอกเรียกแค่:
 *   const playerClass = ClassRepository.create(classId)
 *
 * เมื่อเพิ่ม class ใหม่ แก้แค่ไฟล์นี้ไฟล์เดียว ที่อื่นไม่ต้องแก้
 */

import type { IClass } from '../classes/IClass'
import { NakMuayClass } from '../classes/classes_detail/NakMuayClass'
import { MockClass }    from '../classes/classes_detail/MockClass'

// ─── Registry ─────────────────────────────────────────────────────────────────
// เพิ่ม class ใหม่ที่นี่ที่เดียว
const CLASS_REGISTRY: Record<number, new () => IClass> = {
  1: NakMuayClass,
  // 2: SamingClass,    ← เพิ่มตรงนี้เมื่อสร้าง class ใหม่
  // 3: PhraRuesiClass,
}
// ──────────────────────────────────────────────────────────────────────────────

export const ClassRepository = {
  /**
   * สร้าง instance ของ class ตาม classId
   * ถ้าไม่พบ classId จะ fallback ไปใช้ MockClass และ log warning
   */
  create(classId: number): IClass {
    const ClassImpl = CLASS_REGISTRY[classId]
    if (!ClassImpl) {
      console.warn(`[ClassRepository] ไม่พบ class id=${classId} → ใช้ MockClass แทน`)
      return new MockClass({ logCalls: true })
    }
    return new ClassImpl()
  },

  /** ตรวจสอบว่า classId มีใน registry ไหม */
  has(classId: number): boolean {
    return classId in CLASS_REGISTRY
  },

  /** คืนรายการ classId ทั้งหมดที่ implement แล้ว */
  registeredIds(): number[] {
    return Object.keys(CLASS_REGISTRY).map(Number)
  },
}

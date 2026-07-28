/**
 * 🎲 rng — ตัวสุ่มกลางของ Back-End
 *
 * ทุกฟังก์ชันที่ต้องสุ่มในเกมต้องรับ `RandomFn` เข้ามาได้เสมอ (ค่าเริ่มต้นคือ Math.random)
 * เหตุผล: เวลาทดสอบสมดุลเกม เราส่งตัวสุ่มปลอมที่คืนค่าคงที่เข้าไปได้
 * ทำให้เขียนเทสต์และไล่บั๊กได้โดยไม่ต้องเปิดเกมจริง
 */

/** ฟังก์ชันสุ่มที่คืนค่าในช่วง [0, 1) เหมือน Math.random */
export type RandomFn = () => number

export const defaultRng: RandomFn = Math.random

/**
 * Input: chance - โอกาสสำเร็จ (0.0 - 1.0), rng - ตัวสุ่ม
 * Process: ทอยลูกเต๋าเทียบกับโอกาสที่กำหนด
 * Output: boolean (true = สำเร็จ)
 */
export function rollChance(chance: number, rng: RandomFn = defaultRng): boolean {
  if (chance <= 0) return false
  if (chance >= 1) return true
  return rng() < chance
}

/**
 * Input: min, max - ขอบเขตจำนวนเต็ม (รวมปลายทั้งสองข้าง), rng - ตัวสุ่ม
 * Process: สุ่มจำนวนเต็มในช่วงที่กำหนด
 * Output: number
 */
export function randomInt(min: number, max: number, rng: RandomFn = defaultRng): number {
  if (max <= min) return min
  return min + Math.floor(rng() * (max - min + 1))
}

/**
 * Input: list - รายการตัวเลือก, rng - ตัวสุ่ม
 * Process: หยิบสมาชิก 1 ตัวแบบสุ่มโอกาสเท่ากัน
 * Output: T | undefined (undefined เมื่อรายการว่าง)
 */
export function pickOne<T>(list: readonly T[], rng: RandomFn = defaultRng): T | undefined {
  if (list.length === 0) return undefined
  return list[Math.floor(rng() * list.length)]
}

/** รายการตัวเลือกพร้อมน้ำหนักสำหรับการสุ่มแบบถ่วงน้ำหนัก */
export interface Weighted<T> {
  value: T
  weight: number
}

/**
 * Input: entries - รายการพร้อมน้ำหนัก, rng - ตัวสุ่ม
 * Process: สุ่มแบบถ่วงน้ำหนัก (น้ำหนักมาก = โอกาสออกมาก) โดยข้ามรายการที่น้ำหนัก <= 0
 * Output: T | undefined (undefined เมื่อไม่มีรายการที่น้ำหนักเป็นบวกเลย)
 */
export function pickWeighted<T>(
  entries: readonly Weighted<T>[],
  rng: RandomFn = defaultRng
): T | undefined {
  const valid = entries.filter((e) => e.weight > 0)
  if (valid.length === 0) return undefined

  const total = valid.reduce((sum, e) => sum + e.weight, 0)
  let roll = rng() * total

  for (const entry of valid) {
    roll -= entry.weight
    if (roll <= 0) return entry.value
  }

  // เผื่อกรณีปัดเศษทศนิยมคลาดเคลื่อน ให้คืนตัวสุดท้าย
  return valid[valid.length - 1].value
}

/**
 * Input: entries - รายการพร้อมน้ำหนัก, count - จำนวนที่ต้องการ, rng - ตัวสุ่ม
 * Process: สุ่มแบบถ่วงน้ำหนัก "ไม่ซ้ำตัว" โดยตัดตัวที่ถูกเลือกออกจากกองทุกรอบ
 *          ใช้กับการยื่นการ์ดสกิล 5 ใบ หรือไอเทมในหีบ ที่ห้ามซ้ำกันเอง
 * Output: T[] (อาจได้น้อยกว่า count ถ้าตัวเลือกในกองมีไม่พอ)
 */
export function pickWeightedDistinct<T>(
  entries: readonly Weighted<T>[],
  count: number,
  rng: RandomFn = defaultRng
): T[] {
  const pool = entries.filter((e) => e.weight > 0).map((e) => ({ ...e }))
  const result: T[] = []

  while (result.length < count && pool.length > 0) {
    const total = pool.reduce((sum, e) => sum + e.weight, 0)
    let roll = rng() * total
    let index = pool.length - 1

    for (let i = 0; i < pool.length; i++) {
      roll -= pool[i].weight
      if (roll <= 0) {
        index = i
        break
      }
    }

    result.push(pool[index].value)
    pool.splice(index, 1)
  }

  return result
}

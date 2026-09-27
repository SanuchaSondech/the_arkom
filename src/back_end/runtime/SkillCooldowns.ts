import type { EquippedSkillEntry, SkillCooldownSnapshot } from '../../types'

/**
 * SkillCooldowns — เวลาคูลดาวน์ที่เหลือของสกิลที่ผู้เล่นถืออยู่ (สกิลยิงอัตโนมัติเมื่อคูลดาวน์หมด)
 *
 * เก็บเป็นวินาทีใน Map และจำความยาวคูลดาวน์ของแต่ละสกิลไว้ ไม่คำนวณใหม่ทุกเฟรม
 * ความยาวที่จำไว้ถูกล้างเมื่อสเตตัสหรือเลเวลสกิลเปลี่ยน (เก็บไอเทม เลือกการ์ด แตกสาย โหลดเซฟ)
 * ตอนเซฟ checkpoint จะเขียนเวลาที่เหลือลง session (skillCooldowns) เพื่อให้เล่นต่อได้ตรงจุดเดิม
 */

const remainingSec = new Map<number, number>()
const intervalSec = new Map<number, number>()
/** ผลของ tick() ใช้ซ้ำทุกเฟรม */
const ready: number[] = []
/** true = โหลดเวลาที่เหลือจาก session แล้ว (หลังเริ่มรอบ / โหลดเซฟ) */
let loaded = false

export const SkillCooldowns = {
  /**
   * Input: saved - เวลาที่เหลือจาก session (GameSessionManager.getSkillCooldowns)
   * Process: โหลดครั้งแรกหลังเริ่มรอบหรือโหลดเซฟ ครั้งต่อไปไม่ทำอะไร
   * Output: void
   */
  ensureLoaded(saved: readonly SkillCooldownSnapshot[]): void {
    if (loaded) return
    loaded = true
    remainingSec.clear()
    for (const c of saved) remainingSec.set(c.skillId, Math.max(0, c.remainingMs) / 1000)
  },

  /**
   * Input: skillId - สกิล, compute - ฟังก์ชันคำนวณความยาวคูลดาวน์ (วินาที) ถ้ายังไม่ได้จำไว้
   * Process: คืนความยาวคูลดาวน์ที่จำไว้ ถ้าไม่มีให้คำนวณแล้วจำ
   * Output: number (วินาที, 0 = สกิลนี้ยิงไม่ได้)
   */
  intervalOf(skillId: number, compute: (id: number) => number): number {
    let value = intervalSec.get(skillId)
    if (value === undefined) {
      value = compute(skillId)
      intervalSec.set(skillId, value)
    }
    return value
  },

  /**
   * Input: deltaSec - เวลาที่ผ่านไป, owned - สกิลที่ถืออยู่, compute - คำนวณความยาวคูลดาวน์
   * Process: ลดเวลาที่เหลือของทุกสกิล สกิลที่หมดคูลดาวน์ถูกใส่ในรายการยิง แล้วเริ่มนับใหม่ทันที
   *          (บวกความยาวคูลดาวน์ต่อจากส่วนที่เกิน เพื่อไม่ให้จังหวะยิงเพี้ยนสะสม)
   *          สกิลใหม่ที่ยังไม่เคยนับ ถือว่าพร้อมยิงทันที
   * Output: readonly number[] — skillId ที่ต้องยิงเฟรมนี้ (array ใช้ซ้ำทุกเฟรม ห้ามเก็บไว้)
   */
  tick(deltaSec: number, owned: readonly EquippedSkillEntry[], compute: (id: number) => number): readonly number[] {
    ready.length = 0
    const dt = Math.max(0, deltaSec)

    for (const entry of owned) {
      const interval = SkillCooldowns.intervalOf(entry.skillId, compute)
      if (interval <= 0) continue

      let remaining = (remainingSec.get(entry.skillId) ?? 0) - dt
      if (remaining <= 0) {
        ready.push(entry.skillId)
        remaining += interval
        if (remaining <= 0) remaining = interval   // เฟรมกระตุกนานมาก ยิงครั้งเดียวพอ
      }
      remainingSec.set(entry.skillId, remaining)
    }
    return ready
  },

  /**
   * Input: skillId - สกิล
   * Process: คืนเวลาที่เหลือก่อนยิงครั้งถัดไป (สำหรับวาดวงคูลดาวน์บน HUD)
   * Output: number (วินาที, 0 = พร้อมยิง)
   */
  remainingOf(skillId: number): number {
    return Math.max(0, remainingSec.get(skillId) ?? 0)
  },

  /**
   * Input: fromSkillId - สกิลแม่, toSkillId - สกิลสายย่อย
   * Process: ย้ายเวลาที่เหลือไปให้สกิลใหม่ตอนแตกสาย (กลายร่างแล้วไม่ต้องรอคูลดาวน์ใหม่)
   * Output: void
   */
  transfer(fromSkillId: number, toSkillId: number): void {
    const value = remainingSec.get(fromSkillId)
    remainingSec.delete(fromSkillId)
    if (value !== undefined) remainingSec.set(toSkillId, value)
    intervalSec.delete(fromSkillId)
    intervalSec.delete(toSkillId)
  },

  /**
   * Input: owned - สกิลที่ถืออยู่
   * Process: แปลงเวลาที่เหลือเป็นรูปแบบของ session สำหรับบันทึกลง checkpoint
   * Output: SkillCooldownSnapshot[]
   */
  exportSnapshot(owned: readonly EquippedSkillEntry[]): SkillCooldownSnapshot[] {
    return owned.map((e) => ({ skillId: e.skillId, remainingMs: Math.round(SkillCooldowns.remainingOf(e.skillId) * 1000) }))
  },

  /**
   * Input: ไม่มี
   * Process: ตรวจว่าเคยโหลดหรือนับคูลดาวน์ในรอบนี้แล้วหรือยัง (ใช้ตัดสินว่าต้องเขียนลง session ตอน checkpoint ไหม)
   * Output: boolean
   */
  isLoaded(): boolean {
    return loaded
  },

  /**
   * Input: ไม่มี
   * Process: ล้างความยาวคูลดาวน์ที่จำไว้เมื่อสเตตัสหรือเลเวลสกิลเปลี่ยน — เวลาที่เหลือยังนับต่อ
   * Output: void
   */
  invalidateIntervals(): void {
    intervalSec.clear()
  },

  /**
   * Input: ไม่มี
   * Process: ล้างเวลาที่เหลือและความยาวคูลดาวน์ทั้งหมด (เริ่มรอบใหม่ / จบรอบ / โหลดเซฟ)
   * Output: void
   */
  clear(): void {
    remainingSec.clear()
    intervalSec.clear()
    ready.length = 0
    loaded = false
  },
}

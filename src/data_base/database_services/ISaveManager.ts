import type { PermanentSaveData, ActiveRunSnapshot, SettingsData } from '../../types'

export type { SettingsData, PermanentSaveData, ActiveRunSnapshot }

/**
 * 💾 ISaveManager — Interface สัญญาบริการจัดการเซฟข้อมูลเกม (Permanent Save & Run Snapshots)
 */
export interface ISaveManager {
  // ==========================================
  // 💾 PERMANENT PROGRESSION (เซฟถาวรระยะยาว)
  // ==========================================

  /**
   * Input: ไม่มี
   * Process: อ่านข้อมูลเซฟถาวรจาก LocalStorage (หากไม่มีจะใช้ค่าเริ่มต้น DEFAULT_PERMANENT_SAVE)
   * Output: PermanentSaveData (ข้อมูลเซฟถาวร)
   */
  load(): PermanentSaveData

  /**
   * Input: data - ข้อมูลเซฟถาวรชุดใหม่
   * Process: บันทึกข้อมูลเซฟถาวรลงใน RAM (cache) และลงดิสก์ (LocalStorage)
   * Output: void
   */
  savePermanent(data: PermanentSaveData): void

  /**
   * Input: settings - ค่าตั้งค่าเสียง/เอฟเฟกต์ที่ต้องการอัปเดต (ส่งเฉพาะส่วนที่แก้ได้)
   * Process: อัปเดตผสานรวมค่าการตั้งค่าใหม่เข้ากับเซฟเดิม แล้วทำการบันทึก
   * Output: void
   */
  updateSettings(settings: Partial<SettingsData>): void

  /**
   * Input: amount - จำนวนเงินบุญ/บาปที่ต้องการเพิ่ม (หรือลดถ้าส่งค่าลบ)
   * Process: บวกเพิ่มจำนวนเงินเข้ากับเซฟปัจจุบัน แล้วทำการบันทึก
   * Output: void
   */
  addGold(amount: number): void

  /**
   * Input: characterId - รหัสตัวละครที่ต้องการปลดล็อก
   * Process: ตรวจสอบและเพิ่ม characterId ลงในรายการตัวละครที่ปลดล็อกแล้วในเซฟถาวร และทำการบันทึก
   * Output: boolean (true = ปลดล็อกสำเร็จ, false = เคยปลดล็อกอยู่แล้ว)
   */
  unlockCharacter(characterId: number): boolean

  /**
   * Input: characterId - รหัสตัวละครที่ต้องการตรวจสอบ
   * Process: ตรวจสอบว่าตัวละครนี้ถูกปลดล็อกในเซฟถาวรแล้วหรือไม่
   * Output: boolean (true = ปลดล็อกแล้ว, false = ยังไม่ปลดล็อก)
   */
  isCharacterUnlocked(characterId: number): boolean

  /**
   * Input: classId - รหัสคลาสที่ต้องการปลดล็อก
   * Process: ตรวจสอบและเพิ่ม classId ลงในรายการคลาสที่ปลดล็อกแล้วในเซฟถาวร และทำการบันทึก
   * Output: boolean (true = ปลดล็อกสำเร็จ, false = เคยปลดล็อกอยู่แล้ว)
   */
  unlockClass(classId: number): boolean

  /**
   * Input: classId - รหัสคลาสที่ต้องการตรวจสอบ
   * Process: ตรวจสอบว่าคลาสนี้ถูกปลดล็อกในเซฟถาวรแล้วหรือไม่
   * Output: boolean (true = ปลดล็อกแล้ว, false = ยังไม่ปลดล็อก)
   */
  isClassUnlocked(classId: number): boolean

  /**
   * Input: mapId - รหัสแผนที่ที่ต้องการปลดล็อก
   * Process: ตรวจสอบและเพิ่ม mapId ลงในรายการแผนที่ที่ปลดล็อกแล้วในเซฟถาวร และทำการบันทึก
   * Output: boolean (true = ปลดล็อกสำเร็จ, false = เคยปลดล็อกอยู่แล้ว)
   */
  unlockMap(mapId: number): boolean

  /**
   * Input: mapId - รหัสแผนที่ที่ต้องการตรวจสอบ
   * Process: ตรวจสอบว่าแผนที่นี้ถูกปลดล็อกในเซฟถาวรแล้วหรือไม่
   * Output: boolean (true = ปลดล็อกแล้ว, false = ยังไม่ปลดล็อก)
   */
  isMapUnlocked(mapId: number): boolean

  // ==========================================
  // ⏱️ ACTIVE RUN SNAPSHOT & AUTO-SAVE (เซฟชั่วคราวขณะเล่นในด่าน)
  // ==========================================

  /**
   * Input: snapshotProvider - ฟังก์ชันที่ส่งคืน ActiveRunSnapshot ปัจจุบันเมื่อถูกเรียกใช้ (optional)
   * Process: ผูกฟังก์ชันดึง Snapshot และลงทะเบียน Event ลิสเซนเนอร์สำหรับการ Auto Save (pause บนมือถือ และ beforeunload บนเว็บ)
   * Output: void
   */
  initAutoSaveListener(snapshotProvider?: () => ActiveRunSnapshot | null): void

  /**
   * Input: snapshot - ข้อมูลสถานะขณะเล่นในด่านปัจจุบัน
   * Process: บันทึก ActiveRunSnapshot ลงใน LocalStorage ชั่วคราว
   * Output: void
   */
  saveCurrentRun(snapshot: ActiveRunSnapshot): void

  /**
   * Input: ไม่มี
   * Process: อ่านข้อมูลเซฟเกมเล่นค้างชั่วคราวจาก LocalStorage
   * Output: ActiveRunSnapshot หรือ null (ถ้าไม่มีเซฟเล่นค้าง)
   */
  getCurrentRun(): ActiveRunSnapshot | null

  /**
   * Input: ไม่มี
   * Process: ลบเซฟเกมเล่นค้างชั่วคราวออกจาก LocalStorage (ใช้เมื่อเล่นชนะหรือ Game Over)
   * Output: void
   */
  clearCurrentRun(): void

  /**
   * Input: ไม่มี
   * Process: ตรวจสอบว่าผู้เล่นมีเซฟเกมเล่นค้างไว้ในด่านหรือไม่
   * Output: boolean (true = มีเซฟค้าง, false = ไม่มี)
   */
  hasActiveRun(): boolean
}

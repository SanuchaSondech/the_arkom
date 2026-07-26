import type { CharacterMasterData } from '../../data_base/database_services'
import type { CharacterStats } from '../../types'

export interface CharacterSelectableDTO extends CharacterMasterData {
  className: string
  isUnlocked: boolean
}

/**
 * 👤 ICharacterService — Interface สัญญาบริการจัดการตัวละคร (Spring Boot Style Contract)
 */
export interface ICharacterService {
  /**
   * Input: ไม่มี
   * Process: อ่าน Master Data ตัวละครทั้งหมด ร่วมกับชื่อคลาสประจำตัว และตรวจสอบสถานะปลดล็อกจาก Save Data
   * Output: CharacterSelectableDTO[] (รายการตัวละครพร้อมชื่อคลาสและสถานะการปลดล็อก)
   */
  getSelectableCharacters(): CharacterSelectableDTO[]

  /**
   * Input: characterId - หมายเลข ID ของตัวละครที่เลือก
   * Process: อ่าน Master Data ของตัวละครและคลาส นำไปคำนวณผ่าน Class Modifiers เพื่อหาค่าสเตตัสเริ่มต้นสุทธิ
   * Output: CharacterStats | null (สเตตัสสุทธิเริ่มต้นของผู้เล่น หรือ null ถ้าไม่พบตัวละคร)
   */
  getInitialStats(characterId: number): CharacterStats | null

  /**
   * Input: characterId - หมายเลข ID ของตัวละครที่เลือก, mapId - หมายเลข ID ของแผนที่ที่เลือก
   * Process: คำนวณสเตตัสเริ่มต้น แล้วสั่งสร้าง Session ใหม่ใน Data Layer (GameSessionManager.startNewSession)
   * Output: void
   */
  startSession(characterId: number, mapId: number): void
}

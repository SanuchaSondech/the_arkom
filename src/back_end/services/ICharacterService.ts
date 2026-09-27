import type { CharacterMasterData } from '../../data_base/database_services'
import type { CharacterStats } from '../../types'

/** ตัวละครพร้อมข้อมูลที่หน้าจอเลือกตัวละครต้องใช้ */
export interface CharacterSelectableDTO extends CharacterMasterData {
  className: string
  isUnlocked: boolean
  /** true = มีความสามารถเฉพาะตัวเขียนไว้แล้วใน domain layer */
  hasAbility: boolean
  /** ชื่อความสามารถเฉพาะตัว ('' เมื่อยังไม่ได้เขียน) */
  abilityName: string
}

/**
 * ICharacterService — บริการจัดการตัวละครและการเริ่มรอบการเล่น
 */
export interface ICharacterService {
  /**
   * Input: ไม่มี
   * Process: รวมตัวละครทั้งหมดกับชื่อคลาส สถานะปลดล็อกจากเซฟ และความสามารถเฉพาะตัว
   * Output: CharacterSelectableDTO[]
   */
  getSelectableCharacters(): CharacterSelectableDTO[]

  /**
   * Input: characterId - ตัวละครที่ต้องการดู
   * Process: คำนวณสเตตัสเริ่มต้นจากคลาส + ความสามารถเฉพาะตัว (ยังไม่มีไอเทม) สำหรับหน้าเลือกตัวละคร
   * Output: CharacterStats | null
   */
  getPreviewStats(characterId: number): CharacterStats | null

  /**
   * Input: ไม่มี
   * Process: คืนสเตตัสสุทธิของผู้เล่นในรอบที่กำลังเล่น (ตัวละคร + ไอเทมจาก session)
   * Output: CharacterStats | null (null เมื่อยังไม่มี session)
   */
  getCurrentStats(): CharacterStats | null

  /**
   * Input: characterId - ตัวละคร
   * Process: ตรวจว่าปลดล็อกแล้วหรือยังจากเซฟถาวร
   * Output: boolean
   */
  isUnlocked(characterId: number): boolean

  /**
   * Input: characterId - ตัวละคร, mapId - แผนที่
   * Process: ตรวจว่าปลดล็อกทั้งตัวละครและแผนที่แล้ว → คำนวณสเตตัสเริ่มต้น → สั่ง GameSessionManager เปิด session ใหม่
   * Output: boolean (false = เริ่มไม่ได้ เช่น ยังไม่ปลดล็อกตัวละคร/แผนที่ หรือหาข้อมูลไม่เจอ)
   */
  startSession(characterId: number, mapId: number): boolean
}

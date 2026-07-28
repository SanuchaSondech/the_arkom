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
   * Input: characterId - ตัวละครที่เลือก, itemIds - ไอเทมที่ถืออยู่ (ไม่ส่ง = ยังไม่มีไอเทม)
   * Process: คำนวณสเตตัสสุทธิจากคลาส + ความสามารถเฉพาะตัว + ไอเทม
   * Output: CharacterStats | null
   */
  getStats(characterId: number, itemIds?: readonly number[]): CharacterStats | null

  /**
   * Input: characterId - ตัวละคร
   * Process: ตรวจว่าปลดล็อกแล้วหรือยังจากเซฟถาวร
   * Output: boolean
   */
  isUnlocked(characterId: number): boolean

  /**
   * Input: characterId - ตัวละคร, mapId - แผนที่
   * Process: ตรวจสิทธิ์ → คำนวณสเตตัสเริ่มต้น → สั่ง GameSessionManager เปิด session ใหม่
   * Output: boolean (false = เริ่มไม่ได้ เช่น ยังไม่ปลดล็อกหรือหาข้อมูลไม่เจอ)
   */
  startSession(characterId: number, mapId: number): boolean
}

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
  /** ดึงรายชื่อตัวละครทั้งหมดพร้อมสถานะการปลดล็อกสำหรับ UI เลือกตัวละคร */
  getSelectableCharacters(): CharacterSelectableDTO[]

  /** คำนวณ Stats สุทธิเริ่มต้นของผู้เล่นตามตัวละครและคลาสที่เลือก */
  getInitialStats(characterId: number): CharacterStats | null

  /** เริ่มต้น Session การเล่นรอบใหม่ */
  startSession(characterId: number, mapId: number): void
}

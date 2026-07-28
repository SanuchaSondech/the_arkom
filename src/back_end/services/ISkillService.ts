import type { DetailedSkillDTO } from '../../types'

/**
 * ⚔️ ISkillService — Interface สัญญาบริการจัดการและประกอบข้อมูลสกิลแบบละเอียด (Spring Boot Style Contract)
 */
export interface ISkillService {
  /**
   * Input: skillId - หมายเลข ID ของสกิล, level - เลเวลของสกิล (เช่น 1 ถึง 7)
   * Process: อ่าน Master Data ของสกิล กระสุน ประเภท สูตรความเสียหาย และเอฟเฟกต์ มาประกอบเป็น DTO ชุดเดียวครบวงจร
   * Output: DetailedSkillDTO | null (ข้อมูลสกิลครบถ้วน ณ เลเวลนั้น หรือ null ถ้าไม่พบสกิล)
   */
  getSkillDetail(skillId: number, level: number): DetailedSkillDTO | null

  /**
   * Input: skillId - หมายเลข ID ของสกิล
   * Process: วนลูปประกอบข้อมูลสกิลตั้งแต่มุมมองเลเวล 1 ถึง 7 ทั้งหมด
   * Output: DetailedSkillDTO[] (รายการข้อมูลสกิลครบทุกเลเวล 1-7)
   */
  getAllSkillLevelDetails(skillId: number): DetailedSkillDTO[]
}

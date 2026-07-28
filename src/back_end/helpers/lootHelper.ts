import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedItemDTO } from '../../data_base/database_services'
import type { ChestType } from '../config/gameConfig'
import {
  defaultRng,
  rollChestOptions,
  type DroppableItem,
  type RandomFn,
  type RarityEntry,
} from '../formulas'

/**
 * 🎁 lootHelper — เตรียมกองไอเทมจาก master data ให้สูตรหีบสมบัติ
 *
 * ตาม requirement.md หีบ "ยื่นตัวเลือกให้ผู้เล่นเลือก 1 ชิ้น"
 * ฟังก์ชันหลักจึงคืนรายการไอเทมฉบับเต็มพร้อมข้อมูลวาดการ์ด ไม่ใช่ไอเทมชิ้นเดียว
 */

/**
 * Input: ไม่มี
 * Process: แปลงตารางความหายากเป็นรูปแบบที่สูตรใช้ได้ (camelCase)
 * Output: RarityEntry[]
 */
export function loadRarityEntries(): RarityEntry[] {
  return MasterDataManager.getAllRarities().map((r) => ({
    id: r.id,
    name: r.name,
    dropWeight: r.drop_weight,
  }))
}

/**
 * Input: chestType - ประเภทหีบ, luck - ค่าโชคของผู้เล่น, rng - ตัวสุ่ม
 * Process: ดึงไอเทมและความหายากทั้งหมด → สุ่มตัวเลือกตามช่วงความหายากของหีบประเภทนั้น
 *          → แปลงกลับเป็น DTO ฉบับเต็มเพื่อให้ UI วาดการ์ดได้ทันที
 * Output: DetailedItemDTO[] (ว่างเมื่อยังไม่มีข้อมูลไอเทมในระบบ)
 */
export function openChest(params: {
  chestType: ChestType
  luck: number
  rng?: RandomFn
}): DetailedItemDTO[] {
  const { chestType, luck, rng = defaultRng } = params

  const details = MasterDataManager.getAllItemDetails()
  if (details.length === 0) return []

  const detailById = new Map(details.map((d) => [d.id, d]))
  const items: DroppableItem[] = details.map((d) => ({ id: d.id, rarityId: d.rarity_id }))

  const picked = rollChestOptions({
    items,
    rarities: loadRarityEntries(),
    chestType,
    luck,
    rng,
  })

  return picked
    .map((p) => detailById.get(p.id))
    .filter((d): d is DetailedItemDTO => d !== undefined)
}

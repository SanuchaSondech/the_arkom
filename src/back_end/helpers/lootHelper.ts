import { MasterDataManager } from '../../data_base/database_services'
import type { DetailedItemDTO } from '../../data_base/database_services'
import { CHEST_CONFIG, RARITY_ORDER, type ChestRule, type ChestType, type RarityName } from '../config/gameConfig'
import {
  defaultRng,
  rollChestOptions,
  type DroppableItem,
  type RandomFn,
  type RarityEntry,
} from '../formulas'

/**
 * lootHelper — เตรียมกองไอเทมจาก master data ให้สูตรหีบสมบัติ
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
  return MasterDataManager.lookups.allRarities().map((r) => ({
    id: r.id,
    name: r.name,
    dropWeight: r.drop_weight,
  }))
}

/**
 * Input: chestType - ประเภทหีบ (NORMAL / ELITE / BOSS)
 * Process: อ่านกติกาจากตาราง chest_types (ชื่อ normal / elite / boss) แล้วแปลง rarity id เป็นชื่อ
 *          ถ้าไม่มีหีบประเภทนี้ในตาราง หรือ rarity ไม่ถูกต้อง ใช้ CHEST_CONFIG ในโค้ดแทน
 * Output: ChestRule
 */
export function resolveChestRule(chestType: ChestType): ChestRule {
  const row = MasterDataManager.chests
    .getAllRaw()
    .find((c) => c.name.toLowerCase() === chestType.toLowerCase())
  if (!row) return CHEST_CONFIG[chestType]

  const minName = MasterDataManager.lookups.rarity(row.min_rarity_id)?.name
  const maxName = MasterDataManager.lookups.rarity(row.max_rarity_id)?.name
  const isRarity = (name: string | undefined): name is RarityName =>
    name !== undefined && (RARITY_ORDER as readonly string[]).includes(name)
  if (!isRarity(minName) || !isRarity(maxName) || row.choice_count <= 0) return CHEST_CONFIG[chestType]

  return { optionCount: row.choice_count, minRarity: minName, maxRarity: maxName }
}

/**
 * Input: chestType - ประเภทหีบ, luck - ค่าโชคของผู้เล่น, rng - ตัวสุ่ม
 * Process: ดึงไอเทมและความหายากทั้งหมด → อ่านกติกาหีบจาก chest_types
 *          → สุ่มตัวเลือกตามช่วงความหายาก → แปลงกลับเป็น DTO ฉบับเต็มเพื่อให้ UI วาดการ์ดได้ทันที
 * Output: DetailedItemDTO[] (ว่างเมื่อยังไม่มีข้อมูลไอเทมในระบบ)
 */
export function openChest(params: {
  chestType: ChestType
  luck: number
  rng?: RandomFn
}): DetailedItemDTO[] {
  const { chestType, luck, rng = defaultRng } = params

  const details = MasterDataManager.items.getAll()
  if (details.length === 0) return []

  const detailById = new Map(details.map((d) => [d.id, d]))
  const items: DroppableItem[] = details.map((d) => ({ id: d.id, rarityId: d.rarity_id }))

  const picked = rollChestOptions({
    items,
    rarities: loadRarityEntries(),
    chestType,
    rule: resolveChestRule(chestType),
    luck,
    rng,
  })

  return picked
    .map((p) => detailById.get(p.id))
    .filter((d): d is DetailedItemDTO => d !== undefined)
}

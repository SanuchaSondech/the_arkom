import {
  ChestType,
  CHEST_CONFIG,
  DROP_CONFIG,
  LOOT_CONFIG,
  RARITY_ORDER,
  type ChestRule,
  type RarityName,
} from '../config/gameConfig'
import { pickWeightedDistinct, rollChance, type RandomFn, type Weighted, defaultRng } from './rng'

/**
 * drop — สูตรสุ่มไอเทมและหีบสมบัติ (ฟังก์ชันบริสุทธิ์ล้วน)
 *
 * ตาม requirement.md หีบมี 3 ประเภท และแต่ละใบ "ยื่นตัวเลือกให้ผู้เล่นเลือก 1 ชิ้น"
 * ไม่ใช่ดรอปมาชิ้นเดียว ฟังก์ชันหลักจึงคืนเป็น "รายการตัวเลือก"
 */

/** ไอเทมในรูปแบบที่สูตรนี้ต้องรู้จัก (helper เป็นคนแปลงมาจาก master data) */
export interface DroppableItem {
  id: number
  rarityId: number
}

/** ความหายากในรูปแบบที่สูตรนี้ต้องรู้จัก */
export interface RarityEntry {
  id: number
  name: string
  dropWeight: number
}

/**
 * Input: baseWeight - น้ำหนักดรอปพื้นฐานของความหายาก, luck - ค่าโชคของผู้เล่น
 * Process: ปรับน้ำหนักด้วยเลขชี้กำลัง baseWeight^(SCALE/(SCALE+luck))
 *          ยิ่ง luck สูง เลขชี้กำลังยิ่งเข้าใกล้ 0 ทำให้ของหายาก (น้ำหนักน้อย) ไล่ขึ้นมาใกล้ของธรรมดา
 * Output: number (น้ำหนักหลังปรับ)
 */
export function calcAdjustedWeight(baseWeight: number, luck: number): number {
  if (baseWeight <= 0) return 0
  if (luck <= 0) return baseWeight
  return Math.pow(baseWeight, DROP_CONFIG.LUCK_SCALE / (DROP_CONFIG.LUCK_SCALE + luck))
}

/**
 * Input: rarityName - ชื่อความหายาก (F ถึง S)
 * Process: แปลงชื่อเป็นลำดับตัวเลขเพื่อใช้เทียบช่วง
 * Output: number (-1 เมื่อไม่รู้จักชื่อนั้น)
 */
export function rarityRank(rarityName: string): number {
  return RARITY_ORDER.indexOf(rarityName as RarityName)
}

/**
 * Input: rarities - list ความหายากทั้งหมด, rule - กติกาของหีบ (ช่วงความหายาก)
 * Process: กรองเหลือเฉพาะความหายากที่หีบนั้นสุ่มได้ (เช่น หีบธรรมดา = F ถึง C)
 * Output: RarityEntry[]
 */
export function filterRaritiesForChest(
  rarities: readonly RarityEntry[],
  rule: ChestRule
): RarityEntry[] {
  const min = rarityRank(rule.minRarity)
  const max = rarityRank(rule.maxRarity)

  return rarities.filter((r) => {
    const rank = rarityRank(r.name)
    return rank >= min && rank <= max
  })
}

/**
 * Input: rarities - ความหายากที่กรองแล้ว, luck - ค่าโชค
 * Process: สร้างกองสุ่มพร้อมน้ำหนักที่ปรับตามโชคแล้ว
 * Output: Weighted<number>[] (value คือ rarityId)
 */
export function buildRarityPool(
  rarities: readonly RarityEntry[],
  luck: number
): Weighted<number>[] {
  return rarities.map((r) => ({
    value: r.id,
    weight: calcAdjustedWeight(r.dropWeight, luck),
  }))
}

/**
 * Input: items - ไอเทมทั้งหมดที่ดรอปได้, rarities - ความหายากทั้งหมด,
 *        chestType - ประเภทหีบ, rule - กติกาของหีบจาก chest_types (ไม่ส่ง = ใช้ CHEST_CONFIG),
 *        luck - ค่าโชค, rng - ตัวสุ่ม
 * Process: กรองความหายากตามประเภทหีบ → สุ่มความหายากตามน้ำหนัก → สุ่มไอเทมในความหายากนั้น
 *          ทำซ้ำจนครบจำนวนตัวเลือกของหีบ โดยไม่ให้ได้ไอเทมซ้ำกันเอง
 * Output: DroppableItem[] (อาจได้น้อยกว่าที่กำหนดถ้าไอเทมในระบบมีไม่พอ)
 */
export function rollChestOptions(params: {
  items: readonly DroppableItem[]
  rarities: readonly RarityEntry[]
  chestType: ChestType
  rule?: ChestRule
  luck: number
  rng?: RandomFn
}): DroppableItem[] {
  const { items, rarities, chestType, luck, rng = defaultRng } = params
  const rule = params.rule ?? CHEST_CONFIG[chestType]

  const allowedRarities = filterRaritiesForChest(rarities, rule)
  if (allowedRarities.length === 0 || items.length === 0) return []

  const allowedRarityIds = new Set(allowedRarities.map((r) => r.id))
  const candidates = items.filter((i) => allowedRarityIds.has(i.rarityId))
  if (candidates.length === 0) return []

  // ให้น้ำหนักไอเทมแต่ละชิ้นตามความหายากของมัน แล้วสุ่มแบบไม่ซ้ำทีเดียวจบ
  const weightByRarity = new Map<number, number>()
  for (const entry of buildRarityPool(allowedRarities, luck)) {
    weightByRarity.set(entry.value, entry.weight)
  }

  const pool: Weighted<DroppableItem>[] = candidates.map((item) => ({
    value: item,
    weight: weightByRarity.get(item.rarityId) ?? 0,
  }))

  return pickWeightedDistinct(pool, rule.optionCount, rng)
}

// ==========================================
// ของที่ได้เมื่อศัตรูตาย
// ==========================================

/** ประเภทศัตรูที่มีผลต่อของดรอป */
export type EnemyKind = 'normal' | 'elite' | 'boss'

/**
 * Input: chance - โอกาสพื้นฐาน (0-1), luck - ค่าโชคของผู้เล่น
 * Process: เพิ่มโอกาสตามโชค chance × (1 + luck / 100) และไม่ให้เกิน 100%
 * Output: number (0-1)
 */
export function scaleChanceByLuck(chance: number, luck: number): number {
  return Math.min(1, chance * (1 + Math.max(0, luck) / LOOT_CONFIG.LUCK_CHANCE_DIVISOR))
}

/**
 * Input: kind - ประเภทศัตรูที่ตาย, waveNumber - wave ปัจจุบัน, luck - โชค, rng - ตัวสุ่ม
 * Process: ลูกน้องมีโอกาสดรอปเงิน หัวหน้าและบอสดรอปทุกครั้ง (บอสยิ่ง wave สูงยิ่งได้มาก)
 * Output: number (จำนวนเงิน, 0 = ไม่ดรอป)
 */
export function rollKillGold(
  kind: EnemyKind,
  waveNumber: number,
  luck: number,
  rng: RandomFn = defaultRng
): number {
  switch (kind) {
    case 'boss':
      return LOOT_CONFIG.BOSS_GOLD_BASE + LOOT_CONFIG.BOSS_GOLD_PER_WAVE * Math.max(1, waveNumber)
    case 'elite':
      return LOOT_CONFIG.ELITE_GOLD
    default:
      return rollChance(scaleChanceByLuck(LOOT_CONFIG.MINION_GOLD_CHANCE, luck), rng)
        ? LOOT_CONFIG.MINION_GOLD
        : 0
  }
}

/**
 * Input: kind - ประเภทศัตรูที่ตาย, luck - โชค, rng - ตัวสุ่ม
 * Process: บอสดรอปหีบบอสเสมอ หัวหน้าและลูกน้องทอยตามโอกาสที่ปรับด้วยโชค
 * Output: ChestType | null (null = ไม่ดรอปหีบ)
 */
export function rollKillChest(
  kind: EnemyKind,
  luck: number,
  rng: RandomFn = defaultRng
): ChestType | null {
  switch (kind) {
    case 'boss':
      return ChestType.BOSS
    case 'elite':
      return rollChance(scaleChanceByLuck(LOOT_CONFIG.ELITE_CHEST_CHANCE, luck), rng) ? ChestType.ELITE : null
    default:
      return rollChance(scaleChanceByLuck(LOOT_CONFIG.NORMAL_CHEST_CHANCE, luck), rng) ? ChestType.NORMAL : null
  }
}

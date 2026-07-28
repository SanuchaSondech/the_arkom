import type {
  ItemMasterData,
  RarityMasterData,
  ItemCategoryMasterData,
  ItemEffectMasterData,
} from './masterData'

/**
 * ⚡ ItemEffectDetail — เอฟเฟกต์/บัฟของไอเทม พร้อมชื่อ Stat ที่ถอดรหัสแล้ว
 */
export interface ItemEffectDetail extends ItemEffectMasterData {
  /** ชื่อของ Stat ที่เพิ่ม (เช่น "physical_attack", "arkom_attack", "hp", "speed", "luck", "pickup_radius") */
  statName: string
}

/**
 * 🎒 DetailedItemDTO — ข้อมูลไอเทมแบบละเอียดครบถ้วนทุกความสัมพันธ์
 * 
 * ความหมาย: รวบรวมข้อมูลทุกมิติของไอเทม (ชื่อ, คำอธิบาย, รูปภาพ, ความหายาก, หมวดหมู่, บัฟสเตตัส)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดหน้าต่างสุ่มหีบบอส ร้านค้าซื้อของ และหน้ารายการไอเทมในกระเป๋า
 */
export interface DetailedItemDTO extends ItemMasterData {
  /** ข้อมูลระดับความหายาก (F ถึง S พร้อม drop_weight) */
  rarity: RarityMasterData | null
  /** รายการหมวดหมู่ของไอเทม (เครื่องราง, อาวุธ, ของใช้) */
  categories: ItemCategoryMasterData[]
  /** รายการบัฟ/เอฟเฟกต์ที่ไอเทมนี้บวกเพิ่มให้ผู้เล่น (พร้อมชื่อ statName) */
  effects: ItemEffectDetail[]
}

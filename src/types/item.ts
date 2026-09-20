import type {
  ItemMasterData,
  RarityMasterData,
  ItemCategoryMasterData,
  ItemEffectMasterData,
  ChestTypeMasterData,
} from './masterData'
import type { SpriteSheetConfig } from './sprite'

export type { ChestTypeMasterData }

/**
 * ⚡ ItemEffectDetail — เอฟเฟกต์/บัฟของไอเทม พร้อมชื่อ Stat ที่ถอดรหัสแล้ว
 */
export interface ItemEffectDetail extends ItemEffectMasterData {
  /** ชื่อของ Stat ที่เพิ่ม (เช่น "physical_attack", "arkom_attack", "hp", "speed", "luck", "pickup_radius") */
  statName: string
}

/**
 * 🎒 DetailedItemDTO — ข้อมูลไอเทมแบบรายละเอียดครบถ้วนทุกความสัมพันธ์
 * 
 * ความหมาย: รวบรวมข้อมูลทุกมิติของไอเทม (ชื่อ, คำอธิบาย, รูปภาพ, ความหายาก, หมวดหมู่, บัฟสเตตัส)
 * การนำไปใช้: Back-End/Front-End นำไปใช้วาดหน้าต่างสุ่มหีบบอส ร้านค้าซื้อของ และหน้ารายการไอเทมในกระเป๋า
 */
export interface DetailedItemDTO extends ItemMasterData {
  /** ข้อมูลระดับความหายาก (F ถึง S พร้อม drop_weight) */
  rarity?: RarityMasterData
  /** รายการหมวดหมู่ของไอเทม (เครื่องราง, อาวุธ, ของใช้) */
  categories: ItemCategoryMasterData[]
  /** รายการบัฟ/เอฟเฟกต์ที่ไอเทมนี้บวกเพิ่มให้ผู้เล่น (พร้อมชื่อ statName) */
  effects: ItemEffectDetail[]
}

/**
 * 🎁 DetailedChestTypeDTO — ข้อมูลหีบสมบัติแบบละเอียดพร้อมข้อมูลระดับความหายากต่ำสุด-สูงสุด
 */
export interface DetailedChestTypeDTO extends ChestTypeMasterData {
  /** ข้อมูลระดับความหายากต่ำสุด */
  minRarity?: RarityMasterData
  /** ข้อมูลระดับความหายากสูงสุด */
  maxRarity?: RarityMasterData
  /** คอนฟิกสเกลภาพและแอนิเมชัน (มาตรฐาน 128x128 px, 2 เฟรม: ปิด/เปิด) */
  spriteConfig?: SpriteSheetConfig
}

/** เหตุการณ์ที่กระตุ้นการทำงานของ Special Tag */
export const SpecialTagTrigger = {
  ON_HIT: 'ON_HIT',
  ON_HURT: 'ON_HURT',
  ON_KILL: 'ON_KILL',
  ON_LETHAL: 'ON_LETHAL',
  ON_WAVE_START: 'ON_WAVE_START',
  ON_INTERVAL: 'ON_INTERVAL',
} as const

export type SpecialTagTrigger = (typeof SpecialTagTrigger)[keyof typeof SpecialTagTrigger]

/** บริบทที่ส่งเข้าให้ Special Tag คำนวณเป็นลำดับสุดท้าย */
export interface SpecialTagContext {
  damage: number
  playerStats: import('./character').CharacterStats
  target?: {
    id?: number
    x?: number
    y?: number
    currentHp?: number
    maxHp?: number
  }
  attacker?: {
    id?: number
    x?: number
    y?: number
  }
}

/** ผลลัพธ์สุดท้ายหลังผ่านทุก Special Tag ที่ Backend หยิบไปใช้ได้ทันที */
export interface SpecialTagExecutionSummary {
  finalDamage: number
  statusEffects: string[]
  triggeredTags: string[]
  preventDeath: boolean
}

/**
 * gameConfig — ปรับสมดุลของเกมทั้งหมด
 *
 * กฎเหล็ก: ห้ามฮาร์ดโค้ดตัวเลขสมดุลลงใน `formulas/`, `helpers/` หรือ `services/`
 * ถ้าจะปรับความยากง่ายของเกม ต้องแก้ได้จบในไฟล์นี้ไฟล์เดียว
 */

// ==========================================
// COMBAT — การคำนวณความเสียหาย
// ==========================================

export const COMBAT_CONFIG = {
  /**
   * ค่า defense ที่ลดดาเมจได้ครึ่งหนึ่งพอดี: ตัวคูณดาเมจ = K / (K + defense)
   * ไม่มีเพดาน — ทุกแต้มเพิ่มเลือดที่ทนได้จริงเท่ากันเสมอ (HP × (1 + defense / K))
   */
  DEFENSE_K: 30,
  /** เกราะติดลบทำให้โดนแรงขึ้นได้สูงสุดกี่เท่า (ตัวคูณเข้าใกล้ค่านี้แต่ไม่ถึง) */
  DEFENSE_NEG_MAX_MULT: 2,
  /** ความเสียหายขั้นต่ำที่โจมตีติดเสมอ (กันเคสตีไม่เข้าเลย) */
  MIN_DAMAGE: 1,
} as const

// ==========================================
// XP & LEVEL — เส้นโค้งเลเวลผู้เล่น
// ==========================================

export const XP_CONFIG = {
  /**
   * ตัวคูณเส้นโค้ง XP สะสม: totalXp(level) = FACTOR × level × (level - 1)
   * ผลพลอยได้คือ XP ที่ต้องใช้เลื่อนขั้นถัดไป = FACTOR × 2 × level
   */
  CURVE_FACTOR: 5,
  /** เลเวลต่ำสุดของผู้เล่น */
  MIN_LEVEL: 1,
} as const

// ==========================================
// WAVE — ระบบ wave ศัตรูและบอส
// ==========================================

export const WAVE_CONFIG = {
  /** ความยาว wave แรก (วินาที) = 1 นาที */
  FIRST_WAVE_DURATION_SEC: 60,
  /** ความยาว wave สูงสุด (วินาที) = 4 นาที */
  MAX_WAVE_DURATION_SEC: 240,
  /** ไต่จาก FIRST ถึง MAX ภายในกี่ wave (wave ที่เกินนี้ใช้ MAX ตลอด) */
  DURATION_RAMP_WAVES: 10,
  /** จำนวน wave ต่อ 1 รอบ ใช้เมื่อ master data ยังไม่มีข้อมูล wave (ถ้ามีข้อมูล ใช้จำนวน wave ในข้อมูล) */
  TOTAL_WAVES: 8,

  /** โอกาสเกิดหัวหน้า (elite) ต่อวินาที ระหว่างที่ wave กำลังดำเนินอยู่ */
  ELITE_SPAWN_CHANCE_PER_SEC: 0.02,
  /** เว้นระยะขั้นต่ำระหว่างหัวหน้าสองตัว (วินาที) */
  ELITE_MIN_INTERVAL_SEC: 30,
  /** โอกาสที่หัวหน้าจะดรอปไอเทมเมื่อถูกฆ่า */
  ELITE_DROP_CHANCE: 0.5,

  /** ตัวคูณ HP/ATK ที่ใช้เมื่อ master data ของ wave ยังไม่มี */
  FALLBACK_HP_MULTIPLIER: 1.0,
  FALLBACK_ATTACK_MULTIPLIER: 1.0,
  /** เพดานศัตรูบนจอเมื่อ wave_enemy ไม่ได้ระบุ max_on_screen */
  DEFAULT_MAX_ON_SCREEN: 200,
} as const

// ==========================================
// SKILL — เลเวลสกิลและการสุ่มการ์ดตอนเลเวลอัป
// ==========================================

export const SKILL_CONFIG = {
  /** เลเวลสูงสุดของสกิล (ตาม requirement.md) */
  MAX_LEVEL: 6,
  /** เลเวลที่สกิลแตกออกเป็นสายย่อย */
  BRANCH_LEVEL: 5,
  /** จำนวนการ์ดที่ยื่นให้ผู้เล่นเลือกตอนเลเวลอัป */
  CARD_CHOICES: 5,

  /** น้ำหนักตั้งต้นของทุกสกิล (เท่ากันหมด) */
  BASE_WEIGHT: 100,
  /** ตัวคูณน้ำหนักของสกิลที่ถืออยู่แล้วและยังไม่ตัน */
  OWNED_UPGRADE_MULTIPLIER: 2.0,
  /** ตัวคูณน้ำหนักต่อ 1 category ที่ตรงกับสกิลที่ถืออยู่ */
  SAME_CATEGORY_MULTIPLIER: 1.4,
  /** จำกัดจำนวนครั้งที่โบนัส category ทบกันได้ */
  MAX_CATEGORY_STACK: 3,
} as const

// ==========================================
// ITEM & CHEST — หีบสมบัติและอัตราดรอป
// ==========================================

/** ประเภทหีบทั้ง 3 แบบตาม requirement.md */
export enum ChestType {
  /** หีบธรรมดา — ดรอประหว่างเล่น */
  NORMAL = 'NORMAL',
  /** หีบหัวหน้า — ได้จากการฆ่า elite */
  ELITE = 'ELITE',
  /** หีบบอส — ได้เมื่อจบ wave */
  BOSS = 'BOSS',
}

/** ลำดับความหายากจากหาง่ายสุดไปหายากสุด (ตรงกับ note ใน database.dbml) */
export const RARITY_ORDER = ['F', 'E', 'D', 'C', 'B', 'A', 'S'] as const

export type RarityName = (typeof RARITY_ORDER)[number]

export interface ChestRule {
  /** จำนวนตัวเลือกที่ยื่นให้ผู้เล่น */
  optionCount: number
  /** ช่วงความหายากที่หีบนี้สุ่มได้ */
  minRarity: RarityName
  maxRarity: RarityName
}

export const CHEST_CONFIG: Record<ChestType, ChestRule> = {
  [ChestType.NORMAL]: { optionCount: 5, minRarity: 'F', maxRarity: 'C' },
  [ChestType.ELITE]: { optionCount: 5, minRarity: 'D', maxRarity: 'A' },
  [ChestType.BOSS]: { optionCount: 3, minRarity: 'S', maxRarity: 'S' },
}

export const DROP_CONFIG = {
  /**
   * ค่าคงที่ควบคุมผลของ luck ต่อการดรอปของหายาก
   * น้ำหนักปรับแล้ว = baseWeight ^ (SCALE / (SCALE + luck))
   * ยิ่ง luck สูง เลขชี้กำลังยิ่งเข้าใกล้ 0 ทำให้ทุก rarity มีน้ำหนักใกล้เคียงกัน
   */
  LUCK_SCALE: 50,
} as const

// ==========================================
// LOOT — ของที่ได้เมื่อศัตรูตาย และเงินตอนจบรอบ (ตามเอกสารออกแบบสูตร)
// ==========================================

export const LOOT_CONFIG = {
  /** โอกาสลูกน้อง 1 ตัวดรอปหีบธรรมดา (0.3% ≈ 10 ใบต่อรอบ) */
  NORMAL_CHEST_CHANCE: 0.003,
  /** โอกาสหัวหน้า (elite) ดรอปหีบหัวหน้า */
  ELITE_CHEST_CHANCE: 0.5,
  /** โอกาสลูกน้องดรอปเงิน และจำนวนที่ดรอป */
  MINION_GOLD_CHANCE: 0.2,
  MINION_GOLD: 1,
  /** เงินจากหัวหน้า (ได้ทุกครั้ง) */
  ELITE_GOLD: 10,
  /** เงินจากบอส = BASE + PER_WAVE × เลข wave */
  BOSS_GOLD_BASE: 30,
  BOSS_GOLD_PER_WAVE: 10,
  /** เงินโบนัสต่อ 1 wave ที่ผ่าน ตอนจบรอบ */
  WAVE_CLEAR_GOLD: 20,
  /** ชนะครบทุก wave ได้เงินที่เก็บระหว่างรอบเพิ่มอีกกี่เท่า (0.5 = +50%) */
  WIN_GOLD_BONUS: 0.5,
  /** โอกาสทุกอย่าง × (1 + luck / DIVISOR) */
  LUCK_CHANCE_DIVISOR: 100,
} as const

// ==========================================
// PLAYER — ค่าเริ่มต้นและเพดานสเตตัส
// ==========================================

export const PLAYER_CONFIG = {
  /** คูลดาวน์ลดได้สูงสุดกี่ % (กันสกิลยิงถี่เกินไป) */
  MAX_COOLDOWN_REDUCTION: 80,
  /** ช่วงเวลาถี่สุดที่สกิลยิงได้ (วินาที) */
  MIN_SKILL_INTERVAL_SEC: 0.05,
  /** โอกาสคริติคอลสูงสุด (1.0 = 100%) */
  MAX_CRITICAL_CHANCE: 1.0,
} as const

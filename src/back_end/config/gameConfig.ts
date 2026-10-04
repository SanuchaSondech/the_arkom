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
  /** ดาเมจต่อเนื่อง (dot) ติ๊กทุกกี่ ms — ไม่คิดคริและเกราะ */
  DOT_TICK_MS: 500,
  /** สโลว์หนักสุดเหลือความเร็วกี่เท่า (0.3 = ช้าลงได้สูงสุด 70% ไม่มีวันหยุดนิ่ง) */
  SLOW_MIN_MULTIPLIER: 0.3,
  /** ดูดเลือดรวมทุกแหล่งได้ไม่เกินกี่ % ของเลือดสูงสุด ต่อ 1 วินาที */
  LIFESTEAL_MAX_PER_SEC_PCT: 3,
  /** เพดานดูดเลือดนับเป็นหน้าต่างละกี่ ms (1000 = รีเซ็ตทุก 1 วินาที) */
  LIFESTEAL_WINDOW_MS: 1000,
} as const

// ==========================================
// XP & LEVEL — เส้นโค้งเลเวลผู้เล่น
// ==========================================

export const XP_CONFIG = {
  /** เลเวลต่ำสุดของผู้เล่น */
  MIN_LEVEL: 1,
  /**
   * EXP ที่ต้องใช้เลื่อนจากเลเวล L ไป L+1:
   *   need(L) = ⌊ BASE + LINEAR × L + QUAD × (L - 1)² ⌋
   * ได้ need(1) = 13, need(10) = 38, need(20) = 104 → จบ 8 wave ที่ประมาณเลเวล 39
   */
  NEED_BASE: 12,
  NEED_LINEAR: 1,
  NEED_QUAD: 0.2,
  /** ไม่รับสกิล (Skip) ครั้งที่ n ของรอบ หัก need(L) × min(1, STEP × n) — ครั้งที่ 5 ขึ้นไปหักเต็มหลอด */
  SKIP_PENALTY_STEP: 0.2,
} as const

// ==========================================
// WAVE — ระบบ wave ศัตรูและบอส
// ==========================================

export const WAVE_CONFIG = {
  /** จำนวน wave ต่อ 1 รอบ ใช้เมื่อ master data ยังไม่มีข้อมูล wave (ถ้ามีข้อมูล ใช้จำนวน wave ในข้อมูล) */
  TOTAL_WAVES: 8,

  /** ความยาว wave = min(MAX, FIRST + STEP × (wave - 1)) → 60, 80, 100 … 200 วินาทีที่ wave 8 */
  FIRST_WAVE_DURATION_SEC: 60,
  DURATION_STEP_SEC: 20,
  MAX_WAVE_DURATION_SEC: 240,

  /**
   * ตัวคูณความยากตามเลข wave แบบ 1 + LINEAR × (w - 1) + QUAD × (w - 1)²
   * ช่วงแรกง่าย แล้วเร่งช่วงท้าย: HP ×5.6 และ ATK ×3.3 ที่ wave 8
   * แล้วคูณ hp_multiplier / attack_multiplier จากตาราง wave อีกชั้น (ใช้ปรับเฉพาะแมพ ค่าปกติ 1.0)
   */
  HP_LINEAR: 0.10,
  HP_QUAD: 0.08,
  ATK_LINEAR: 0.12,
  ATK_QUAD: 0.03,
  /** อัตราเกิดผีคูณ 1 + LINEAR × (w - 1) → ×3.1 ที่ wave 8 */
  SPAWN_LINEAR: 0.30,
  /** ระหว่าง wave ผีเกิดถี่ขึ้นเรื่อยๆ: ×(1 + RAMP × เวลาที่ผ่านไป / ความยาว wave) → ปลาย wave ×1.5 */
  SPAWN_RAMP_IN_WAVE: 0.5,
  /** EXP ต่อผีคูณ 1 + LINEAR × (w - 1) → ×1.7 ที่ wave 8 */
  XP_LINEAR: 0.10,

  /** โอกาสเกิดหัวหน้า (elite) ต่อวินาที ระหว่างที่ wave กำลังดำเนินอยู่ */
  ELITE_SPAWN_CHANCE_PER_SEC: 0.02,
  /** เว้นระยะขั้นต่ำระหว่างหัวหน้าสองตัว (วินาที) */
  ELITE_MIN_INTERVAL_SEC: 30,

  /** ตัวคูณเสริมจากตาราง wave เมื่อ master data ไม่ได้ระบุ (ไม่มีผล) */
  FALLBACK_HP_MULTIPLIER: 1.0,
  FALLBACK_ATTACK_MULTIPLIER: 1.0,
  /** เพดานศัตรูบนจอเมื่อ wave_enemy ไม่ได้ระบุ max_on_screen */
  DEFAULT_MAX_ON_SCREEN: 200,
} as const

// ==========================================
// SKILL — เลเวลสกิลและการสุ่มการ์ดตอนเลเวลอัป
// ==========================================

export const SKILL_CONFIG = {
  /** เลเวลสูงสุดของสกิล (ตันที่เลเวล 5 ตามข้อตกลง) */
  MAX_LEVEL: 5,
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

  /** สุ่มการ์ดใหม่ (Reroll) ได้ฟรีกี่ครั้งต่อรอบ */
  FREE_REROLLS_PER_RUN: 2,

  /** การ์ดสำรอง (โผล่เมื่อสกิลที่สุ่มได้ไม่ครบ CARD_CHOICES เช่น ทุกสกิลเต็มแล้ว): ฮีลกี่ % ของเลือดสูงสุด */
  FALLBACK_HEAL_PCT: 30,
  /** การ์ดสำรอง: ได้เงินเท่าไหร่ (นับเป็นเงินระหว่างรอบ บันทึกลงเซฟตอน checkpoint / จบรอบ) */
  FALLBACK_GOLD: 20,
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

/**
 * กติกาหีบสำรอง — ใช้เมื่อตาราง chest_types ใน master data ไม่มีหีบประเภทนั้น
 * (ปกติ back_end อ่านจาก chest_types ก่อน ดู lootHelper.resolveChestRule)
 */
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
// SPECIAL TAG — ความสามารถพิเศษของไอเทม
// ==========================================

export const SPECIAL_TAG_CONFIG = {
  /** tag ที่ทำงานแบบ ON_INTERVAL ถูกเรียกทุกกี่วินาที (เดินจาก GameService.tickPlayer) */
  INTERVAL_SEC: 1,
  /** fire_burn: ตีโดนแล้วเพิ่มดาเมจกี่ % (เข้ากลุ่ม "เราตีแรงขึ้น" จึงผ่านคริและ defense) */
  FIRE_BURN_BONUS_PCT: 20,
  /** ghost_repel: ลดดาเมจที่ผู้เล่นได้รับกี่ % (โดนอย่างน้อย 1 เสมอ) */
  GHOST_REPEL_REDUCTION_PCT: 20,
} as const

// ==========================================
// ABILITY — ความสามารถเฉพาะตัวของตัวละคร
// ==========================================

export const ABILITY_CONFIG = {
  /**
   * ยอด (นักมวย) ตาม classes.json: "physical_attack+30%, arkom_attack+10%, demerit-100%
   * เมื่อใช้อาวุธประเภทมือเปล่า: cooldown+50"
   */
  YOD_PHYSICAL_ATTACK_PCT: 30,
  YOD_ARKOM_ATTACK_PCT: 10,
  YOD_DEMERIT_PCT: -100,
  /** สเตตัส cooldown ที่เพิ่มเมื่อสกิลเป็นประเภทมือเปล่า (หน่วยเดียวกับสเตตัส cooldown: +50 = ยิงถี่ขึ้น 1.5 เท่า) */
  YOD_BAREHAND_COOLDOWN_BONUS: 50,
} as const

// ==========================================
// MAP — ค่าสำรองของแผนที่
// ==========================================

export const MAP_CONFIG = {
  /** ขนาดฉาก (px) ที่ใช้เมื่อหาแผนที่ใน master data ไม่เจอ เพื่อให้เปิดฉากได้โดยไม่พัง */
  FALLBACK_WIDTH: 2000,
  FALLBACK_HEIGHT: 2000,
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
  /** ฟื้นเลือดต่อวินาที = recovery / DIVISOR (recovery 5 = 0.5 HP ต่อวินาที) */
  RECOVERY_DIVISOR: 10,
  /**
   * สเตตัส cooldown ต่ำสุด (%) — สูตรเป็นแบบเร่งความถี่ (haste) จึงไม่ต้องมีเพดานบน
   * ช่วงเวลายิง = คูลดาวน์สกิล / (1 + cooldown / 100)
   */
  MIN_COOLDOWN_STAT: -50,
  /** ช่วงเวลาถี่สุดที่สกิลยิงได้ (วินาที) */
  MIN_SKILL_INTERVAL_SEC: 0.05,
  /** ช่วงอมตะหลังโดนตี (ms) กันผีหลายตัวรุมตายในเฟรมเดียว */
  HIT_IFRAME_MS: 300,
  /** โอกาสคริติคอลสูงสุด (1.0 = 100%) */
  MAX_CRITICAL_CHANCE: 1.0,
} as const

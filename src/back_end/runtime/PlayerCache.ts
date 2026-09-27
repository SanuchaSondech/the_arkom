import type { CharacterStats } from '../../types'
import { GameSessionManager, MasterDataManager } from '../../data_base/database_services'
import { buildPlayerStats } from '../helpers'
import { getSpecialTagHandler } from '../special_tags'
import { SkillCooldowns } from './SkillCooldowns'

/**
 * PlayerCache — สเตตัสสุทธิและ special tag ของผู้เล่นที่คำนวณแล้วจำไว้
 *
 * คำนวณซ้ำได้เสมอจากตัวละคร + ไอเทมใน session จึงล้างทิ้งได้ทุกเมื่อ
 * ถูกอ่านทุกครั้งที่ตีโดน/โดนตี/ทุกเฟรม จึงต้องจำไว้ ไม่คำนวณใหม่ทุกครั้ง
 */

/** tag ที่เตือนไปแล้ว — เตือนครั้งเดียวต่อชื่อ ไม่รก console */
const warnedUnknownTags = new Set<string>()

let playerStats: CharacterStats | null = null
let activeTags: string[] | null = null

/**
 * ตรารับรองว่าแคชเป็นของ session และกระเป๋าชุดไหน
 * session สร้าง array กระเป๋าใหม่ทุกครั้งที่ไอเทมเปลี่ยน เริ่มรอบใหม่ หรือโหลดเซฟ
 * จึงเทียบ reference ได้ใน O(1) ว่าแคชยังใช้ได้ไหม (กันกรณี front_end โหลดเซฟเองตรงๆ)
 */
let stampInventory: readonly number[] | null = null
let stampCharacterId = -1

/**
 * Input: ไม่มี
 * Process: ถ้ากระเป๋าหรือตัวละครใน session ไม่ใช่ชุดเดียวกับตอนสร้างแคช ให้ล้างแคชสเตตัสและ tag
 * Output: void
 */
function validateStamp(): void {
  const inventory = GameSessionManager.getInventoryItemIds()
  const characterId = GameSessionManager.getSelectedCharacterId()
  if (inventory !== stampInventory || characterId !== stampCharacterId) {
    playerStats = null
    activeTags = null
    SkillCooldowns.invalidateIntervals()
    stampInventory = inventory
    stampCharacterId = characterId
  }
}

export const PlayerCache = {
  /**
   * Input: ไม่มี
   * Process: คืนสเตตัสสุทธิของผู้เล่นจากแคช ถ้ายังไม่มีจะคำนวณจากตัวละครและไอเทมใน session
   * Output: CharacterStats | null (null เมื่อยังไม่มี session หรือหาตัวละครไม่เจอ)
   */
  getStats(): CharacterStats | null {
    validateStamp()
    if (!playerStats && GameSessionManager.isSessionActive()) {
      playerStats = buildPlayerStats({
        characterId: GameSessionManager.getSelectedCharacterId(),
        itemIds: GameSessionManager.getInventoryItemIds(),
      })
    }
    return playerStats
  },

  /**
   * Input: ไม่มี
   * Process: คืน special tag ของไอเทมทุกชิ้นที่ถืออยู่ (ไม่ซ้ำกัน) รวบรวมครั้งเดียวแล้วจำไว้
   *          tag ที่ไม่รู้จักถูกตัดทิ้ง และเตือนใน console ครั้งเดียวต่อชื่อ
   * Output: readonly string[]
   */
  getActiveTags(): readonly string[] {
    validateStamp()
    if (!activeTags) {
      const unique = new Set<string>()
      for (const itemId of GameSessionManager.getInventoryItemIds()) {
        const tags = MasterDataManager.items.get(itemId)?.special_tags
        if (!tags) continue
        for (const tag of tags) {
          // ชื่อ tag ต้องตรงกับที่ลงทะเบียนใน special_tags/index.ts เท่านั้น (เช่น fire_burn ไม่ใช่ fire)
          if (!getSpecialTagHandler(tag)) {
            if (!warnedUnknownTags.has(tag)) {
              warnedUnknownTags.add(tag)
              console.warn(`[back_end] ไอเทม ${itemId} มี special tag "${tag}" ที่ไม่รู้จัก — ดูชื่อที่ใช้ได้ใน back_end/special_tags/README.md`)
            }
            continue
          }
          unique.add(tag)
        }
      }
      activeTags = [...unique]
    }
    return activeTags
  },

  /**
   * Input: ไม่มี
   * Process: ล้างสเตตัสและ tag ที่จำไว้ ต้องเรียกทุกครั้งที่ไอเทมในกระเป๋าเปลี่ยน
   * Output: void
   */
  invalidate(): void {
    playerStats = null
    activeTags = null
    stampInventory = null
    SkillCooldowns.invalidateIntervals()
  },

  /**
   * Input: ไม่มี
   * Process: ล้างทั้งหมด รวมตราของ session (เริ่มรอบใหม่ / จบรอบ / โหลดเซฟ)
   * Output: void
   */
  clear(): void {
    PlayerCache.invalidate()
    stampCharacterId = -1
  },
}

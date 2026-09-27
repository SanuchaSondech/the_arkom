/**
 * services — Facade ชั้นเดียวที่ front_end ได้รับอนุญาตให้เรียก
 *
 * กฎของชั้นนี้:
 * 1. front_end ห้าม import helpers / formulas / domain / runtime และห้ามเรียก data_base ตรงๆ
 *    ต้องผ่าน service เท่านั้น (วิธีใช้ทีละฉากอยู่ใน back_end/README.md)
 * 2. service ไม่เก็บ state เอง — อ่าน/เขียนผ่าน GameSessionManager และ SaveManager
 * 3. ทุกเมธอดต้องคืนค่าที่ปลอดภัยเมื่อข้อมูลไม่ครบ (null / [] / false)
 *
 * CharacterService, MapService และ SaveService ถูกเรียกจาก front_end อยู่แล้ว
 *    (CharSelectScene, MapSelectScene, GameScene) ห้ามเปลี่ยนชื่อหรือ signature
 *    ของเมธอดที่ถูกใช้อยู่ ถ้าไม่ได้แก้ฝั่ง front_end พร้อมกัน
 */

export * from './IGameService'
export * from './ICharacterService'
export * from './IMapService'
export * from './ICombatService'
export * from './ISaveService'
export * from './IWaveService'
export * from './ISkillService'
export * from './IItemService'
export * from './IProgressionService'

import { GameServiceImpl } from '../service_impl/GameServiceImpl'
import { CharacterServiceImpl } from '../service_impl/CharacterServiceImpl'
import { MapServiceImpl } from '../service_impl/MapServiceImpl'
import { CombatServiceImpl } from '../service_impl/CombatServiceImpl'
import { SaveServiceImpl } from '../service_impl/SaveServiceImpl'
import { WaveServiceImpl } from '../service_impl/WaveServiceImpl'
import { SkillServiceImpl } from '../service_impl/SkillServiceImpl'
import { ItemServiceImpl } from '../service_impl/ItemServiceImpl'
import { ProgressionServiceImpl } from '../service_impl/ProgressionServiceImpl'

/** งานระดับทั้งเกม: เปิดเกม, เมนู, ตั้งฉาก, HUD, ผีตาย, จบรอบ — ดู back_end/README.md */
export const GameService = new GameServiceImpl()
export const CharacterService = new CharacterServiceImpl()
export const MapService = new MapServiceImpl()
export const CombatService = new CombatServiceImpl()
export const SaveService = new SaveServiceImpl()
export const WaveService = new WaveServiceImpl()
export const SkillService = new SkillServiceImpl()
export const ItemService = new ItemServiceImpl()
export const ProgressionService = new ProgressionServiceImpl()

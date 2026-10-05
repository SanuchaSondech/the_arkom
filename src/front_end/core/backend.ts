/**
 * backend.ts — ทางเข้าเดียว (Single Gateway) สำหรับ front_end ในการติดต่อกับ back_end
 * ห้าม front_end แตะไฟล์ภายใน back_end/runtime, formulas, domain ตรงๆ
 */
export {
  GameService,
  CharacterService,
  MapService,
  CombatService,
  SaveService,
  WaveService,
  SkillService,
  ItemService,
  ProgressionService,
} from '../../back_end/services'

export type {
  MenuInfo,
  SceneSetup,
  HudState,
  PauseInfo,
  EnemyKilledResult,
  RunSummary,
} from '../../back_end/services/IGameService'

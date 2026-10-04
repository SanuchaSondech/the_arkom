# screens/ — 1 หน้า = 1 โฟลเดอร์ = 1 Frame ใน Figma

| โฟลเดอร์ | ชนิด | service หลักที่เรียก |
| :-- | :-- | :-- |
| `boot/` | Scene | `GameService.boot()` |
| `main-menu/` | Scene | `GameService.getMenuInfo()`, `continueRun()` |
| `char-select/` | Scene | `CharacterService` |
| `map-select/` | Scene | `MapService` |
| `settings/` | Scene | `GameService.updateSettings()` |
| `run/` | Scene (+ HudScene) | `GameService`, `WaveService`, `CombatService` |
| `level-up/` | Overlay | `SkillService` |
| `chest/` | Overlay | `ItemService` |
| `pause/` | Overlay | `GameService.getPauseInfo()`, `SaveService` |
| `result/` | Scene | `GameService.endRun()` (RunSummary) |

## Flow
boot → main-menu → char-select → map-select → run → result → main-menu
(main-menu → continue → run, main-menu → settings, run ⇢ overlay: level-up / chest / pause)

## กฎ
- screens ห้าม import กันเอง ใช้ `SceneNavigator`
- ทุกโฟลเดอร์ต้องมี README บอก: หน้านี้ทำอะไร / service ที่เรียก / event เข้า-ออก / Figma frame ไหน

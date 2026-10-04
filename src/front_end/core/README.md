# core/ — โครงพื้นฐานที่ทุกหน้าใช้ร่วม

| โฟลเดอร์/ไฟล์ | หน้าที่ |
| :-- | :-- |
| `backend.ts` | ★ ทางเข้า back_end ทางเดียว: re-export `GameService, CharacterService, MapService, ...` ตามที่อนุญาต |
| `navigation/` | เปลี่ยนหน้า/เปิด-ปิด overlay แบบ typed |
| `events/` | GameEventBus: สื่อสารข้ามฉาก (run ↔ HUD ↔ overlay) |
| `layout/` | anchors, safe area, resize |
| `input/` | Keyboard / Gamepad / Touch joystick รวมเป็น action เดียว |
| `audio/` | BGM, SFX, ผูกกับ settings |
| `fx/` | CameraShake (trauma decay), HitStop |

## กฎ
- core ห้าม import `screens/` และ `gameplay/`
- ไฟล์ที่ import `back_end` ได้ มีเฉพาะ `backend.ts` (ที่อื่นให้ import จาก `core/backend`)

# gameplay/ — โลกของฉากต่อสู้

ใช้โดย `screens/run` เท่านั้น ห้าม import `screens/` และห้ามมีสูตรคำนวณ (เรียก service ของ back_end)

| โฟลเดอร์ | หน้าที่ |
| :-- | :-- |
| `world/` | พื้น/ขอบแมพ, camera follow |
| `entities/` | Player, Enemy, Projectile, Pickup (extends Phaser objects) — เก็บแค่ข้อมูลแสดงผล/ id |
| `systems/` | SpawnSystem, CombatSystem, SkillSystem, PickupSystem — 1 ระบบ 1 หน้าที่ ถูกเรียกโดย RunScene |
| `pools/` | EnemyPool, ProjectilePool, DamageTextPool, GemPool |

## กฎ 120 FPS
- ค้นหา entity ด้วย `Map<id, Entity>` ที่ทำ index ตอน spawn
- ไม่สร้าง object ใน update(); ใช้ scratch vector ตัวเดียว
- ระยะทางใช้ `DistanceBetweenSq`
- ดึงค่าจาก back_end ที่เป็น "object ใช้ซ้ำ" ต้องอ่านให้จบในเฟรม ห้ามเก็บ reference

# gameplay/systems/

แต่ละ system รับ context ที่จำเป็น มี `update(dt)` ที่ O(1) ต่อ entity และไม่ alloc
- SpawnSystem: ทำตาม `WaveEvent` + `getSpawnPlan()`
- CombatSystem: ตรวจชน → ส่ง "ใครตีใคร" ให้ `CombatService` → แสดงผลลัพธ์
- SkillSystem: ยิงสกิลตามคูลดาวน์จาก `SkillService`
- PickupSystem: ดูด EXP/ทอง/หีบ → `GameService.onEnemyKilled()` ผลลัพธ์

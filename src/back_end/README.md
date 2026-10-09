# Back-End Domain Layer (`src/back_end/`)

- หน้าที่: ควบคุมกฎเกณฑ์ทั้งหมดของเกม สูตรคำนวณ ดาเมจ เลเวลอัป คูลดาวน์ และวงจร Wave (Engine-Agnostic)
- รับเข้า: `src/types/`, `src/data_base/database_services`
- ใช้ที่: `src/front_end/` (ผ่าน `src/back_end/services/`)
- สมาชิก:
  - `config/`: ค่าคงที่การเล่นและกติกาพื้นฐาน
  - `domain/`: ความสามารถเฉพาะตัวของแต่ละคลาสตัวละคร
  - `formulas/`: สูตรคณิตศาสตร์บริสุทธิ์ (ดาเมจ, เกราะ, EXP, คริติคอล, สเกลเวฟ)
  - `helpers/`: ตัวแปลงและเตรียมข้อมูลสำหรับแจกการ์ดและคำนวณสเตตัส
  - `runtime/`: ออบเจกต์เก็บสถานะแคชความเร็วสูงใน RAM (Zero-GC)
  - `services/`: สัญญา Interface ของ Back-End Services ทั้งหมด
  - `service_impl/`: ตัวประมวลผลจริงตามสัญญาของ Services
  - `special_tags/`: ระบบเอฟเฟกต์เฉพาะตัวของไอเทม (On-Hit, On-Hurt)

---

## สรุปคำสั่งสำคัญ: ทุกเฟรมเรียก 4 อย่างนี้

```ts
const wave = WaveService.tick(dt, aliveEnemiesCount)        // ตรวจสอบ event ของ wave ประจำเฟรม
for (const id of SkillService.tickCooldowns(dt)) cast(id)   // สกิลที่ถึงเวลาปล่อย
GameService.tickPlayer(dt)                                  // ฟื้นเลือด + เดินนาฬิกา
hud.render(GameService.getHudState())                       // ดึงค่าที่ HUD ต้องวาด
```

## ตารางอ้างอิงด่วน: เจออะไร เรียกอะไร

| เหตุการณ์ | บริการที่เรียก |
| --- | --- |
| เปิดเกม | `GameService.boot(this)` |
| เลือกตัวละคร + แมพแล้วกดเริ่ม | `CharacterService.startSession(charId, mapId)` |
| เข้าฉากเกม | `GameService.getSceneSetup()` |
| สร้างผี | `CombatService.getEnemyStats(enemyId)` |
| กระสุนโดนผี | `CombatService.processPlayerHit(skillId, enemyId)` |
| ผีโดนตัวผู้เล่น | `CombatService.processEnemyHit(enemyId)` |
| ผีตาย | `GameService.onEnemyKilled(enemyId)` |
| เลเวลอัป | `SkillService.drawCards()` -> `chooseCard()` / `chooseFallback()` / `skipCards()` / `rerollCards()` |
| เปิดหีบ | `ItemService.openChest(type)` -> `takeItem(itemId)` |
| จบ wave | `GameService.isFinalWave()` ? `endRun(true)` : `WaveService.advanceWave()` |
| ตาย | `GameService.endRun(false)` |

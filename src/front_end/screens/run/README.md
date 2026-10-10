# screens/run/ — ฉากต่อสู้และการแสดงผลสนามรบ

โฟลเดอร์สำหรับซีนสนามรบหลัก (`RunScene`) และเลเยอร์ส่วนติดต่อผู้ใช้ (`HudScene`)

## 1. บทบาทและหน้าที่ (Responsibilities)
- `RunScene`: ตัวประสานงานหลักของเกมเพลย์ตามลำดับ 120 FPS ในลูป `update()`:
  `input` -> `wave tick` -> `spawn` -> `entities` -> `combat` -> `pickup` -> `sync HUD`
  - ตรวจจับและดักฟัง Event:
    - `OPEN_BOSS_CHEST`: สั่ง Pause ฉากและเปิด Overlay `ChestModal`
    - `BOSS_SPAWNED`: เชื่อมโยงข้อมูลบอสเข้าสู่ HUD
  - ข้อมูลและสถานะการต่อสู้ส่งผ่าน `SpawnSystem`, `CombatSystem`, `PickupSystem`
- `HudScene`: ฉากซ้อนทับด้านบน (แยกกล้อง ไม่ได้รับผลกระทบจาก Camera Shake)
  - วาดข้อมูลสเตตัสของผู้เล่น: เลือด (GhostBar), เลเวล, ค่าประสบการณ์ (ExpBar และหนี้ EXP), เวฟปัจจุบัน, เวลานับถอยหลัง, เงิน (Run Gold)
  - แถบเลือดบอสขนาดยาว (Boss HP Bar): แสดงเมื่อมีบอสที่ยังมีชีวิตในสนามรบ พร้อมพอร์ตเทรตและชื่อบอส ซิงค์แบบ Zero-GC Dirty Check
  - ทุกค่าคงที่ดึงจาก `UI_PARAMS.HUD` ใน `src/front_end/core/parameters/uiParameters.ts`

## 2. กฎเกณฑ์และมาตรฐาน
- Centralized Parameters: ขนาด, ตำแหน่ง, สี และความเร็วแอนิเมชันทั้งหมดประกาศใน `src/front_end/core/parameters/uiParameters.ts` ห้ามฮาร์ดโค้ดในซีน
- Zero-GC Standard: ตรวจสอบการเปลี่ยนแปลงผ่าน Dirty Check แคชตัวแปรล่วงหน้า ไม่จัดสรรออบเจกต์ใหม่ใน `update()`
- Pause Coordination: เมื่อเปิดหน้าต่างโมดอลใดๆ (Level-Up, Chest, Pause) ต้องหยุดเวลาโลกเกมใน `RunScene` ทันที

# screens/run/ — ฉากต่อสู้

`RunScene` = ตัวประสานงาน update() ตามลำดับ: input → wave tick → spawn → entities → combat → pickup → sync HUD
`HudScene` = Scene ซ้อนบน (ไม่โดน camera shake) วาด HUD จาก `GameService.getHudState()` แบบ dirty-check
- เปิด overlay เมื่อ `onEnemyKilled().levelUps > 0` (level-up) และ event `OPEN_BOSS_CHEST` (chest)
- เมื่อ overlay เปิดต้อง pause โลกเกมทันที
- จบรอบ: `GameService.endRun()` → result
- Logic โลก/ศัตรู/กระสุนอยู่ใน `gameplay/` ไม่ใช่ที่นี่

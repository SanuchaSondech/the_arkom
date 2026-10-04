# core/events/

- `GameEventBus.ts` — typed pub/sub บางๆ (on/off/emit)
- `gameEvents.ts` — นิยามชื่อ event + payload (เช่น `LEVEL_UP`, `BOSS_CHEST_OPEN`, `OVERLAY_RESULT`)

กฎ: ใช้เฉพาะ "เหตุการณ์ข้ามฉาก" ห้ามใช้แทนการเรียกฟังก์ชันตรงภายในฉากเดียวกัน
ทุก subscriber ต้อง `off` ตอน shutdown ของฉาก (กัน leak)

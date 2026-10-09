# Runtime In-Memory Caches (`src/back_end/runtime/`)

- หน้าที่: ถือสถานะแคชความเร็วสูงระดับเฟรมใน RAM สำหรับคำนวณ 120 FPS แบบ Zero Allocation
- รับเข้า: `src/types/`, `src/data_base/database_services`
- ใช้ที่: `src/back_end/service_impl/`, `src/back_end/helpers/`
- สมาชิก:
  - `PlayerCache.ts`: แคชสเตตัสผู้เล่น เลือด และความเร็ว ป้องกันการคำนวณซ้ำทุกเฟรม
  - `EnemyCache.ts`: แคชสเตตัสมอนสเตอร์ที่เกิดในรอบ
  - `SkillCooldowns.ts`: ตัวจับเวลาคูลดาวน์สกิลรายเฟรม
  - `LevelUpCounters.ts`: ตัวนับสิทธิ์การสุ่มใหม่ (Reroll) และการข้าม (Skip)
  - `PendingChoices.ts`: จำการ์ดหรือของรางวัลที่รอผู้เล่นเลือก ป้องกันการโกงสุ่มใหม่
  - `RunClock.ts`: ตัวจับเวลาในรอบการเล่น
  - `RunGold.ts`: ตัวนับยอดเงินทองที่เก็บได้เฉพาะในรอบนี้
  - `WaveLoop.ts`: แคชและสถานะตัวจับเวลาของ Wave ปัจจุบัน
  - `tagRuntime.ts`: ตัวจัดการสถานะทำงานของ Special Tags
  - `RunCache.ts`: แคชภาพรวมของรอบการเล่น
  - `index.ts`: จุด Re-export สำหรับโมดูล Runtime ทั้งหมด

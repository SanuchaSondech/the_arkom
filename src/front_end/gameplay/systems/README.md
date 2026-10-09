# Gameplay Systems Orchestration (`src/front_end/gameplay/systems/`)

- หน้าที่: ระบบประมวลผลหลักระดับเฟรมภายใน RunScene ทำหน้าที่ประสานงานระหว่าง Pools, Entities และ Back-End
- รับเข้า: `src/types/`, `src/front_end/gameplay/skills/`, `src/front_end/gameplay/pools/`, `src/back_end/services/`
- ใช้ที่: `src/front_end/screens/run/RunScene.ts`
- สมาชิก:
  - `SkillSystem.ts`: Dispatcher รับช่วงเวลาคูลดาวน์จาก Back-End และกระจายคำสั่งร่ายไปที่ Skill Handlers
  - `CombatSystem.ts`: ตรวจสอบการซ้อนทับ (Overlap) ส่งคำนวณดาเมจให้ CombatService แสดงตัวเลขดาเมจลอยและดรอป EXP
  - `SpawnSystem.ts`: จัดการตัวจับเวลาการเกิดของมอนสเตอร์ลูกน้องและบอสตามตาราง Wave
  - `index.ts`: จุด Re-export สำหรับ Systems ทั้งหมด

# Back-End Services Contracts (`src/back_end/services/`)

- หน้าที่: กำหนดสัญญากลาง (Interfaces) และ Single Entry Point ของฝั่ง Back-End ให้ Front-End เรียกใช้
- รับเข้า: `src/types/`, `src/data_base/database_services`
- ใช้ที่: `src/front_end/`
- สมาชิก:
  - `IGameService.ts`: จัดการ Boot, Menu, สเตตัสฉากเริ่มเล่น, TickPlayer, จบรอบ
  - `ICombatService.ts`: คำนวณดาเมจการโจมตีและการรับดาเมจ (PlayerHit, EnemyHit)
  - `ISkillService.ts`: จัดการคูลดาวน์สกิล, สุ่มการ์ดเลเวลอัป, Reroll, Skip, Branch
  - `IWaveService.ts`: ตรวจสอบและเดินรอบของ Wave ประจำเฟรม
  - `IItemService.ts`: จัดการการเปิดหีบและการรับไอเทม
  - `ICharacterService.ts`: จัดการเลือกตัวละครและเริ่มเซสชัน
  - `IProgressionService.ts`: จัดการระบบอัปเกรดถาวรนอกรอบ
  - `ISaveService.ts`: จัดการคำสั่งบันทึกข้อมูล
  - `IMapService.ts`: จัดการข้อมูลแผนที่
  - `index.ts`: จุด Re-export สำหรับเรียกใช้ Back-End Services ทั้งหมด

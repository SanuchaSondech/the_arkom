# Database Services Contracts (`src/data_base/database_services/`)

- หน้าที่: กำหนดสัญญากลาง (Interfaces) และ Single Entry Point ของ Data Layer ทั้งหมด
- รับเข้า: `src/types/`
- ใช้ที่: `src/data_base/database_service_impl/`, `src/back_end/`
- สมาชิก:
  - `IMasterDataManager.ts`: สัญญาสำหรับเข้าถึง Master Data แบบ Read-Only 9 โดเมน
  - `IGameSessionManager.ts`: สัญญาสำหรับจัดการสถานะการเล่นสดใน RAM (HP, XP, หนี้, เวฟ, สกิล)
  - `ISaveManager.ts`: สัญญาสำหรับระบบบันทึกถาวรและ Continue Snapshot
  - `index.ts`: จุด Re-export สำหรับเรียกใช้ Data Services ผ่านจุดเดียว

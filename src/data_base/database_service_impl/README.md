# Database Service Implementations (`src/data_base/database_service_impl/`)

- หน้าที่: ทำงานจริงตามสัญญา Data Layer โหลด JSON เข้าหน่วยความจำ และจัดการแคช DTO
- รับเข้า: `src/types/`, `src/data_base/database_services/`, `public/data/` (JSON)
- ใช้ที่: `src/data_base/database_services/index.ts`
- สมาชิก:
  - `MasterDataManagerImpl.ts`: โหลดและแคช Master Data เป็น O(1) Map และแปลงเป็น DTO
  - `GameSessionManagerImpl.ts`: จัดการตัวแปรสดใน RAM ตลอดการเล่น
  - `SaveManagerImpl.ts`: บันทึกข้อมูลลง LocalStorage
  - `helpers/`: ฟังก์ชันช่วยประกอบ DTO เฉพาะโดเมน

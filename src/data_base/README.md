# Database Layer (`src/data_base/`)

- หน้าที่: จัดการข้อมูลคงที่ใน RAM, สถานะการเล่นสดในหน่วยความจำ และระบบบันทึกลง LocalStorage
- รับเข้า: `src/types/`, `public/data/` (JSON)
- ใช้ที่: `src/back_end/`
- สมาชิก:
  - `database_services/`: สัญญา Interface และ Facade ของ Data Layer
  - `database_service_impl/`: ตัวประมวลผลจริง โหลด JSON เข้า Map O(1) และตัวจัดการ Session
  - `database_service.md`: เอกสารคู่มือสรุปคำสั่งและ DTO

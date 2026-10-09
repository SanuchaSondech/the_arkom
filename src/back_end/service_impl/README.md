# Back-End Service Implementations (`src/back_end/service_impl/`)

- หน้าที่: คลาสทำงานจริงตามสัญญาของ Back-End Services ประสานงานระหว่าง Data Layer, Formulas, และ Runtime
- รับเข้า: `src/types/`, `src/data_base/database_services`, `src/back_end/formulas/`, `src/back_end/helpers/`, `src/back_end/runtime/`
- ใช้ที่: `src/back_end/services/index.ts`
- สมาชิก:
  - `GameServiceImpl.ts`: จัดการ Boot, ฉากเริ่มต้น, การเดินเวลา และการจบเกม
  - `CombatServiceImpl.ts`: จัดการคำนวณการชนและการคิดดาเมจทั้งหมด
  - `SkillServiceImpl.ts`: จัดการคูลดาวน์สกิล การสุ่มการ์ดเลเวลอัป Reroll และ Skip
  - `WaveServiceImpl.ts`: จัดการสถานะและวงจรเวลาของ Wave
  - `ItemServiceImpl.ts`: จัดการการเปิดหีบและการรับไอเทม
  - `CharacterServiceImpl.ts`: จัดการเลือกตัวละครและการเริ่มเซสชัน
  - `ProgressionServiceImpl.ts`: จัดการระบบอัปเกรดถาวรนอกรอบ
  - `SaveServiceImpl.ts`: จัดการคำสั่งบันทึกข้อมูล
  - `MapServiceImpl.ts`: จัดการข้อมูลแผนที่

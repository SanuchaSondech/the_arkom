# Database DTO Helpers (`src/data_base/database_service_impl/helpers/`)

- หน้าที่: ประกอบข้อมูลดิบข้ามตารางให้กลายเป็น Detailed DTO ที่สมบูรณ์พร้อมใช้งาน
- รับเข้า: `src/types/`, `src/data_base/database_services/`
- ใช้ที่: `src/data_base/database_service_impl/MasterDataManagerImpl.ts`
- สมาชิก:
  - `animationHelper.ts`: สร้าง SpriteSheetConfig สำหรับตัวละครและศัตรู
  - `characterHelper.ts`: ประกอบ DetailedCharacterDTO
  - `enemyHelper.ts`: ประกอบ DetailedEnemyDTO
  - `itemHelper.ts`: ประกอบ DetailedItemDTO
  - `mapHelper.ts`: ประกอบ DetailedMapDTO
  - `saveHelper.ts`: ตรวจสอบและแปลงโครงสร้างข้อมูลเซฟ
  - `skillHelper.ts`: ประกอบ DetailedSkillDTO พร้อมคำอธิบายเฉพาะเลเวล
  - `waveHelper.ts`: ประกอบ DetailedWaveDTO

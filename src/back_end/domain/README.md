# Character Class Abilities (`src/back_end/domain/`)

- หน้าที่: กำหนดความสามารถเฉพาะตัวและพาสซีฟของแต่ละคลาสตัวละคร (เช่น ขุนพันธ์, หมอผี, ยอด)
- รับเข้า: `src/types/`, `src/back_end/formulas/`
- ใช้ที่: `src/back_end/helpers/statsHelper.ts`, `src/back_end/service_impl/CharacterServiceImpl.ts`
- สมาชิก:
  - `IAbility.ts`: สัญญาสำหรับคลาสที่มีความสามารถเฉพาะตัว
  - `BaseAbility.ts`: คลาสพื้นฐานสำหรับสืบทอดความสามารถ
  - `AbilityRegistry.ts`: ตัวลงทะเบียนและดึงความสามารถตาม classId
  - `implementations/`: โฟลเดอร์เก็บคลาสความสามารถเฉพาะตัวของตัวละครแต่ละตัว
  - `index.ts`: จุด Re-export สำหรับโมดูล Domain ทั้งหมด

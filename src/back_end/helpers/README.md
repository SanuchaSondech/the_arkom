# Back-End Logic Helpers (`src/back_end/helpers/`)

- หน้าที่: โมดูลช่วยเชื่อมประสานสูตรคำนวณ ดึงข้อมูลจาก Data Layer และเตรียมข้อมูลพร้อมใช้งาน
- รับเข้า: `src/types/`, `src/data_base/database_services`, `src/back_end/formulas/`
- ใช้ที่: `src/back_end/service_impl/`
- สมาชิก:
  - `combatHelper.ts`: รวมตรรกะการคำนวณการชนและการคิดผลลัพธ์ของดาเมจ
  - `skillHelper.ts`: ประกอบและคัดเลือกการ์ดสกิล 5 ใบสำหรับเลเวลอัป
  - `spawnHelper.ts`: วางแผนและคำนวณสเตตัสของศัตรูที่จะสปอนใน Wave
  - `statsHelper.ts`: คำนวณสเตตัสของผู้เล่นโดยรวมความสามารถของคลาสและไอเทม
  - `lootHelper.ts`: คำนวณและสุ่มไอเทมจากหีบสมบัติ
  - `index.ts`: จุด Re-export สำหรับ Helpers ทั้งหมด

# Pure Mathematical Formulas (`src/back_end/formulas/`)

- หน้าที่: ศูนย์รวมสูตรคำนวณคณิตศาสตร์บริสุทธิ์ของเกม (Pure Functions ปราศจาก Side Effects)
- รับเข้า: `src/types/`, `src/back_end/config/gameConfig.ts`
- ใช้ที่: `src/back_end/helpers/`, `src/back_end/service_impl/`, `src/back_end/runtime/`
- สมาชิก:
  - `damage.ts`: สูตรคำนวณความเสียหาย การลดทอนจากเกราะ และคริติคอล
  - `stats.ts`: สูตรคำนวณสเตตัสสุทธิของผู้เล่นรวมโบนัสไอเทมและบัฟ
  - `xp.ts`: สูตรคำนวณค่า EXP ที่ต้องใช้ในแต่ละเลเวลและบทลงโทษการข้ามการ์ด
  - `wave.ts`: สูตรสเกลความยาก เลือด และพลังโจมตีของศัตรูตามรอบ Wave
  - `drop.ts`: สูตรการคำนวณอัตราการดรอปของและระดับความหายาก (F ถึง S)
  - `effects.ts`: สูตรคำนวณความแรงและระยะเวลาของเอฟเฟกต์สถานะ (Dot, Slow, Lifesteal)
  - `skillDraw.ts`: สูตรการสุ่มการ์ดสกิลแบบถ่วงน้ำหนักตามหมวดหมู่
  - `rng.ts`: ตัวสร้างตัวเลขสุ่มแบบ Deterministic และ Default Random
  - `index.ts`: จุด Re-export สำหรับสูตรคณิตศาสตร์ทั้งหมด

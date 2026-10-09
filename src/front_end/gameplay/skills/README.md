# Skill Handlers (`src/front_end/gameplay/skills/`)

- หน้าที่: ควบคุมตรรกะพฤติกรรมเฉพาะตัว การสเกลคอมโบตามเลเวล อาวุธลอยตัวที่ไหล่ และ Tween ของสกิลแต่ละตัว
- รับเข้า: `src/types/` (ISkillHandler, SkillExecutionContext), `src/back_end/services/` (SkillService), `src/front_end/gameplay/pools/` (ProjectilePool)
- ใช้ที่: `src/front_end/gameplay/systems/SkillSystem.ts`
- สมาชิก:
  - `TalismanFistSkill.ts`: หมัดพันยันต์ (ID: 1) คุมหมัดซ้าย-ขวาที่ไหล่, ชกสลับข้าง (Lv.1-4) และดับเบิ้ลหมัดซ้าย 100% ขวา 50% (Lv.5)
  - `index.ts`: จุด Re-export สำหรับสกิลทั้งหมดในเกม

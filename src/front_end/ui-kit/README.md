# Canvas-Native UI Kit (`src/front_end/ui-kit/`)

- หน้าที่: ชิ้นส่วนและคอมโพเนนต์ส่วนติดต่อผู้ใช้สไตล์ Dark Fantasy ไสยศาสตร์ไทย ทำงานบน Canvas แท้ (ไม่ใช่ HTML/CSS)
- รับเข้า: `src/types/`, `src/front_end/core/parameters/uiParameters.ts`
- ใช้ที่: `src/front_end/screens/`
- สมาชิก:
  - `theme/`: ค่าโทนสี (tokens.ts) และสไตล์ตัวอักษรไทย (typography.ts)
  - `controls/`: TactileButton ปุ่มกดมีสัมผัสเด้งสปริงและเสียงตอบสนอง
  - `feedback/`: GhostBar (หลอดเลือดสองชั้นรูดตาม), ExpBar (หลอดค่าประสบการณ์รองรับหนี้ติดลบ)
  - `containers/`: กรอบหน้าต่าง ลวดลายขอบทอง และพื้นหลังโปร่งแสง
  - `primitives/`: รูปทรงเรขาคณิตพื้นฐานพร้อมเส้นขอบอาคม

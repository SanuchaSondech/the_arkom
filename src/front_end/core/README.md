# Front-End Core Systems (`src/front_end/core/`)

- หน้าที่: โครงสร้างพื้นฐานของเอนจินเกม การควบคุม Input, ทะเบียน Asset, ระบบเปลี่ยนฉาก และค่าคงที่
- รับเข้า: `src/types/`
- ใช้ที่: `src/front_end/screens/`, `src/front_end/gameplay/`, `src/front_end/ui-kit/`
- สมาชิก:
  - `assetPaths.ts`: Central Registry ของ Asset รูปภาพและเสียงทั้งหมด
  - `audio/`: ตัวจัดการระบบเสียงและเอฟเฟกต์
  - `events/`: Event Bus ภายในสำหรับส่งสัญญาณข้ามฉาก
  - `fx/`: ตัวจัดการเอฟเฟกต์ภาพหน้าจอ (Screen Shake, Flash)
  - `input/`: InputManager และการแปลงปุ่มเป็น InputState รวมศูนย์
  - `layout/`: ฟังก์ชันคำนวณตำแหน่งและ Silhouette Bounds จากเนื้อภาพจริง
  - `navigation/`: SceneNavigator สำหรับเปลี่ยนฉากแบบลื่นไหล
  - `parameters/`: รวมศูนย์ตัวเลข Magic Numbers ทั้งหมด (hero, skill, world, ui)

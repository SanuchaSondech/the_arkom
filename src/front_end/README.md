# Front-End Presentation Layer (`src/front_end/`)

- หน้าที่: เรนเดอร์การแสดงผลทั้งหมดผ่าน Phaser 3 Canvas, รับ Input, จัดการ Scene และแอนิเมชัน
- รับเข้า: `src/types/`, `src/back_end/services/`
- ใช้ที่: `src/main.ts` (Entry Point ของเว็บแอปพลิเคชัน)
- สมาชิก:
  - `app/`: การเริ่มต้นแอปพลิเคชัน การตั้งค่า Phaser Game Config และการลงทะเบียน Scene
  - `core/`: ระบบแกนหลัก (InputManager, SceneNavigator, Audio, AssetPaths, Parameters)
  - `gameplay/`: ตรรกะภายในด่านต่อสู้ (Entities, Pools, Systems, Skills, Animations)
  - `screens/`: หน้าจอแต่ละฉาก (Boot, Menu, CharSelect, MapSelect, Run, Pause, LevelUp, Chest ฯลฯ)
  - `ui-kit/`: ชิ้นส่วน UI สำเร็จรูป สไตล์ Dark Fantasy ไสยศาสตร์ไทย
  - `widgets/`: คอมโพเนนต์แสดงผลเสริม (Settings, Modals)

# Screens & Scenes Flow (`src/front_end/screens/`)

- หน้าที่: รวบรวมฉาก (Phaser.Scene) แต่ละหน้าของเกม และส่วนติดต่อผู้ใช้ของฉากนั้นๆ
- รับเข้า: `src/types/`, `src/front_end/core/`, `src/front_end/ui-kit/`, `src/back_end/services/`
- ใช้ที่: `src/front_end/app/sceneRegistry.ts`
- สมาชิก:
  - `boot/`: BootScene โหลดข้อมูล Master Data JSON เข้าหน่วยความจำ
  - `main-menu/`: MainMenuScene เมนูเริ่มต้นเกม
  - `char-select/`: CharSelectScene หน้าต่างเลือกตัวละคร
  - `map-select/`: MapSelectScene หน้าต่างเลือกแผนที่และระดับความยาก
  - `run/`: RunScene ฉากการเล่นหลัก และ HudScene (หน้าต่างแสดงผล HP/EXP/Wave)
  - `level-up/`: LevelUpModal หน้าต่างเลือกการ์ดสกิล และ CardDetailPopover
  - `chest/`: หน้าต่างเปิดหีบรับไอเทมเครื่องราง
  - `pause/`: หน้าต่างพักเกมและดูสเตตัสโดยละเอียด
  - `result/`: หน้าต่างสรุปผลแพ้-ชนะและการสะสมเงินทอง
  - `settings/`: หน้าต่างตั้งค่าเสียงและการแสดงผล
  - `achievements/`: หน้าต่างสารานุกรมผีและรางวัลความสำเร็จ

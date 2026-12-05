# The Arkom (ดิ อาคม)

เกม Web Action Roguelike แนว Dark Fantasy ไสยศาสตร์ไทย (สไตล์ Survivor-like) ที่วางโครงสร้างแบบแยกส่วน 3 ชั้น และพัฒนาเป็นทีมด้วย Git Workflow

## Tech Stack

- **Language & Build**: TypeScript (`^7.0.2`), Vite (`^8.1.5`)
- **Game Engine**: Phaser (`^4.2.1`)
- **Data & Storage**: JSON Master Data (`public/data/`), In-Memory Cache (`Map` O(1)), `LocalStorage`
- **Architecture**: 3-Tier Decoupled Architecture (`data_base` / `back_end` / `front_end`), Interface-Driven Services

## การทำงานเป็นทีมและ Git Workflow

โปรเจกต์นี้ใช้ฝึกการทำงานร่วมกันเป็นทีมและจัดการ Git Branching อย่างเป็นระบบ โดยแบ่งหน้าที่ชัดเจน:

- **SanuchaSondech (Team Leader / Database & Front-End Structure)**: วางโครงสร้างโปรเจกต์, ออกแบบ Data Layer (`src/data_base/`), วางโครง Front-End และระบบ Scene / UI Kit
- **AnutTonkla (Back-End Developer)**: รับผิดชอบตรรกะเกมและสูตรคำนวณทั้งหมดใน `src/back_end/` (ดาเมจ, สกิล, ดรอป, EXP และระบบ Wave)
- **Branching Strategy**: แยกพัฒนาตามสายงานและฟีเจอร์ เช่น `soda/data`, `feature/logic-Tonkla`, `start_fontend`, `feature/core-systems`, `prototype-gameplay` ก่อน Merge เข้า `main`

## จุดเด่นด้านโครงสร้างโค้ด

- **3-Tier Decoupled Architecture**: แยกชั้น `src/data_base/` (โหลด JSON เข้า `Map` O(1) และจัดการ Save), `src/back_end/` (สูตรคำนวณแบบ Engine-Agnostic และ Zero-GC Runtime Cache) และ `src/front_end/` (Phaser Canvas, Object Pools และ UI Kit) ออกจากกันผ่าน Interface ทำให้ทำงานขนานกันได้โดยไม่ชนกัน
- **Shared Types Center (`src/types/`)**: รวม Type และ Contract กลางไว้ที่เดียว (Leaf Layer ไม่มี Logic) ทุกทีมดึงจากส่วนกลางไปใช้ร่วมกัน ไม่ประกาศ Type ซ้ำซ้อนเอง
- **Input / Process / Output Interfaces**: ทุก Interface หลักใน `database_services/` และ `back_end/services/` เขียน JSDoc กำกับ Input, Process และ Output ไว้ชัดเจน อ่านสัญญาการใช้งานได้ทันทีโดยไม่ต้องไล่อ่านโค้ดภายใน
- **Folder-Level `README.md` Index**: แทบทุกโฟลเดอร์ย่อยมี `README.md` ระบุ 4 ส่วนมาตรฐาน (หน้าที่, รับเข้าจากโฟลเดอร์ไหน, ส่งไปใช้ที่ไหน, สมาชิกไฟล์) ทำหน้าที่เป็น Dependency Map ให้ทั้งคนในทีมและ AI ไล่หาจุดแก้บั๊กได้ทันที
- **Front-End Systems & Design Tokens**: วางโครงหน้าจอครบตั้งแต่ Boot, Menu, เลือกตัวละคร/แมพ, ฉากสู้ ไปจนถึง Level-up, Chest, Pause และ Result พร้อม Object Pool (`EnemyPool`, `ProjectilePool`, `DamageTextPool`, `ExpGemPool`) และค่าสีกลางใน `ui-kit/theme/tokens.ts`

## ความคืบหน้าและสถานะโปรเจกต์

วางโครงสร้างระบบหลักและ Prototype Gameplay เสร็จถึง Phase 8 (ระบบ Wave, Boss Wave, Level-up Cards, เปิดหีบ, Pause/Settings และหน้าสรุปผล) พร้อมแผนงานครบทั้ง 10 Phase ใน `doc/screens/plan/`

ปัจจุบันชะลอการพัฒนาส่วน Front-End ชั่วคราวเนื่องจากยังขาดนักวาดภาพประกอบสำหรับทำ Sprite และ Asset จริงของตัวละครและศัตรู (ขณะนี้ใช้ Mockup SVG ใน `public/assets/mockups/` สำหรับทดสอบระบบ)
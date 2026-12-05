# The Arkom

เกม Web Action Roguelike แนวไสยศาสตร์ไทย (สไตล์ Survivor-like)

## Tech Stack

- TypeScript (`^7.0.2`), Vite (`^8.1.5`)
- Phaser (`^4.2.1`)
- JSON Master Data (`public/data/`), `Map` O(1) in-memory cache, `LocalStorage`

## ทีมงานและ Git Workflow

โปรเจกต์นี้ทำไว้ฝึกสกิล Git และการทำงานเป็นทีม แบ่งหน้าที่กัน 2 คน:

- SanuchaSondech (Lead): วางโครงสร้างโปรเจกต์ ทำ Data Layer (`src/data_base/`) และขึ้นโครง Front-End (`src/front_end/`)
- ต้นกล้า (AnutTonkla): ทำ Back-End และสูตรคำนวณทั้งหมดใน `src/back_end/` (ดาเมจ, สกิล, ดรอป, EXP, เวฟ)

การทำงานแยก branch ตามส่วนงาน เช่น `soda/data`, `feature/logic-Tonkla`, `start_fontend` และ `prototype-gameplay` ก่อน merge กลับ `main`

## โครงสร้าง 4 โฟลเดอร์หลักใน `src/`

- `src/types/`: รวม Type และ Contract กลางของโปรเจกต์ ไม่มี logic ข้างใน ทุกส่วนดึงจากที่นี่ไปใช้ร่วมกัน ไม่ประกาศ Type เอง
- `src/data_base/`: โหลดข้อมูล JSON จาก `public/data/` เข้า `Map` ใน RAM, เก็บสถานะการเล่นระหว่างรอบ และเซฟข้อมูลลง `LocalStorage`
- `src/back_end/`: ตรรกะเกมและสูตรคำนวณทั้งหมด (ดาเมจ, สกิล, ดรอป, EXP, เวฟ)
- `src/front_end/`: หน้าจอและระบบเรนเดอร์บน Phaser ตั้งแต่ Boot, Menu, เลือกตัวละคร/แมพ, ฉากสู้ ไปจนถึง Level-up, เปิดหีบ, Pause และหน้าสรุปผล

## จุดเด่น

- แยกฝั่ง `back_end/` เป็น pure function ไม่ผูกกับ Phaser พร้อมโหลด Master Data ผ่าน `Map` (O(1)) ทำให้แกะสูตรคำนวณหรือย้าย Engine ได้โดยไม่ต้องรื้อโค้ดฝั่งแสดงผล
- Interface หลักใน `database_services/` และ `back_end/services/` เขียน JSDoc กำกับ `Input / Process / Output` ไว้บน method ให้อ่านสัญญาการใช้งานได้ทันทีโดยไม่ต้องเปิดดูโค้ดข้างใน
- แทบทุกโฟลเดอร์ย่อยมี `README.md` ของตัวเอง ระบุหน้าที่, รับฟังก์ชันมาจากไหน และส่งไปใช้ที่ไหน เป็น index ให้ทั้งคนในทีมและ AI ไล่ตามจุดแก้บั๊กได้เร็ว
- ฝั่ง `front_end/` ใช้ Object Pool (`EnemyPool`, `ProjectilePool`, `DamageTextPool`, `ExpGemPool`) ลดการสร้าง-ทำลายออบเจกต์ระหว่างสู้ และคุมค่าสีกับ depth ทั้งเกมจากไฟล์เดียวที่ `src/front_end/ui-kit/theme/tokens.ts`

## ความคืบหน้าและสถานะ

ระบบเกมและ Prototype เดินหน้าถึง Phase 8 แล้ว (เวฟ, บอส, การ์ดอัปสกิล, หีบสมบัติ, Pause/Settings, หน้าสรุปผล) ตอนนี้พักส่วน Front-End ไว้ก่อนเพราะยังไม่มีคนวาดภาพประกอบและ Sprite จริง ตัวละครกับผีที่เห็นใน `public/assets/mockups/` ยังเป็น SVG ชั่วคราว
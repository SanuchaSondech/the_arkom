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

- `src/types/`: ศูนย์รวม Type และ Contract กลางของโปรเจกต์ ไม่มี logic ข้างใน ทุกส่วนต้องดึง Type จากที่นี่ไปใช้ ห้ามประกาศ Type ซ้ำเอง
- `src/data_base/`: Data Layer สำหรับโหลด Master Data จาก JSON เข้า `Map` (O(1)) เก็บสถานะ Session ใน RAM และจัดการ Save ลง `LocalStorage`
- `src/back_end/`: Logic และสูตรคำนวณทั้งหมดของเกม (ดาเมจ, สกิล, ดรอป, EXP, เวฟ) เขียนแบบ pure function ไม่ผูกกับ Phaser
- `src/front_end/`: ส่วนแสดงผลบน Phaser Canvas, รับ input, ระบบ Object Pool (`EnemyPool`, `ProjectilePool`, `DamageTextPool`, `ExpGemPool`), ค่าสีกลางใน `ui-kit/theme/tokens.ts` และหน้าจอทั้งหมดตั้งแต่ Boot จนถึง Result

## กติกาโครงสร้างที่ช่วยให้ทำงานร่วมกันได้เร็ว

- Interface หลักใน `database_services/` และ `back_end/services/` เขียน JSDoc กำกับ Input, Process และ Output ไว้บน method เพื่อให้อ่านรู้เรื่องเลยโดยไม่ต้องเปิดดูโค้ดภายใน
- แทบทุกโฟลเดอร์ย่อยมีไฟล์ `README.md` ของตัวเอง บอกว่าโฟลเดอร์นี้ทำอะไร รับฟังก์ชันมาจากไหน และส่งไปใช้ที่ไหน ใช้เป็น index ให้ทั้งคนและ AI ไล่หาจุดแก้บั๊กได้เร็ว

## ความคืบหน้าและสถานะ

ระบบเกมและ Prototype เดินหน้าถึง Phase 8 แล้ว (เวฟ, บอส, การ์ดอัปสกิล, หีบสมบัติ, Pause/Settings, หน้าสรุปผล) ตอนนี้พักส่วน Front-End ไว้ก่อนเพราะยังไม่มีคนวาดภาพประกอบและ Sprite จริง ตัวละครกับผีที่เห็นใน `public/assets/mockups/` ยังเป็น SVG ชั่วคราว
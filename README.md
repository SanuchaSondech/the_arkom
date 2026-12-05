# The Arkom (ดิ อาคม)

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

## โครงสร้างโค้ด

โค้ดแยกเป็น 3 ชั้นคือ `src/data_base/`, `src/back_end/` และ `src/front_end/` คุยกันผ่าน Interface โดยฝั่ง `back_end/` แยกสูตรคำนวณออกมาเป็น pure function ไม่ผูกกับ Phaser

ทั้งโปรเจกต์ใช้กฎโครงสร้างร่วมกัน 3 อย่างเพื่อให้แก้งานข้ามส่วนได้ง่าย:

1. **Shared Types (`src/types/`)**: รวม Type กลางไว้ที่เดียว ไม่มี logic ข้างใน ทุกชั้นต้อง import จากที่นี่ ห้ามประกาศ Type ซ้ำเอง
2. **Interface แบบ `Input / Process / Output`**: Interface หลักใน `database_services/` และ `back_end/services/` มี JSDoc อธิบาย Input, Process และ Output กำกับไว้บน method เพื่อให้อ่านรู้เรื่องเลยโดยไม่ต้องเปิดดูโค้ดภายใน
3. **README.md ย่อยในทุกโฟลเดอร์**: แทบทุกโฟลเดอร์จะมี `README.md` บอกหน้าที่ของโฟลเดอร์นั้น, รับฟังก์ชันมาจากไหน และส่งไปใช้ที่ไหน เป็น index ให้ทั้งคนและ AI ไล่หาจุดแก้บั๊กได้เร็ว

ฝั่ง Front-End มีหน้าจอตั้งแต่ Boot, Menu, เลือกตัวละคร/แมพ, ฉากสู้ ไปจนถึง Level-up, เปิดหีบ, Pause และสรุปผล ใช้ Object Pool (`EnemyPool`, `ProjectilePool`, `DamageTextPool`, `ExpGemPool`) และคุมค่าสีกลางจาก `src/front_end/ui-kit/theme/tokens.ts`

## ความคืบหน้าและสถานะ

ระบบเกมและ Prototype เดินหน้าถึง Phase 8 แล้ว (เวฟ, บอส, การ์ดอัปสกิล, หีบสมบัติ, Pause/Settings, หน้าสรุปผล) ตอนนี้พักส่วน Front-End ไว้ก่อนเพราะยังไม่มีคนวาดภาพประกอบและ Sprite จริง ตัวละครกับผีที่เห็นใน `public/assets/mockups/` ยังเป็น SVG ชั่วคราว
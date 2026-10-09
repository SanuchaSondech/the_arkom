# Core Project Rules for Arkom

## 1. No Emojis Rule (กฎเหล็กห้ามใช้อิโมจิ)
- ห้ามใส่อิโมจิ (No Emojis) ในเนื้อหาโค้ด, UI Text, คำอธิบายสกิล, ข้อความในเกม, Data JSON, หรือการตอบกลับบทสนทนาเด็ดขาด
- ใช้สัญลักษณ์ข้อความหรือตัวอักษรธรรมดาแทนเสมอ

## 2. Clean Architecture & Engine Agnostic
- ห้ามเขียน interface หรือ type ใน src/front_end/ (ต้องรวมศูนย์ไว้ที่ src/types/ หรือ database_services)
- Back-end ต้องไม่ขึ้นกับเอนจิน Phaser (Engine-Agnostic)

## 3. Zero-GC & 120 FPS
- ไม่สร้างอ็อบเจกต์ใหม่ในลูป update()
- ใช้ Object Pooling สำหรับกระสุน, ศัตรู, และตัวเลขดาเมจ

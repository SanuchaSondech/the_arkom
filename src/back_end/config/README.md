# Back-End Game Configuration (`src/back_end/config/`)

- หน้าที่: ศูนย์รวมค่าคงที่ กฎเกณฑ์พื้นฐาน ตัวคูณ และสมดุลของระบบเกมฝั่งตรรกะ
- รับเข้า: ไม่มี (เป็นค่าคงที่พื้นฐาน)
- ใช้ที่: `src/back_end/formulas/`, `src/back_end/helpers/`, `src/back_end/service_impl/`
- สมาชิก:
  - `gameConfig.ts`: ค่าคงที่การเล่น เช่น ตัวคูณเกราะ (DEF_K), ขีดจำกัดสปีด, จำนวนตัวเลือกการ์ด (CARD_CHOICES=5), สิทธิ์สุ่มใหม่ (FREE_REROLLS_PER_RUN=2), เลเวลแตกสาย (BRANCH_LEVEL=5)

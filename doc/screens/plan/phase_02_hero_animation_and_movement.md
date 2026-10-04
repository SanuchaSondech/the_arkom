# Phase 2: Hero Animation, Movement & Hurt Feedback

## 🎯 เป้าหมายของเฟสนี้
แสดงผลสไปรต์ตัวละครหลัก "กล้าหาญ (Klahan)" จากไฟล์ `klahan_spritesheet.webp` (2x2 Grid, 1080x1080 px) พร้อมระบบอนิเมชันท่ายืน/เดิน, การหันซ้าย-ขวา, การควบคุมการเดิน และเอฟเฟกต์กระพริบสีแดงเมื่อได้รับดาเมจ (Hurt Tint Flash) ใน `RunScene`

---

## 📦 งานที่ต้องทำ (Tasks)
1. **การโหลดและสร้าง Spritesheet (`src/front_end/screens/boot/`):**
   - โหลด `public/assets/characters/Klahan/klahan_spritesheet.webp` ด้วย `frameWidth: 1080, frameHeight: 1080`
   - สร้าง Phaser Animation กลาง:
     - `klahan_idle`: Frame 0 ↔ Frame 1 (Row 0), framerate 4 fps (ลูปนุ่มนวล)
     - `klahan_walk`: Frame 2 ↔ Frame 3 (Row 1), framerate 6-8 fps

2. **Entity ผู้เล่นและการควบคุม (`src/front_end/gameplay/entities/`):**
   - สร้างคลาส `PlayerEntity` (extends `Phaser.Physics.Arcade.Sprite`)
   - ปรับ Scale สไปรต์ให้เหมาะสมกับขนาดจอ 1920x1080 (เช่น ปรับสเกลเหลือความสูงตามมาตรฐานฉาก)
   - ปรับแต่ง Hitbox / Body ให้ตรงกับตำแหน่งเท้า/ลำตัว ไม่ใช้กล่องสี่เหลี่ยมเต็ม 1080px
   - รับ Input การเคลื่อนที่ผ่าน WASD หรือแป้นลูกศร:
     - เมื่อหยุดนิ่ง ➜ เล่นท่า `klahan_idle`
     - เมื่อกดเดิน ➜ เล่นท่า `klahan_walk`
     - เคลื่อนที่ไปทางซ้าย ➜ `flipX = true`, เคลื่อนที่ไปทางขวา ➜ `flipX = false`

3. **ระบบกล้องและเอฟเฟกต์บาดเจ็บ (Camera & Hurt Flash):**
   - ตั้งค่า `Camera.startFollow(player)` ให้กล้องเลื่อนตามตัวละครอย่างนุ่มนวล
   - สร้างฟังก์ชัน `takeDamageFlash()` ใน PlayerEntity:
     - ย้อมสีแดง `setTint(0xff2222)` ค้างไว้ 100ms
     - คืนค่าสีเดิม `clearTint()`
     - ใส่ปุ่มคีย์ลัดสำหรับทดสอบในฉาก (เช่น กดปุ่ม `H` หรือ `SPACE` เพื่อจำลองการโดนโจมตี)

---

## 🧪 สิ่งที่ User จะได้ทดสอบและรีวิว (Acceptance Criteria)
- [ ] สไปรต์ของกล้าหาญแสดงผลคมชัด ไม่มีรอยแตกหรือเบลอ
- [ ] เมื่อผู้เล่นไม่กดปุ่ม ตัวละครเล่นท่ายืนหายใจ (Idle 0 ↔ 1)
- [ ] เมื่อกด WASD / ลูกศร ตัวละครเดินก้าวขา (Walk 2 ↔ 3) พร้อมหันหน้าตามทิศทางซ้าย-ขวาอย่างถูกต้อง
- [ ] กล้องเคลื่อนที่ตามตัวละครอย่างนุ่มนวล
- [ ] เมื่อกดปุ่มทดสอบโดนดาเมจ (`H`) ตัวละครกระพริบเป็นสีแดงชั่วครู่แล้วกลับเป็นสีปกติ
- [ ] รันลื่นไหล ไม่กระตุก ตรวจสอบ `npm run build` ผ่าน 100%

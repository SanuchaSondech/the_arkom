# Phase 2: Hero Animation, Movement & Hurt Feedback

## 🎯 เป้าหมายของเฟสนี้
แสดงผลสไปรต์ตัวละครหลัก "กล้าหาญ (Klahan)" จากไฟล์มาตรฐาน `index.webp` (2x2 Grid, 1080x1080 px ต่อเฟรม) ผ่านระบบ **Central Asset Registry** (`assetPaths.ts`) พร้อมสร้างโครงสร้าง **SVG Mockups** สำหรับทรัพยากรที่ยังไม่มีภาพจริง ตามข้อกำหนดใน [DESIGN_RULES.md](file:///c:/MyGame/Arkom1/public/assets/DESIGN_RULES.md) และ [request.md](file:///c:/MyGame/Arkom1/public/request.md) รวมถึงระบบอนิเมชันท่ายืน/เดิน, การหันซ้าย-ขวา, การควบคุมการเดิน และเอฟเฟกต์กระพริบสีแดงเมื่อได้รับดาเมจ (Hurt Tint Flash) ใน `RunScene`

---

## 📦 งานที่ต้องทำ (Tasks)

1. **Central Asset Registry & SVG Mockups Setup (`src/front_end/core/assetPaths.ts`):**
   - สร้างไฟล์ศูนย์กลาง `assetPaths.ts` สำหรับเก็บ path ทรัพยากรทั้งหมด ห้ามฮาร์ดโค้ด path ใน Scene หรือ Entity
   - ชี้ `ASSET_PATHS.CHARACTERS.KLAHAN` ไปที่ `assets/characters/Klahan/index.webp`
   - สร้าง SVG Mockups ใน `public/assets/mockups/` ตามสเปก Master 1080p และจำนวนเฟรมตาม [request.md](file:///c:/MyGame/Arkom1/public/request.md):
     - Minions (4 frames): `phrai`, `krahang`, `pob`, `bamboo_bull` (เดิน 2, โจมตี 1, ตาย 1)
     - Mini-Boss (7 frames): `krasue`
     - Boss (12 frames): `pret`
     - Skills & VFX (1-3 frames): `skill_talisman_fist`, `bullet_fist_vfx`
     - Props & Chest (1-2 frames): `chest`, `prop_grave`, `prop_pillar`
   - กำหนดให้ Mockup ชี้จาก Registry ชั่วคราว เมื่อมีภาพจริงจะเปลี่ยน path ในไฟล์นี้เพียงจุดเดียว

2. **การโหลดและสร้าง Spritesheet (`src/front_end/screens/boot/`):**
   - โหลด `ASSET_PATHS.CHARACTERS.KLAHAN` ด้วย `frameWidth: 1080, frameHeight: 1080`
   - สร้าง Phaser Animation กลาง:
     - `klahan_idle`: Frame 0 ↔ Frame 1 (Row 0), framerate 4 fps (ลูปนุ่มนวล)
     - `klahan_walk`: Frame 2 ↔ Frame 3 (Row 1), framerate 6-8 fps

3. **Entity ผู้เล่นและการควบคุม (`src/front_end/gameplay/entities/`):**
   - สร้างคลาส `PlayerEntity` (extends `Phaser.Physics.Arcade.Sprite`)
   - ปรับ Scale สไปรต์ให้เหมาะสมกับขนาดจอ 1920x1080
   - ปรับแต่ง Hitbox / Body ให้ตรงกับตำแหน่งเท้า/ลำตัว (ไม่ใช้กล่องสี่เหลี่ยมเต็ม 1080px)
   - รับ Input การเคลื่อนที่ผ่าน WASD หรือแป้นลูกศร:
     - เมื่อหยุดนิ่ง ➜ เล่นท่า `klahan_idle`
     - เมื่อกดเดิน ➜ เล่นท่า `klahan_walk`
     - เคลื่อนที่ไปทางซ้าย ➜ `flipX = true`, เคลื่อนที่ไปทางขวา ➜ `flipX = false`
   - ตัวละครไม่มีแอนิเมชันชก/ฟันบนตัว (สกิลโจมตีจะแยกเป็น Entity อิสระ)

4. **ระบบกล้องและเอฟเฟกต์บาดเจ็บ (Camera & Hurt Flash ตาม DESIGN_RULES):**
   - ตั้งค่า `Camera.startFollow(player)` ให้กล้องเลื่อนตามตัวละครอย่างนุ่มนวล
   - สร้างฟังก์ชัน `takeDamageFlash(isCritical: boolean)` ใน PlayerEntity ตามมาตรฐาน Universal Red Tint Flash:
     - ดาเมจปกติ: `setTint(0xff0000)` ค้างไว้ 80–100 ms แล้วเคลียร์กลับคืน (`clearTint()`)
     - ดาเมจคริติคอล: แฟลชขาว `setTintFill(0xffffff)` 40 ms ก่อนแล้วตามด้วยสีแดง `setTint(0xff0000)` 80 ms
   - ใส่ปุ่มคีย์ลัดสำหรับทดสอบในฉาก:
     - กดปุ่ม `H`: ทดสอบโดนดาเมจปกติ (Normal Hit Flash)
     - กดปุ่ม `C`: ทดสอบโดนดาเมจคริติคอล (Critical Hit Flash)

---

## 🧪 สิ่งที่ User จะได้ทดสอบและรีวิว (Acceptance Criteria)
- [ ] สไปรต์ของกล้าหาญโหลดผ่าน Central Asset Registry และแสดงผลคมชัด ไม่มีรอยแตกหรือเบลอ
- [ ] เมื่อผู้เล่นไม่กดปุ่ม ตัวละครเล่นท่ายืนหายใจ (Idle 0 ↔ 1)
- [ ] เมื่อกด WASD / ลูกศร ตัวละครเดินก้าวขา (Walk 2 ↔ 3) พร้อมหันหน้าตามทิศทางซ้าย-ขวาอย่างถูกต้อง
- [ ] กล้องเคลื่อนที่ตามตัวละครอย่างนุ่มนวล
- [ ] เมื่อกดปุ่มทดสอบโดนดาเมจ (`H`) ตัวละครกระพริบเป็นสีแดง 80-100ms
- [ ] เมื่อกดปุ่มทดสอบโดนคริติคอล (`C`) ตัวละครแฟลชขาว 40ms แล้วตามด้วยแดง 80ms
- [ ] มีไฟล์โครงสร้าง SVG Mockups และ Central Asset Registry ครบตาม [request.md](file:///c:/MyGame/Arkom1/public/request.md)
- [ ] รันลื่นไหล ไม่กระตุก ตรวจสอบ `npm run build` ผ่าน 100%

# Phase 4: Enemy Spawning, Combat Loop & Damage Feedback

## 🎯 เป้าหมายของเฟสนี้
เชื่อมต่อระบบเวฟและการเกิดของศัตรูกับ `WaveService`, สปอนฝูงผีเดินล้อมผู้เล่น, ตรวจจับการชนเมื่ออาวุธ/สกิลโดนศัตรู, ส่งคำนวณผ่าน `CombatService`, แสดงตัวเลขดาเมจลอย (Floating Damage Text Pool) และเมื่อศัตรูตายให้ดรอปวิญญาณ EXP

---

## 📦 งานที่ต้องทำ (Tasks)
1. **ระบบการเกิดของศัตรู (`src/front_end/gameplay/systems/SpawnSystem.ts`):**
   - เรียก `WaveService.tick(deltaSec, aliveMinions)` เพื่อรับแผนการสปอน
   - ใช้ทรัพยากร **SVG Mockups ของลูกน้อง 4 เฟรม** (`phrai`, `krahang`, `pob`, `bamboo_bull`) ผ่าน `assetPaths.ts`
   - สร้าง `EnemyPool` (ใช้ซ้ำ ไม่สร้างใหม่กลางเกม เพื่อรักษา 120 FPS)
   - ศัตรูเคลื่อนที่ตามทิศทางหาผู้เล่น (`Phaser.Physics.Arcade.moveToObject`)
   - **การคำนวณ Hitbox จากตัวศัตรูจริง (Accurate Minion Hitbox):**
     - ⚠️ **ห้าม** ใช้ขนาดกล่องเต็ม 1080x1080
     - ตั้งค่า `body.setSize()` และ `body.setOffset()` ให้ตรงกับเนื้อตัวหุ่นพยนต์มอนสเตอร์และตำแหน่งเท้าจริง

2. **ระบบการชนและการคำนวณดาเมจ (`CombatSystem.ts`):**
   - ตรวจสอบ Overlap ระหว่าง Hitbox กระสุน/หมัด กับ Hitbox ลำตัวจริงของศัตรู (ไม่มีการชนในอากาศ)
   - ส่งคำขอคำนวณไปยัง `CombatService.applyPlayerDamage(...)` ของ Back-End
   - เมื่อศัตรูโดนตี ให้กระพริบสีแดงตาม Universal Red Tint Flash (`setTint(0xff0000)` 80–100ms) พร้อมดีดตัวเล็กน้อย (Knockback Tween)

3. **พูลตัวเลขดาเมจลอย (`DamageTextPool.ts`):**
   - แสดงตัวเลขดาเมจลอยขึ้นและจางหาย (`+12`, `CRIT! 25`)
   - ตัวเลขมี Text Stroke ดำหนาเพื่อให้อ่านออกชัดเจน
   - ดาเมจคริติคอลแสดงขนาดใหญ่กว่าและมีสีเหลืองทองเรืองแสง

4. **การตายและดรอปไอเทม:**
   - เมื่อศัตรู HP หมด เรียก `GameService.onEnemyKilled(enemyId)`
   - ดรอปดวงวิญญาณ EXP (GemPool) บนพื้น และให้ผู้เล่นเดินไปดูดเก็บได้

---

## 🧪 สิ่งที่ User ได้ทดสอบและรีวิว (Acceptance Criteria - COMPLETED ✅)
- [x] มีศัตรูเกิดรอบตัวผู้เล่นและเดินเข้าหาตามเวลาของ Wave
- [x] สกิลผู้เล่น (เช่น หมัดต่อยหรือยันต์หมุน) สามารถปะทะศัตรูได้จริง
- [x] มีตัวเลขดาเมจลอยขึ้นตรงจุดที่โดนตีอย่างสวยงามและชัดเจน
- [x] ศัตรูกระพริบและกระเด็นถอยหลังเมื่อโดนโจมตี
- [x] ศัตรูตายแล้วดรอป EXP วิญญาณ และตัวศัตรูถูกคืนเข้า Pool อย่างถูกต้อง
- [x] ทดสอบกับศัตรูจำนวนมากบนจอก็ยังคงลื่นไหล ไม่มีอาการกระตุก (120 FPS)
- [x] ตรวจสอบ `npm run build` ผ่าน 100%

---

## 🚀 ถัดไป: [Phase 5: HUD & Health Ghost Bar](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_05_hud_and_health_ghost_bar.md)

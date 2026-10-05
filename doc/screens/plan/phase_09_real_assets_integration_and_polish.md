# Phase 9: Real Assets Integration & Final Visual Polish

## 🎯 เป้าหมายของเฟสนี้
เมื่อภาพวาดจริงความละเอียดสูง 1080p (2D Hand-Drawn Master ตาม [DESIGN_RULES.md](file:///c:/MyGame/Arkom1/public/assets/DESIGN_RULES.md)) ถูกวาดเสร็จสมบูรณ์ จะนำไฟล์จริงทั้งหมด (`index.webp`) มาบรรจุลงในโปรเจกต์ และสลับการทำงานจากชุด Mockup มาใช้ภาพจริงผ่าน **Central Asset Registry** (`assetPaths.ts`) พร้อมทั้งปรับเทียบ Hitbox ให้เข้ากับลายเส้นจริง และตรวจทาน Game Feel ทุกจุดก่อนส่งมอบ

---

## 📦 งานที่ต้องทำ (Tasks)

1. **การสลับเส้นทางไฟล์ใน Central Asset Registry (`src/front_end/core/assetPaths.ts`):**
   - สลับ Path ของมอนสเตอร์ลูกน้อง (`phrai`, `krahang`, `pob`, `bamboo_bull`) จากโฟลเดอร์ mock ไปยัง `assets/enemies/[MobName]/index.webp`
   - สลับ Path ของมินิบอสและบอสใหญ่ (`krasue`, `pret`) ไปยัง `assets/enemies/[BossName]/index.webp`
   - สลับ Path ของสกิล, กระสุน, พร็อพ และหีบสมบัติ ไปยังโฟลเดอร์ภาพจริง
   - **ยืนยันว่าโค้ดเกมเพลย์ทั้งหมดไม่ต้องแก้ไขใดๆ** เพราะอ้างอิงผ่านคีย์กลางใน Registry

2. **การปรับเทียบ Hitbox ตามขนาดรูปวาดจริง (Accurate Hitbox Calibration):**
   - ตรวจสอบกรอบลำตัวจริง (Visual Silhouette) ของภาพวาดแต่ละตัว
   - ปรับจูนค่า `body.setSize()` และ `body.setOffset()` ของทุก Entity ให้แนบชิดกับตัวละครจริง:
     - ส่วนของเท้าสำหรับ Collision กับฉาก/สิ่งกีดขวาง
     - ส่วนของลำตัวสำหรับ Hurtbox รับดาเมจ
   - ป้องกันอาการ "โดนตีในอากาศ" หรือ "กระสุนทะลุช่องว่าง"

3. **การตรวจสอบ Game Feel และความเข้มขลัง (Visual & Audio Juice Polish):**
   - ตรวจสอบ Red Tint Flash (`0xff0000`) และ Critical Flash (`0xffffff`) บนภาพจริงว่าคอนทราสต์คมชัด
   - ตรวจสอบเอฟเฟกต์วิญญาณสลายเมื่อมอนสเตอร์ตาย (Fade & Float Up Tween)
   - ตรวจสอบความลื่นไหลของภาพและการแสดงผลที่ 120 FPS บนความละเอียดจอ 1920x1080

4. **การทำความสะอาดโปรเจกต์ (Clean-up):**
   - ตรวจสอบว่าไม่มีโค้ดใดหลงเหลือการฮาร์ดโค้ด Path
   - จัดเก็บหรือลบไฟล์ Mockup ชั่วคราวออกจาก Build Bundle เพื่อลดขนาดไฟล์เกม

---

## 🧪 สิ่งที่ User จะได้ทดสอบและรีวิว (Acceptance Criteria)
- [ ] สลับไปใช้ภาพจริงได้ครบถ้วน 100% โดยไม่ต้องแก้โค้ดเกมเพลย์
- [ ] ตัวละคร มอนสเตอร์ และบอสทุกตัวแสดงผลเป็นภาพวาดจริง 1080p สไตล์ Dark Fantasy ไสยศาสตร์ไทย
- [ ] Hitbox การชนแนบสนิทกับตัวละครจริง ไม่นับพื้นที่โปร่งใสของขอบ 1080x1080
- [ ] แอนิเมชันทุกท่า (Idle, Walk, Attack, Death) เล่นได้อย่างต่อเนื่องและถูกต้องตามจำนวนเฟรม
- [ ] เฟรมเรตคงที่ 60-120 FPS ไม่มี Memory Leak
- [ ] ตรวจสอบ `npm run build` ผ่าน 100% ไม่มีข้อผิดพลาด

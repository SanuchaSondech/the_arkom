# Phase 1: Core Scene Flow & Navigation Infrastructure

## 🎯 เป้าหมายของเฟสนี้
สร้างโครงสร้างหลักของ Scene ทั้งหมด และระบบ Navigation กลาง (`SceneNavigator`) ให้สามารถเปิดเกมขึ้นมาแล้วกดเปลี่ยนหน้าจาก **Boot ➜ Main Menu ➜ Char Select ➜ Map Select ➜ RunScene** ได้อย่างราบรื่นและมี Type-Safe

---

## 📦 งานที่ต้องทำ (Tasks)
1. **App Configuration & Scene Keys (`src/front_end/app/`):**
   - สร้าง `sceneKeys.ts` กำหนด Enum: `BOOT`, `MAIN_MENU`, `CHAR_SELECT`, `MAP_SELECT`, `RUN`, `HUD`, `LEVEL_UP`, `CHEST`, `PAUSE`, `SETTINGS`, `RESULT`
   - สร้าง `sceneRegistry.ts` รวบรวม Scene Class ทั้งหมดเข้า GameConfig
   - กำหนดขนาดจอมาตรฐาน `1920x1080` (แนวนอน 16:9) ใน `gameConfig.ts`

2. **Core Navigation & Backend Gateway (`src/front_end/core/`):**
   - สร้าง `backend.ts` ทำหน้าที่เป็น Facade Gateway จุดเดียวที่นำเข้า Service จาก `src/back_end/services`
   - สร้าง `SceneNavigator.ts` และ `navigationTypes.ts` สำหรับเปลี่ยนหน้าแบบส่งพารามิเตอร์แบบ Typed

3. **โครงสร้าง Scene เริ่มต้น 5 ฉากแรก (`src/front_end/screens/`):**
   - `BootScene`: รัน `GameService.boot(this)` แล้วพุ่งไป `MainMenuScene`
   - `MainMenuScene`: มีปุ่ม "เริ่มเกม (Start Game)" ➜ ไปหน้า `CharSelectScene`
   - `CharSelectScene`: มีปุ่มจำลองเลือกตัวละคร ➜ ส่ง `characterId` ไปหน้า `MapSelectScene`
   - `MapSelectScene`: มีปุ่มจำลองเลือกแผนที่ ➜ ส่ง `mapId` ไปหน้า `RunScene`
   - `RunScene`: ฉากสนามรบตั้งต้น มีข้อความระบุว่าเชื่อมต่อมาจากแมพและตัวละครใด พร้อมปุ่มกดย้อนกลับหน้าเมนู

---

## 🧪 สิ่งที่ User จะได้ทดสอบและรีวิว (Acceptance Criteria)
- [ ] รัน `npm run dev` แล้วเปิดเบราว์เซอร์ หน้าจอแสดงผลเต็มขนาด 1920x1080 ตรงกลางจอ
- [ ] หน้า Boot โหลดและพาเข้า Main Menu โดยอัตโนมัติ
- [ ] กดปุ่ม "เริ่มเกม" ที่ Main Menu แล้วสลับฉากไป Char Select ได้
- [ ] กดเลือกตัวละครแล้วสลับไป Map Select ได้
- [ ] กดเลือกแมพแล้วสลับเข้าสู่ RunScene ได้อย่างถูกต้อง พารามิเตอร์ไม่ตกหล่น
- [ ] ไม่มี Error ใน Console และรัน `npm run build` ผ่าน 100%

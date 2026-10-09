# แผนการพัฒนา Front-End แบ่งตาม Phase ย่อย (Front-End Development Phases)

เอกสารชุดนี้คือแผนแม่บทในการพัฒนาส่วนแสดงผลและเกมเพลย์ของ Arkom แบ่งออกเป็น **9 เฟสย่อย** เพื่อให้สามารถทดสอบ (Playtest) และตรวจทานโค้ด (Code Review) ได้ทีละส่วนอย่างเป็นระบบ

---

## 🚨 กฎเหล็กประจำการพัฒนา (Core Development Rules)

1. **Mock-First Strategy (ใช้ภาพ Mock ตลอดทาง นำภาพจริงเข้าในเฟสสุดท้าย):**
   - ในช่วงพัฒนาเกมเพลย์และระบบ (Phase 2 ถึง Phase 8) ทรัพยากรใดที่ยังไม่มีภาพวาดจริง (เช่น มอนสเตอร์, บอส, กระสุน, พร็อพ, หีบสมบัติ) จะใช้ **SVG Mockup** ใน `public/assets/mockups/` ที่มีจำนวนเฟรมและสเปกขนาดตรงตาม [request.md](file:///c:/MyGame/Arkom1/public/request.md)
   - ทุกระบบจะอ้างอิงผ่าน **Central Asset Registry** (`src/front_end/core/assetPaths.ts`) เสมอ
   - เมื่อถึง **Phase 9 (เฟสสุดท้าย)** ผู้พัฒนาเพียงนำไฟล์ภาพจริง (`index.webp`) มาลง และสลับ Path ใน Registry เพียงจุดเดียว โดยไม่ต้องแตะต้องโค้ดเกมเพลย์
2. **Accurate Visual Hitbox Rule (Hitbox ต้องคำนวณจากรูปจริง ไม่ใช่เฟรม 1080x1080):**
   - แม้ขนาดเฟรมวาด Master จะเป็น $1080 \times 1080$ px แต่ตัวละครหรือศัตรูจริงจะอยู่เฉพาะจุดกึ่งกลาง และมีพื้นที่โปร่งใส (Alpha Transparency) อยู่รอบตัว
   - **ห้าม** ตั้งค่า Hitbox ขนาดเต็มเฟรม $1080 \times 1080$ เด็ดขาด
   - ทุก Entity (ผู้เล่น, มอนสเตอร์, บอส, กระสุน) จะต้องใช้ `body.setSize(realWidth, realHeight)` และ `body.setOffset(offsetX, offsetY)` ให้กระชับครอบคลุมเฉพาะเนื้อตัวละครจริงหรือจุดเท้า (Feet Collision & Hurtbox) เท่านั้น เพื่อป้องกันการชนในอากาศว่างเปล่า
3. **Zero Errors & Incremental Review:**
   - ทุกเฟสต้องผ่าน `npm run build` 100% ไม่มีข้อผิดพลาด
   - จบแต่ละเฟส ต้องมีตัวอย่างการรันและปุ่มคีย์ลัดสำหรับทดสอบให้ User ตรวจรับก่อนเริ่มเฟสถัดไป

---

## 🗺️ แผนผังลำดับทั้ง 9 เฟส

| เฟส | ชื่อเอกสารแผนงาน | ทรัพยากรภาพที่ใช้ | ระบบที่สร้าง | สิ่งที่ User จะได้ทดสอบ |
| :---: | :--- | :--- | :--- | :--- |
| **Phase 1** | [phase_01_core_scenes_flow.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_01_core_scenes_flow.md) | พื้นฉากจริง (`grass_1.webp`) | โครงสร้างฉากหลัก & SceneNavigator | กดเปลี่ยนหน้า Boot ➜ Menu ➜ Char ➜ Map ➜ Run ได้ลื่นไหล *(เสร็จสิ้นแล้ว)* |
| **Phase 2** | [phase_02_hero_animation_and_movement.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_02_hero_animation_and_movement.md) | สไปรต์จริง Klahan (`index.webp`) + Central Registry | สไปรต์กล้าหาญ, เดิน, หัน, Hitbox จากรูปจริง, โดนตีแดง | บังคับตัวละครเดินก้าวขา หันซ้าย-ขวา Hitbox แม่นยำ และกดทดสอบตัวแดงเมื่อโดนตี |
| **Phase 3** | [phase_03_floating_skills_visual.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_03_floating_skills_visual.md) | SVG Mockups (หมัดอาคม, ยันต์, ปืน) | สกิลลอยแยกตัว (หมัดพันยันต์/ยันต์หมุน/ปืน) | เห็นหมัดต่อยสลับข้าง ยันต์หมุนรอบตัว และปืนเล็งตามผู้เล่น |
| **Phase 4** | [phase_04_combat_and_enemies_spawn.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_04_combat_and_enemies_spawn.md) | SVG Mockups (Minions หุ่นพยนต์ไม้ 4 เฟรม) | การเกิดของผี, ดาเมจลอย, Hitbox ชนสมจริง, ดรอป EXP | ผีเกิดตามเวฟ เดินล้อม โดนสกิลแล้วมีตัวเลขดาเมจลอย ดรอปวิญญาณ EXP |
| **Phase 5** | [phase_05_hud_and_health_ghost_bar.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_05_hud_and_health_ghost_bar.md) | SVG Mockups (Icons, Portraits) | แผง HUD, หลอดเลือด Ghost Bar, เวลาเวฟ | เลือดลดมีแถบส้มรูดตาม หลอด EXP เพิ่มขึ้น เวลาเวฟนับถอยหลัง |
| **Phase 6** | [phase_06_level_up_cards_modal.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_06_level_up_cards_modal.md) | SVG Mockups (Skill Cards) | หน้าต่างเลเวลอัป, การ์ด 5 ใบ, Reroll, Skip | เก็บ EXP ครบแล้วเกมหยุด แจกการ์ดเด้งสปริง กดดูดีเทลและยืนยันรับสกิล |
| **Phase 7** | [phase_07_chest_modal_and_boss_wave.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_07_chest_modal_and_boss_wave.md) | SVG Mockups (Boss พญาเปรต 12 เฟรม, หีบ 2 เฟรม) | บอสเกิด, หลอดเลือดบอสยาว, เปิดหีบรับไอเทม | สู้บอสจนตาย เกมหยุดเปิดหีบสมบัติ เลือกรับวัตถุมงคลและเริ่มเวฟใหม่ |
| **Phase 8** | [phase_08_pause_settings_and_result.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_08_pause_settings_and_result.md) | SVG Mockups (Relic Icons) | หน้าพักเกม 3 คอลัมน์, ตั้งค่าเสียง, สรุปผลจบรอบ | หน้า Pause สเตตัสครบ ปรับเสียงดัง-เบาได้ และสรุปผลแพ้/ชนะได้เงินสะสม |
| **Phase 9** | [phase_09_real_assets_integration_and_polish.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_09_real_assets_integration_and_polish.md) | ⭐ **ภาพวาดจริง 1080p ทั้งหมด (`index.webp`)** | ปลดระวาง Mockup สลับเข้าภาพวาดจริง, ปรับจูน Hitbox, แสงเงา และ Game Feel | ตรวจสอบภาพจริงครบสมบูรณ์ทุกตัวละคร มอนสเตอร์ บอส สกิล และเอฟเฟกต์อาคม |
| **Phase 10** | [phase_10_ui_overhaul_and_polish.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_10_ui_overhaul_and_polish.md) | กราฟิก UI/UX ตาม Figma เต็มรูปแบบ | ยกเครื่อง UI ทุกหน้าจอ (Menu, Char Select, Map, HUD, Level-Up, Pause, Result) ให้ตรงตาม Wireframe Figma 100% | UI สวยงามระดับพรีเมียม สไตล์ Dark Fantasy ไสยศาสตร์ไทย ไร้ AI Web-slop |

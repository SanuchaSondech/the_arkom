# แผนการพัฒนา Front-End แบ่งตาม Phase ย่อย (Front-End Development Phases)

แผนงานนี้แบ่งออกเป็น **8 เฟสย่อย** เพื่อให้สามารถทดสอบ (Playtest) และตรวจทานโค้ด (Code Review) ได้ทีละส่วนอย่างละเอียด โดยแต่ละเฟสจะจบด้วยระบบที่รันได้จริงและคอมไพล์ผ่าน 100%

---

## 🗺️ แผนผังลำดับทั้ง 8 เฟส

| เฟส | ชื่อเอกสารแผนงาน | ระบบที่สร้าง | สิ่งที่ User จะได้ทดสอบ |
| :---: | :--- | :--- | :--- |
| **Phase 1** | [phase_01_core_scenes_flow.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_01_core_scenes_flow.md) | โครงสร้างฉากหลัก & SceneNavigator | กดเปลี่ยนหน้า Boot ➜ Menu ➜ Char ➜ Map ➜ Run ได้ลื่นไหล |
| **Phase 2** | [phase_02_hero_animation_and_movement.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_02_hero_animation_and_movement.md) | สไปรต์กล้าหาญ (Klahan), เดิน, หัน, โดนตีแดง | บังคับตัวละครเดินก้าวขา หันซ้าย-ขวา และกดทดสอบตัวแดงเมื่อโดนตี |
| **Phase 3** | [phase_03_floating_skills_visual.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_03_floating_skills_visual.md) | สกิลลอยแยกตัว (หมัดพันยันต์/ยันต์หมุน/ปืน) | เห็นหมัดต่อยสลับข้าง ยันต์หมุนรอบตัว และปืนเล็งตามผู้เล่น |
| **Phase 4** | [phase_04_combat_and_enemies_spawn.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_04_combat_and_enemies_spawn.md) | การเกิดของผี, ดาเมจลอย, การชน, ดรอป EXP | ผีเกิดตามเวฟ เดินล้อม โดนสกิลแล้วมีตัวเลขดาเมจลอย ดรอปวิญญาณ EXP |
| **Phase 5** | [phase_05_hud_and_health_ghost_bar.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_05_hud_and_health_ghost_bar.md) | แผง HUD, หลอดเลือด Ghost Bar, เวลาเวฟ | เลือดลดมีแถบส้มรูดตาม หลอด EXP เพิ่มขึ้น เวลาเวฟนับถอยหลัง |
| **Phase 6** | [phase_06_level_up_cards_modal.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_06_level_up_cards_modal.md) | หน้าต่างเลเวลอัป, การ์ด 5 ใบ, Reroll, Skip | เก็บ EXP ครบแล้วเกมหยุด แจกการ์ดเด้งสปริง กดดูดีเทลและยืนยันรับสกิล |
| **Phase 7** | [phase_07_chest_modal_and_boss_wave.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_07_chest_modal_and_boss_wave.md) | บอสเกิด, หลอดเลือดบอสยาว, เปิดหีบรับไอเทม | สู้บอสจนตาย เกมหยุดเปิดหีบสมบัติ เลือกรับวัตถุมงคลและเริ่มเวฟใหม่ |
| **Phase 8** | [phase_08_pause_settings_and_result.md](file:///c:/MyGame/Arkom1/doc/screens/plan/phase_08_pause_settings_and_result.md) | หน้าพักเกม 3 คอลัมน์, ตั้งค่าเสียง, สรุปผลจบรอบ | หน้า Pause สเตตัสครบ ปรับเสียงดัง-เบาได้ และสรุปผลแพ้/ชนะได้เงินสะสม |

---

## 📌 กฎเกณฑ์ในการตรวจรับงานแต่ละเฟส
1. **Zero Errors:** ต้องผ่านการทดสอบ `npm run build` 100% ไม่มี TypeScript หรือ Vite compile errors
2. **Review & Test:** AI จะส่งมอบโค้ดพร้อมคำแนะนำวิธีรันและปุ่มคีย์ลัดสำหรับทดสอบ และหยุดรอให้ User ทดสอบก่อนเสมอ
3. **Approval:** เมื่อ User ตรวจสอบการทำงานและรีวิวโค้ดเรียบร้อยแล้ว จึงจะเริ่มดำเนินการในเฟสถัดไป

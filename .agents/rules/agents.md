# AI Assistant Engineering Guide & Project Architecture

เอกสารนี้รวบรวม "ความรู้ สถาปัตยกรรม เทคนิค และแนวทางปฏิบัติ" (Engineering Capabilities & Patterns) เพื่อให้ AI เข้าใจโครงสร้างระบบ วิธีการพัฒนา และ Roadmap ล่าสุดของเกม Arkom ได้อย่างสมบูรณ์

---

## 1. ภาพรวมโปรเจกต์ (Game Architecture Overview)

- ชื่อเกม: Arkom (หมอผี VS ผีไทย)
- แนวเกม: Roguelike / Survivors-like (Offline Client-Side บน Phaser 3 + TypeScript + Vite)
- สถาปัตยกรรมหลัก: 3 ชั้นแบบ Clean Architecture
  - `src/types/`: ศูนย์รวม Type และ Interface ทั้งหมด
  - `src/data_base/`: โหลด JSON Master Data เข้า RAM และระบบเซฟ LocalStorage
  - `src/back_end/`: โดเมนโมเดล, สูตรคำนวณดาเมจ, State Session, และ Facade Services
  - `src/front_end/`: เรนเดอร์บน Phaser Canvas, InputManager, Scenes, UI-Kit, และ Gameplay Systems

---

## 2. เทคนิคระบบสกิลและการต่อสู้ (Skill & Combat Engineering)

### 2.1 การแบ่งบทบาทระหว่าง SkillSystem และ CombatSystem
- `SkillSystem.ts` (Orchestrator & Dispatcher):
  - ตรวจสอบเวลาคูลดาวน์ผ่าน `SkillService.tickCooldowns(dt)` ทุกเฟรม
  - กระจายคำสั่งร่ายไปที่ Skill Handler แต่ละตัวตาม ID ผ่าน `castSkill(skillId, targetX, targetY)`
  - สถาปัตยกรรมแบบ Open/Closed: ระบบหลักทำหน้าที่กระจายงาน ส่วนตรรกะเฉพาะตัวของสกิลถูกแยกไปไว้ใน Handler ของแต่ละสกิล
- `CombatSystem.ts` (Collision & Referee):
  - ตรวจสอบการซ้อนทับ (Overlap) ระหว่าง Hitbox กายภาพจริงของกระสุน/หมัดกับศัตรู
  - ส่งการคำนวณดาเมจให้ Back-End `CombatService.processPlayerHit(skillId, enemyId)`
  - จัดการ Knockback, Red Tint Flash, ตัวเลขดาเมจลอย (`DamageTextPool`), และดรอป EXP Gem (`ExpGemPool`)

### 2.2 โมเดลการสร้างสกิล (1 สกิล = 1 คลาสเบ็ดเสร็จ)
- โครงสร้างคลาสสกิล: จัดเก็บใน `src/front_end/gameplay/skills/` เช่น `TalismanFistSkill.ts`
- ใช้อินเทอร์เฟซ `ISkillHandler` จาก `src/types/skill.ts` เป็นสัญญาการทำงาน
- ควบคุมตัวเองครบทั้ง 4 ด้านในไฟล์เดียว:
  1. Socket System: อาวุธลอยตัวที่ไหล่ซ้าย-ขวา และการลอย Sine Wave Bobbing
  2. Level-Scaling Combos: ตรรกะจังหวะคอมโบตามระดับเลเวล (เช่น เลเวล 1-4 ต่อยทีละข้าง, เลเวล 5 ดับเบิ้ลหมัดซ้าย 100% ขวา 50% ดีเลย์ 80ms)
  3. Damage Scaling: ส่งค่า `damageMultiplier` เข้ากระสุนใน `ProjectilePool` เพื่อให้ `CombatSystem` นำไปคูณกับดาเมจจาก Back-End อย่างถูกต้อง
  4. Tween & Visual Juice: แอนิเมชันพุ่ง 360 องศาตามเมาส์/ศัตรู, Shockwave, และดีดตัวเด้งคืนรูปที่ไหล่

### 2.3 เทคนิคคำอธิบายสกิลตามระดับเลเวล (Level-Specific Descriptions)
- ใน `public/data/skill/skills.json` มีฟิลด์ `level_descriptions: Record<string, string>`
- พฤติกรรมการดึงข้อมูลของ `MasterDataManager.skills.get(skillId, level)` และ `SkillService.getSkill(skillId, level)`:
  - หากระบุ `level`: จะคืนค่า `description` ที่เป็นคำอธิบายเฉพาะของเลเวลนั้น
  - หากไม่ระบุ `level`: จะคืนค่า `description` ภาพรวมพื้นฐานของสกิล
  - หากเลเวลนั้นยังไม่มีคำอธิบายเฉพาะ: จะ Fallback ไปใช้ `description` พื้นฐานโดยอัตโนมัติ

---

## 3. เทคนิคประสิทธิภาพระดับ 120 FPS Zero-GC (Performance Patterns)

- O(1) Lookup: ใช้ `Map<ID, Entity>` หรือตัวแปรชี้ตรงสำหรับการสืบค้นใน Frame Loop เพื่อคงประสิทธิภาพ $O(1)$
- Object Pooling Pattern: รีไซเคิลอินสแตนซ์ผ่าน `ProjectilePool`, `EnemyPool`, `DamageTextPool`, `ExpGemPool` ด้วย `setActive(false).setVisible(false)` เพื่อลดภาระ Garbage Collection
- Input Polling Pattern: รวบรวมสัญญาณปุ่มผ่าน `InputManager.poll()` ใช้ออบเจกต์ `InputState` เดิมซ้ำทุกเฟรม
- Distance Calculation: ใช้ `Phaser.Math.Distance.BetweenSq()` เพื่อประหยัดภาระการคำนวณ `Math.sqrt()`
- Accurate Silhouette Hitbox: กำหนดขนาดและตำแหน่งของ Body ผ่าน `getTextureSilhouetteBounds()` เพื่อให้ตรงกับเนื้อตัวละครจริงโดยตัดพื้นที่โปร่งแสง 1080p ออก

---

## 4. สถานะปัจจุบันและลำดับการพัฒนา (Current Status & Roadmap)

- Git Branch ปัจจุบัน: `prototype-gameplay` (ซิงค์ล่าสุดกับ `main` เรียบร้อยแล้ว)
- ความคืบหน้าเฟสย่อย:
  - Phase 1: Core Scenes Flow & Navigation (เสร็จสิ้น)
  - Phase 2: Hero Animation, Movement & Accurate Hitbox (เสร็จสิ้น)
  - Phase 3: Floating Skills Visual & Socket System (เสร็จสิ้น)
  - Phase 4: Enemy Spawning, Combat Loop, Damage Text & EXP Drops (เสร็จสิ้น)
  - Phase 5: HUD & Health Ghost Bar & Wave Tracker (เสร็จสิ้น)
  - Phase 6: Level-Up Modal, Card Dealing & Skill Progression (เสร็จสิ้น)
  - Phase 10: Complete UI/UX Overhaul & Visual Polish (เขียนแผนงานแม่บทใน `doc/screens/plan/phase_10_ui_overhaul_and_polish.md` เพื่อยกเครื่อง UI ทั้งหมดตาม Figma ในเฟสนี้)
  - Phase 7 (เป้าหมายถัดไป): [Phase 7: Chest Modal, Mini-Boss & Boss Wave](doc/screens/plan/phase_07_chest_modal_and_boss_wave.md)
    1. ระบบคลื่นศัตรูตามเวลาและการหมดเวลาของ Wave
    2. การเกิดของมินิบอสและบอสประจำด่าน (พญาเปรต / กระสือ)
    3. การแสดงผล Boss HP Bar แบบกว้างเต็มจอด้านล่าง
    4. การหยุดเกมเพื่อเปิดหีบสมบัติ (Chest Modal) เมื่อบอสตาย เพื่อสุ่มรับเครื่องราง

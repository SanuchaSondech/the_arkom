# 🧠 God Mind & Project Context — Arkom Game

ไฟล์นี้เปรียบเสมือน "ความทรงจำและข้อตกลงระดับสูง" ของ AI Assistant สำหรับพัฒนาโปรเจกต์เกม **Arkom (หมอผี VS ผีไทย)**

---

## 📌 Strict Rules & Guidelines (กฎเหล็กในการทำงาน)

1. **Master DB Principle:**
   - [database.dbml](file:///c:/MyGame/Arkom1/public/data/database.dbml) และ [database.md](file:///c:/MyGame/Arkom1/public/data/database.md) คือ **Single Source of Truth (Master)** สำหรับโครงสร้างตารางข้อมูลทั้งหมด
   - **ห้ามแก้ไขไฟล์ DB (`database.dbml` และ `database.md`) โดยพละการเด็ดขาด** หากต้องการปรับเปลี่ยนโครงสร้าง DB ต้องเสนอแนะและขออนุมัติจากผู้ใช้ก่อนเสมอ

2. **Clean 3-Tier Architecture & Layer Ownership:**
   - **`src/types/` (Shared Types Layer):** เก็บพิมพ์เขียวกลาง (`CharacterStats`, `HitInfo`, DTO Interfaces) สำหรับทุกชั้นใช้งานร่วมกัน
   - **`src/data_base/` (Data & Persistence Layer):** รับผิดชอบ Master Data, Permanent Save และ Pure In-Memory Runtime State Holder (`GameSessionManager`)
     - *กฎเหล็ก:* ห้ามมี Decision/Business Logic, ห้าม Import จาก `back_end` หรือ `front_end` และห้ามรับ `Phaser.Scene` เข้ามาใน Manager
   - **`src/back_end/` (Business Logic & Core Layer):** รับผิดชอบกฎเกม, สูตรคำนวณ (`formulas/`), Class Behaviors (`classes/`), Helpers (`spawnHelper`, `damageHelper`) และ Domain Services (`ICharacterService`, `IMapService`, `ICombatService`)
     - *กฎเหล็ก:* เป็นเจ้าของการตีความ ID, กฎคลาส และคำนวณ State เริ่มต้นก่อนส่งให้ Session Store
   - **`src/front_end/` (Presentation & UI Layer):** รับผิดชอบ Phaser Scenes, Entities rendering, UI Components และ HUD
     - *กฎเหล็ก:* เรียกใช้ผ่าน Service Facade (`back_end/services` / `data_base/database_services`) เท่านั้น ห้ามเขียน Business Logic ใน Scene

3. **Asset Pipeline:**
   - ใช้ขนาดภาพวาดมาตรฐานสากล **2D Hand-Drawn HD (Master $1080 \times 1080$ px ต่อเฟรม)** แนว Dark Fantasy ไสยศาสตร์ไทย คมชัดสูง
   - ส่งออกเป็นไฟล์ `.webp` แบบ Lossless พร้อม Alpha Transparency 100%
   - สเปกจำนวน Frame มาตรฐาน: Character (5f ในตาราง Matrix $2 \times 3$), Minion (4f), Elite (7-8f), Boss (11-12f), Chest (2f), Bullet (1 หรือ 3f)
   - รวมภาพในแต่ละโฟลเดอร์โมดูลาร์เป็น Spritesheet ชื่อมาตรฐาน **`index.webp`** เสมอ (เช่น `assets/characters/Klahan/index.webp`) เพื่อให้ Phaser ทำ Batch Rendering ลด Draw Calls ให้อยู่ระดับต่ำสุด

4. **Big-O, Time & Space Complexity และ Performance Guidelines:**
   - **Time Complexity ($O(1)$ Priority):**
     - ทุกการ Query หรือ Lookup ข้อมูลในเกมลูป (In-Game Frame Loop 60-120 FPS) ต้องเป็น **$O(1)$** ผ่าน `Map<ID, Entity>` หรือ Hash Table เสมอ
     - **ห้ามใช้ $O(N)$ ใน Game Loop เด็ดขาด:** ห้ามใช้ `.filter()`, `.find()`, หรือวนลูปอาเรย์ขนาดใหญ่ทุกเฟรม หากต้องค้นหาบ่อย ให้ทำ Pre-indexed Map หรือ Cache Pointer ไว้ตั้งแต่ตอน Init
     - การเรียงลำดับ (Sorting) เช่น Depth/Z-Index หรือ Priority Queue ให้ทำเฉพาะช่วง Event Trigger หรือ Pre-sorted Cache ($O(N \log N)$ ทำเฉพาะตอนเปลี่ยน Wave/สปอน ไม่ทำทุก Tick)
   - **Space Complexity & Memory Allocation (Zero Garbage Collection):**
     - **Zero GC per Frame:** ห้ามสร้าง `new Object()`, `new Array()`, หรือ `new Phaser.Math.Vector2()` ใน `update()` ลูปเด็ดขาด เพราะจะทำให้เกิด GC Pause (Micro-stuttering)
     - นำ Object Pooling (`Phaser.GameObjects.Group`) มาใช้กับทุก Entity ที่เกิด-ดับบ่อย (กระสุน, ศัตรู, เม็ดพลังงาน EXP, ข้อความตัวเลขดาเมจ, Particle VFX) โดยใช้เทคนิค `get()` และ `setActive(false).setVisible(false)` แทนการ `destroy()`
     - การคำนวณเวกเตอร์หรือฟิสิกส์ ให้ใช้ Scratchpad / Temp Static Variables มา Reuse ซ้ำเสมอ
   - **Execution Frequency Awareness:**
     - แยกฟังก์ชันออกตามความถี่ของการรัน:
       - *Boot / Scene Init (Low Frequency, 1 ครั้ง):* อนุญาต $O(N)$ หรือ $O(N \log N)$ สำหรับโหลด JSON, Indexing Maps, Pre-allocate Pools
       - *Event-Driven (Medium Frequency, ตอนเลเวลอัป/จบเวฟ):* คำนวณ Buff/Formula และสร้าง DTO ส่งข้าม Layer ได้
       - *Game Loop Tick (High Frequency, 60-120 ครั้ง/วินาที):* รันเฉพาะ $O(1)$ Math, Pool Traversal, และ Direct State Mutation เท่านั้น
     - เช็คระยะห่างด้วย `DistanceSq()` (ไม่ใช้ `Math.sqrt` หรือ `.Distance()`) เพื่อตัดการคำนวณ Square Root ที่กิน CPU สูงออกไป

5. **โครงสร้างโค้ดและ Best Structure API (Clean Code & Future-Proof):**
   - **Pure Domain Repository Pattern:** 
     - จัดกลุ่มฟังก์ชันตาม Domain ข้อมูลชัดเจน (เช่น `characters`, `skills`, `items`, `enemies`, `waves`, `maps`, `lookups`, `animations`)
     - มี Master Facade ตัวเดียว (`IMasterDataManager` / `DatabaseService`) ที่เป็น Single Entry Point ให้ Layer อื่นเรียกใช้ ช่วยให้เวลาแก้ไขภายใน Domain หนึ่ง จะไม่กระทบ Domain อื่น
   - **Input / Process / Output JSDoc Standard:**
     - ทุกฟังก์ชันสาธารณะ (Public API) ต้องมี Comment กำกับระบุ:
       - `@param` (Input): รับค่าอะไรบ้าง ชนิดข้อมูลอะไร
       - `Process`: อธิบายสั้นๆ ว่าฟังก์ชันทำอะไร (เช่น Lookup cache, validate boundary)
       - `@returns` (Output): ส่งคืนอะไร ถ้าหาไม่เจอจะคืนค่าอะไร (เช่น Entity หรือ `undefined`)
   - **Data Transfer Object (DTO) & Immutability:**
     - ฟังก์ชันที่ส่งข้อมูลข้าม Layer (เช่น `data_base` ส่งให้ `back_end` หรือ `front_end`) ควรส่งเป็น Readonly Type หรือ DTO เสมอ ป้องกันการแก้ค่า State อ้างอิงทางอ้อมโดยไม่ผ่าน Manager
   - **Low Coupling, High Cohesion:**
     - แต่ละ Service รับผิดชอบงานเดียว (Single Responsibility Principle)
     - โค้ดส่วนคำนวณ (Business Logic) ต้องไม่ขึ้นกับเอนจินเกม (Engine-Agnostic) เพื่อให้เขียน Unit Test ได้ง่ายและแก้โค้ด Front-End ได้อิสระโดย Logic ไม่พัง

---

## 🎮 Game Architecture Overview

- **Genre:** Roguelike / Survivors-like (Brotato + Magic Survival + Vampire Survivors)
- **Theme:** ธีมไสยศาสตร์ไทย (หมอผี VS ผีไทย, เครื่องราง, คาถาอาคม, ค่าบุญ/บาป)
- **Platform:** Offline Client-Side (Web Browser + Mobile PWA/Capacitor)
- **Tech Stack:** Phaser 3 + TypeScript + Vite + Node.js
- **Dependency Flow (Single Direction):**
  $$\text{front\_end} \longrightarrow \text{back\_end} \longrightarrow \text{data\_base} \longrightarrow \text{types}$$

---

## 🛠️ Environment & Development Commands

- **Node.js:** v24.14.0 (npm v11.9.0)
- **Core Dependencies:** `phaser` (v3)
- **Dev Dependencies:** `typescript`, `vite`

### 🚀 Available Commands:
```bash
# รันพัฒนาในเครื่อง (Local Dev Server)
npm run dev

# คอมไพล์ประเภทและบิลด์โปรดักชัน
npm run build

# ทดสอบรันไฟล์ที่บิลด์แล้ว
npm run preview
```

---

### ⚔️ Gameplay Mechanics:
- **Skills & Items:** ไม่จำกัดจำนวน Slot ที่ถือได้ระหว่าง Run
- **Skill Ownership:** สกิลเป็นอิสระจาก Class (ผู้เล่นเลือกอัปเกรดการ์ดสกิลสุ่มตอนเลเวลอัปเหมือน Vampire Survivors)
- **Wave System & Boss Flow:** 
  - สปอนมอนสเตอร์ตามเวลา (Time-based Wave แบบ Magic Survival)
  - ครบเวลา Wave: ลูกน้องหายไปทั้งหมด -> บอสเกิด -> บอสตาย -> **Pause เกมทันที** และเปิดป๊อปอัปเลือกไอเทมจากหีบ -> เริ่ม Loop Wave ถัดไป

---

## 💾 Player Save State Schema (Offline Progress)

โครงสร้าง JSON สำหรับบันทึกลง `LocalStorage` / `IndexedDB`:

```json
{
  "version": "1.0.0",
  "player": {
    "gold": 1500,
    "unlocked_character_ids": [1, 2, 3, 4, 5],
    "unlocked_stage_ids": [1]
  },
  "achievements": [
    { "id": "first_win", "unlocked": true, "unlocked_at": "2026-07-23T00:00:00Z" }
  ],
  "settings": {
    "bgm_volume": 0.8,
    "sfx_volume": 1.0,
    "vibration": true
  }
}
```

---

## 📂 Key Project References

- 📋 [requirement.md](file:///c:/MyGame/Arkom1/doc/requirement.md) — เอกสารความต้องการเกมและ Game Design Document
- 🎨 [DESIGN_RULES.md](file:///c:/MyGame/Arkom1/public/assets/DESIGN_RULES.md) — กฎมาตรฐาน Asset สเกล 2D Hand-Drawn HD (Master 1080p), อัตราส่วน และ Asset Pipeline
- 🗃️ [database.dbml](file:///c:/MyGame/Arkom1/public/data/database.dbml) — **Master DB Schema** (เปิดแสดงผลบน dbdiagram.io)
- 📄 [database.md](file:///c:/MyGame/Arkom1/public/data/database.md) — เอกสารคำอธิบายตาราง DB และ Field Definitions
- 🔌 [database_service.md](file:///c:/MyGame/Arkom1/src/data_base/database_service.md) — เอกสารคู่มือ API Data Layer Architecture (3 Managers & Domain Repositories)
- 📜 [codex_review.md](file:///c:/MyGame/Arkom1/doc/codex_review.md) — ข้อตกลงสถาปัตยกรรมและการแบ่ง Layer/Ownership
- ⚡ [phaser-performance SKILL.md](file:///c:/MyGame/Arkom1/.agents/skills/phaser-performance/SKILL.md) — เทคนิคการปรับแต่ง Performance สำหรับ Phaser 3 (Antigravity Workspace Skill)

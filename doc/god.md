# 🧠 God Mind & Project Context — Arkom Game

ไฟล์นี้เปรียบเสมือน "ความทรงจำและข้อตกลงระดับสูง" ของ AI Assistant สำหรับพัฒนาโปรเจกต์เกม **Arkom (หมอผี VS ผีไทย)**

---

## 📌 Strict Rules & Guidelines (กฎเหล็กในการทำงาน)

1. **Master DB Principle:**
   - [database.dbml](file:///c:/MyGame/Arkom1/doc/database.dbml) คือ **Single Source of Truth (Master)** สำหรับโครงสร้างตารางข้อมูลทั้งหมด
   - **ห้ามแก้ไขไฟล์ DB (`database.dbml` และ `database.md`) โดยพละการเด็ดขาด** หากต้องการปรับเปลี่ยนโครงสร้าง DB ต้องเสนอแนะและขออนุมัติจากผู้ใช้ก่อนเสมอ

2. **Clean 3-Tier Architecture & Layer Ownership:**
   - **`src/types/` (Shared Types Layer):** เก็บพิมพ์เขียวกลาง (`CharacterStats`, `HitInfo`) สำหรับทุกชั้นใช้งานร่วมกัน
   - **`src/data_base/` (Data & Persistence Layer):** รับผิดชอบ Master Data, Permanent Save และ Pure In-Memory Runtime State Holder (`GameSessionManager`)
     - *กฎเหล็ก:* ห้ามมี Decision/Business Logic, ห้าม Import จาก `back_end` หรือ `front_end` และห้ามรับ `Phaser.Scene` เข้ามาใน Manager
   - **`src/back_end/` (Business Logic & Core Layer):** รับผิดชอบกฎเกม, สูตรคำนวณ (`formulas/`), Class Behaviors (`classes/`), Helpers (`spawnHelper`, `damageHelper`) และ Domain Services (`ICharacterService`, `IMapService`, `ICombatService`)
     - *กฎเหล็ก:* เป็นเจ้าของการตีความ ID, กฎคลาส และคำนวณ State เริ่มต้นก่อนส่งให้ Session Store
   - **`src/front_end/` (Presentation & UI Layer):** รับผิดชอบ Phaser Scenes, Entities rendering, UI Components และ HUD
     - *กฎเหล็ก:* เรียกใช้ผ่าน Service Facade (`back_end/services` / `data_base/database_services`) เท่านั้น ห้ามเขียน Business Logic ใน Scene

3. **Asset Pipeline:**
   - ใช้ AI เจนภาพเป็น SVG หรือ Vector High-Res
   - แปลงเป็น `.webp` ชัด 100% ผ่าน Python สคริปต์ (`resvg-python` + `Pillow`)
   - รวมภาพเป็น **Texture Atlas** เสมอ เพื่อให้ Phaser ใช้ Batch Rendering ลด Draw Calls

4. **Phaser Performance Best Practices:**
   - ใช้ **Arcade Physics** เท่านั้น (ห้ามใช้ Matter.js)
   - ใช้ **Object Pooling** (`Phaser.GameObjects.Group`) กับ กระสุน, ศัตรู, XP Gem และ VFX ห้ามสั่ง `create`/`destroy` ถี่ๆ
   - เช็คระยะทางด้วย `Phaser.Math.Distance.BetweenSq()` (ไม่ใช้ Math.sqrt) ก่อนเช็ค Collision
   - ห้ามสร้าง `new Object()` หรือ `new Vector2()` ใหม่ใน `update()` loop ให้ Reuse ตัวแปรเสมอ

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
- **Damage Scaling Formula:**
  $$\text{Final Damage} = \text{Base Damage} + \sum \left(\text{Stat Value} \times \frac{\text{Percentage}}{100}\right)$$

---

## 💾 Player Save State Schema (Offline Progress)

โครงสร้าง JSON สำหรับบันทึกลง `LocalStorage` / `IndexedDB`:

```json
{
  "version": "1.0.0",
  "player": {
    "merit_currency": 1500,
    "demerit_currency": 300,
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

- 📋 [requirement.md](file:///c:/MyGame/Arkom1/doc/requirement.md) — เอกสารความต้องการเกมและ Asset Pipeline
- 🗃️ [database.dbml](file:///c:/MyGame/Arkom1/doc/database.dbml) — **Master DB Schema** (เปิดแสดงผลบน dbdiagram.io)
- 📄 [database.md](file:///c:/MyGame/Arkom1/doc/database.md) — เอกสารคำอธิบายตาราง DB
- 📜 [codex_review.md](file:///c:/MyGame/Arkom1/doc/codex_review.md) — ข้อตกลงสถาปัตยกรรมและการแบ่ง Layer/Ownership
- ⚡ [skill-phaser.md](file:///c:/MyGame/Arkom1/doc/skill-phaser.md) — เทคนิคการปรับแต่ง Performance สำหรับ Phaser 3

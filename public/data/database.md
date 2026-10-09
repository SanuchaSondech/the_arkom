# 🗃️ Arkom — Database Design

เกมแนว **Roguelive** ธีม หมอผี VS ผีไทย  
อ้างอิง: Vampire Survivors / Brotato / Magic Survival

---

## 📌 สารบัญตาราง

| กลุ่ม | Tables |
|-------|--------|
| 🔖 Lookup | `stat_type`, `rarity`, `ai_type`, `enemy_type`, `skill_type`, `item_category` |
| 👤 Character | `character`, `class` |
| ⚔️ Skill | `skill`, `skill_branch`, `damage_scale`, `skill_effect`, `skill_effect_scale`, `bullet` |
| 🎒 Item | `item`, `item_effect`, `chest_type` |
| 👻 Enemy | `enemy`, `wave`, `wave_enemy` |
| 🗺️ Map | `map` |

---

## 🔖 Lookup Tables

### `stat_type`
> ใช้แทน free-text stat name ใน `damage_scale`, `item_effect`, `skill_effect_scale` เพื่อป้องกันพิมพ์ผิดและรองรับ FK validation

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | เช่น "physical_attack", "arkom_attack", "merit", "demerit", "hp", "defense", "recovery", "speed", "cooldown", "range", "critical_chance", "critical_damage", "luck", "pickup_radius", "pierce", "bounce" |
| description | VARCHAR | คำอธิบายสเตตัสภาษาไทย |

---

### `rarity`
> ระดับความหายาก F (ง่าย) → S (หายากที่สุด) ใช้กับ item

| Column | Type | Description |
|--------|------|--------------|
| id | INT (PK) | |
| name | VARCHAR | F, E, D, C, B, A, S |
| drop_weight | INT | น้ำหนัก drop พื้นฐาน: F=100, E=60, D=30, C=15, B=7, A=3, S=1 |

**กฎ drop pool:**
- **F–A:** น้ำหนักถูกปรับด้วย luck ของผู้เล่น (Power Compression)
  ```
  adjusted_weight = base_weight ^ (50 / (50 + luck))
  ```
  ตัวอย่าง: luck=50 → F≈10, A≈1.7 (gap แคบลง — โอกาสเจอ A สูงขึ้นมาก)
- **S:** **ไม่อยู่ใน drop pool ปกติ** — ดรอปจากบอสเท่านั้น luck ไม่มีผล

---

### `ai_type`
> ประเภทพฤติกรรม AI ของผี กำหนดว่าผีเคลื่อนที่และโจมตีอย่างไร

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | เช่น "rush", "surround", "patrol", "ranged" |
| description | VARCHAR | อธิบายพฤติกรรม เช่น "วิ่งตรงเข้าหาผู้เล่น", "ล้อมรอบแล้วบีบ" |

---

### `enemy_type`
> ระดับความอันตรายของผี ส่งผลต่อ behavior และ UI แสดงผล

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | normal, elite, boss |
| description | VARCHAR | |

---

### `skill_type`
> ประเภทของทักษะ (1 ทักษะมีได้หลายประเภทผ่าน `skill_type_mapping`)

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | เช่น "melee", "ranged", "aoe", "dot", "support", "defense", "barehand" |
| description | VARCHAR | |

---

### `item_category`
> หมวดหมู่ของไอเทม/เครื่องราง

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | เช่น "เครื่องราง", "อาวุธ", "ของใช้" |
| description | VARCHAR | |

---

## 👤 Character & Class

### `character`
> ตัวละครที่ผู้เล่นเลือกก่อนเริ่มเกม แต่ละตัวมี class และ background story

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | ชื่อตัวละคร |
| description | VARCHAR | คำอธิบายสั้นๆ ของตัวละคร |
| background | VARCHAR | ข้อมูลพื้นหลัง/เนื้อเรื่อง |
| image_path | VARCHAR | path รูปตัวละคร |
| class_id | INT (FK → class) | |

---

### `class`
> กำหนด base stats ของตัวละคร ส่งผลต่อสูตรคำนวณทุกอย่างในเกม

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | ชื่อ class |
| description | VARCHAR | รายละเอียด |
| merit | INT | ค่าบุญ — หน่วยพื้นฐานทักษะที่ต้องใช้บุญ |
| demerit | INT | ค่าบาป — หน่วยพื้นฐานทักษะที่ต้องใช้บาป |
| hp | INT | พลังชีวิต (เหลือ 0 = ตาย) |
| defense | INT | ป้องกันความเสียหายโดยรวม (ใช้กับทั้งผู้เล่นและผี) สูตร: `ตัวคูณดาเมจ = 30 / (30 + defense)` ไม่มีเพดาน (def 30 = ลด 50%, def 100 = ลด 77%) ติดลบได้ (โดนแรงขึ้นไม่เกิน 2 เท่า) |
| recovery | INT | ฟื้นฟู HP: recovery/10 หน่วย/วินาที |
| physical_attack | INT | ความเสียหายกายภาพ |
| arkom_attack | INT | ความเสียหายไสยศาสตร์ |
| range | INT | รัศมีโจมตีฐาน (pixel) |
| cooldown | INT | ลด cooldown (%) เริ่มต้นที่ 0 — สูตร: `actual_interval = base_interval / (1 + cooldown/100)` ไม่มีเพดาน ต่ำสุด -50 |
| speed | INT | ความเร็วเคลื่อนที่ |
| critical_chance | INT | โอกาส crit (%) เช่น 5 = 5% |
| critical_damage | INT | ตัวคูณความเสียหาย crit (%) เช่น 150 = 150% (คริแรง 1.5 เท่า) |
| luck | INT | โชค ส่งผลต่อ drop rate และ card pool ร่วมกับ rarity.drop_weight |
| pickup_radius | INT | รัศมีดูด XP Gem (pixel) |

---

## ⚔️ Skill System

> **หมายเหตุ:** Skill ไม่ผูกกับ class — ผู้เล่นเลือก upgrade skill ระหว่าง run เองเหมือน Vampire Survivors

### `skill`
> ข้อมูลทักษะ — ประเภทกำหนดผ่านคอลัมน์ `skill_types` ในตัว

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | ชื่อทักษะ |
| description | VARCHAR | คำอธิบายภาพรวมพื้นฐาน |
| level_descriptions | JSON | Map ของคำอธิบายรายเลเวล เช่น {"1": "...", "2": "..."} (nullable) |
| image_path | VARCHAR | |
| bullet_id | INT (FK → bullet) | กระสุนที่ใช้ |
| skill_effect_id | INT (FK → skill_effect, **nullable**) | เอฟเฟกต์เมื่อกระสุนถูก (null = ไม่มี) |
| amount | INT | จำนวนกระสุนต่อครั้ง |
| cooldown | INT | ช่วงเวลายิงฐาน เป็นมิลลิวินาที (ms) เช่น 800 = ยิงทุก 0.8 วินาที |
| range | INT | รัศมีโจมตี (บวกกับ class.range) |
| skill_types | JSON | Array ของชื่อประเภทสกิล เช่น `["melee", "aoe", "barehand"]` |

### `skill_branch`
> สกิลสายแตกย่อยเมื่อสกิลหลักถึงเลเวล 5 (1 สกิลแตกได้ 1-3 สาย ตันที่เลเวล 5)

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| parent_skill_id | INT (FK → skill) | ID สกิลแม่ก่อนแตกสาย (ตันที่เลเวล 5) |
| branch_skill_id | INT (FK → skill) | ID สกิลสายย่อยใหม่ที่จะแตกออกไป |
| description | VARCHAR | คำอธิบายจุดเด่นของสายย่อย |

---

### `damage_scale`
> สูตร damage ของทักษะ: `final_damage = base + Σ(stat × percentage%)`  
> แต่ละ row คือ 1 stat contribution ใน 1 skill level

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| skill_id | INT (FK → skill) | 1 ทักษะมีได้หลาย row |
| stat_type_id | INT (FK → stat_type) | stat ที่นำมาคำนวณ |
| percentage | INT | % ของ stat ที่นำมาบวก เช่น 50 = stat×50% |
| skill_level | INT | เลเวลทักษะที่ใช้ (1–5 ตันที่เลเวล 5) |

---

### `skill_effect`
> เอฟเฟกต์ที่อาจเกิดเมื่อกระสุนถูก — ติดศัตรูหรือติดผู้เล่นเองก็ได้  
> ใช้ร่วมกับ `skill_effect_scale` เพื่อ scale ค่าตาม stat และ level

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | เช่น "ติดไฟ", "เดินช้า", "ดูดเลือด" |
| effect_type | VARCHAR | dot, slow, lifesteal, debuff, self_slow |
| target | VARCHAR | "enemy" หรือ "self" |
| chance | FLOAT | โอกาสเกิด (0.0–1.0) |
| base_value | FLOAT | ค่าฐานก่อน scale (เช่น ความเสียหาย/วินาที, % ลดความเร็ว) |
| duration | FLOAT | ระยะเวลา (วินาที) |

---

### `skill_effect_scale`
> Scale ค่าเอฟเฟกต์ตาม stat และ skill level  
> `final_value = base_value + Σ(stat × percentage%)`

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| skill_effect_id | INT (FK → skill_effect) | |
| stat_type_id | INT (FK → stat_type) | stat ที่นำมาคูณ |
| percentage | INT | % ของ stat ที่นำมาบวก |
| skill_level | INT | เลเวลที่ค่านี้ใช้ (1–5 ตันที่เลเวล 5) |

---

### `bullet`
> กระสุนที่ทักษะใช้ ค่า base ถูก modify ด้วย class stats  
> pierce / bounce เพิ่มได้ผ่าน `item_effect`

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | ชื่อกระสุน |
| image_path | VARCHAR | |
| base_speed | INT | ความเร็วฐาน (px/วินาที) |
| base_size | FLOAT | ขนาด hitbox ฐาน (pixel) — ขนาดจริง = base_size × (1 + range/100) |
| pierce | INT | จำนวนครั้งทะลุศัตรูได้ (ฐาน) |
| bounce | INT | จำนวนครั้งเด้งได้ (ฐาน) |
| lifetime | FLOAT | อายุกระสุน (วินาที) |
| shape | VARCHAR | รูปทรง: circle, line, area |

---

## 🎒 Item System

### `item`
> ไอเทม/เครื่องรางที่ผู้เล่นสะสมได้ในรอบ มีระดับความหายาก (หมวดหมู่เก็บเป็น Array ภาษาอังกฤษ เช่น `["amulet"]`)

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | ชื่อไอเทม |
| description | VARCHAR | คำอธิบาย |
| image_path | VARCHAR | |
| rarity_id | INT (FK → rarity) | ระดับ F–S |
| item_categories | JSON | Array ของหมวดหมู่ เช่น `["amulet", "weapon"]` |
| special_tags | JSON | Array ของ tag พิเศษ เช่น `["fire_burn", "ghost_repel"]` หรือ `[]` สำหรับไอเทมที่มีสกิลเฉพาะตัว |

---

### `item_effect`
> effect ของ item แบบ key-value รองรับ stat ใหม่โดยไม่ต้องแก้ schema

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| item_id | INT (FK → item) | 1 item มีได้หลาย effect |
| stat_type_id | INT (FK → stat_type) | stat ที่เพิ่ม |
| value | INT | ค่าที่บวกเพิ่ม |
| is_percent | BOOLEAN | false = บวกค่า flat ตรงๆ, true = คิดเป็น % (default: false) |

---

### `chest_type`
> ข้อมูลหีบสมบัติ 3 ประเภท (หีบธรรมดา, หีบหัวหน้า, หีบบอส) สำหรับสุ่มไอเทมให้ผู้เล่นเลือก

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | normal, elite, boss |
| display_name | VARCHAR | หีบสมบัติธรรมดา, หีบสมบัติหัวหน้า, หีบสมบัติบอส |
| choice_count | INT | จำนวนตัวเลือกไอเทมที่แสดงให้เลือก (5 หรือ 3) |
| min_rarity_id | INT (FK → rarity) | ระดับความหายากต่ำสุด |
| max_rarity_id | INT (FK → rarity) | ระดับความหายากสูงสุด |
| description | VARCHAR | คำอธิบาย |

---

## 👻 Enemy System

### `enemy`
> ข้อมูลผีแต่ละประเภท รวม effect ที่ติดผู้เล่นเมื่อโดนโจมตี

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | เช่น "กระสือ", "ปอบ", "แม่นาคพระโขนง" |
| description | VARCHAR | |
| image_path | VARCHAR | |
| enemy_type_id | INT (FK → enemy_type) | ธรรมดา / elite / boss |
| ai_type_id | INT (FK → ai_type) | พฤติกรรม AI |
| hp | INT | พลังชีวิต |
| defense | INT | ป้องกันความเสียหายโดยรวม ใช้สูตรเดียวกับ class: `ตัวคูณดาเมจ = 30 / (30 + defense)` ส่วนใหญ่ผีปกติมีค่า 0 |
| speed | INT | ความเร็วเคลื่อนที่ |
| attack | INT | ความเสียหายเมื่อชนผู้เล่น |
| attack_cooldown | INT | ms ระหว่างโจมตี |
| xp_reward | INT | EXP ที่ได้เมื่อฆ่า |
| knockback_resist | INT | ความต้านทาน knockback (0–100) |
| skill_effect_id | INT (FK → skill_effect, **nullable**) | effect ที่ติดผู้เล่นเมื่อโดนโจมตี |

---

### `wave`
> กำหนดช่วงเวลาและ difficulty scaling แบบ Magic Survival (time-based)

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| map_id | INT (FK → map) | wave นี้เป็นของแผนที่/ด่านไหน |
| name | VARCHAR | ชื่อ wave เช่น "ยามดึก", "เที่ยงคืน" |
| time_start | INT | วินาทีที่เริ่ม |
| time_end | INT (**nullable**) | วินาทีที่จบ (null = ไปจนสิ้นสุดเกม) |
| hp_multiplier | FLOAT | ตัวคูณ HP เสริมเฉพาะแมพ ค่าปกติ 1.0 (ความยากตาม wave Back-End คำนวณให้อยู่แล้ว) |
| attack_multiplier | FLOAT | ตัวคูณ attack เสริมเฉพาะแมพ ค่าปกติ 1.0 |

---

---

## 🗺️ Map System

### `map`
> ข้อมูลแผนที่/ฉากต่อสู้ในเกม กำหนดขนาดความกว้างยาวขอบเขตของแผนที่

| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | |
| name | VARCHAR | ชื่อแผนที่ |
| description | VARCHAR | คำอธิบาย |
| image_path | VARCHAR | path ภาพพื้นหลัง/ไทล์แผนที่ |
| width | INT | ความกว้างแผนที่ (pixel) |
| height | INT | ความยาว/ความสูงแผนที่ (pixel) |


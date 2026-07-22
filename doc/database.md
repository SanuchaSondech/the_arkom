**character**
    - id (PK)
    - image_id (FK)
    - name (varchar) -- ชื่อตัวละคร
    - class_id (FK)
    - background (varchar) -- ข้อมูลพื้นหลังตัวละคร

**class**
    - id (PK)
    - description (varchar) -- รายละเอียดของ class
    - name (varchar) -- ชื่อ class
    - hp (int) -- พลังชีวิตเมื่อเหลือ 0 จะตาย
    - defense (int) -- ค่าพลังป้องกัน จะถูกคำนวนเป็น % ลดความเสียหายที่ได้รับแบบสมการลอการิทึม โดยสูงที่สุดคือค่าที่เข้าใกล้ 70%
    - recovery (int) -- อัตตราการฟื้นฟู recovery/10 หน่วยต่อ 1 วินาที
    - phisical_attack (int) -- ความเสียหายทางกายภาพ
    - arkom_attack (int) -- ความเสียหายทางไสยศาสตร์
    - merit (int) -- ค่าบุญ ใช้เป็นหน่วยพื้นฐานสำหรับทักษะที่ต้องใช้ค่าบุญ
    - demerit (int) -- ค่าบาป ใช้เป็นหน่วยพื้นฐานสำหรับทักษะที่ต้องใช้ค่าบาป
    - range (int) -- รัศมีการโจมตี (คลาสส่วนใหญ่จะมีระยะการโจมตีเริ่มต้นอยู่ที่ 1 ช่วงตัว)
    - cooldown (int) -- ความเร็วการโจมตี (%) เริ่มต้นที่ 100%
    - speed (int) -- ความเร็วการเคลื่อนที่
    - critical_chance (float) -- โอกาสติดคริติคอล
    - critical_damage (float) -- ค่าความเสียหายคริติคอล
    - luck (int) -- เมื่อโชคสูงขึ้นจะเพิ่มโอกาสระดับของเครื่องราง
    - pickup_radius (int) -- รัศมีการเก็บไอเทม

**skill**
    - id (PK)
    - name (varchar) -- ชื่อทักษะ
    - description (varchar) -- คำอธิบายทักษะ
    - image_id (FK) -- ไอดีรูปภาพทักษะ
    - skill_type_id (FK) -- ไอดีประเภททักษะ
    - bullet_id (FK) -- ไอดีกระสุน
    - skill_effect_id (FK, nullable) -- เอฟเฟกต์ที่อาจติดเมื่อกระสุนถูกศัตรู (null = ไม่มีเอฟเฟกต์)
    - amount (int) -- จำนวนกระสุน
    - cooldown (int) -- n รอบต่อวินาที
    - range (int) -- รัศมีการโจมตี (นำไปบวกกับของตัวละคร)

**damage_scale**
    - id (PK)
    - skill_id (FK) -- ไอดีทักษะ (1 ทักษะสามารถมีได้หลายค่า)
    - percentage (int) -- เปอร์เซ็นต์การคูณ
    - status_name (varchar) -- ชื่อสเตเตสที่นำมาคูณ
    - skill_level (int) -- เลเวลทักษะ (1 ทักษะมี 7 เลเวล)

**skill_type**
    - id (PK) -- ไอดีประเภททักษะ
    - name (varchar) -- ชื่อประเภททักษะ เช่น โจมตีระยะประชิดระยะไกล โจมตีเป็นกลุ่ม ฯลฯ
    - description (varchar) -- คำอธิบายประเภททักษะ

**skill_effect**
    - id (PK)
    - name (varchar)        -- ชื่อเอฟเฟกต์ เช่น "ติดไฟ", "เดินช้า", "ดูดเลือด"
    - effect_type (varchar) -- ประเภท เช่น dot, slow, lifesteal, debuff, self_slow
    - target (varchar)      -- เป้าหมาย: "enemy" หรือ "self"
    - chance (float)        -- โอกาสที่จะเกิดเอฟเฟกต์ (0.0 - 1.0)
    - base_value (float)    -- ค่าฐานของเอฟเฟกต์ก่อน scale เช่น ความเสียหาย/วินาที, % ลดความเร็ว
    - duration (float)      -- ระยะเวลาที่เอฟเฟกต์คงอยู่ (วินาที)

**skill_effect_scale**
    - id (PK)
    - skill_effect_id (FK)  -- ไอดีเอฟเฟกต์ (1 เอฟเฟกต์มีได้หลายค่า scale)
    - stat_name (varchar)   -- ชื่อ stat ที่นำมาคูณ เช่น "arkom_attack", "merit"
    - percentage (int)      -- เปอร์เซ็นต์ที่นำ stat มาคูณ เช่น 50 = นำ stat × 50% มาบวกกับ base_value
    - skill_level (int)     -- เลเวลทักษะที่ค่านี้ใช้งาน (1-7)

**bullet**
    - id (PK)
    - name (varchar)           -- ชื่อกระสุน
    - image_id (FK)            -- รูปกระสุน
    - base_speed (int)         -- ความเร็วฐาน (ถูกคูณด้วย cooldown% ของ class)
    - base_size (float)        -- ขนาด hitbox ฐาน (ถูกบวกด้วย range ของ class)
    - pierce (int)             -- จำนวนครั้งที่ทะลุผ่านศัตรูได้ (ฐาน)
    - bounce (int)             -- จำนวนครั้งที่เด้งได้ (ฐาน)
    - lifetime (float)         -- อายุกระสุน (วินาที) ก่อนหายไป
    - shape (varchar)          -- รูปทรง เช่น circle, line, area

**rarity**
    - id (PK)
    - name (varchar)           -- ชื่อระดับ: F, E, D, C, B, A, S
    - drop_weight (int)        -- น้ำหนักการ drop (ยิ่งสูงยิ่ง drop ง่าย เช่น F=100, S=1)

**item_category**
    - id (PK)
    - name (varchar)           -- ชื่อหมวดหมู่ เช่น "เครื่องราง", "อาวุธ", "ของใช้"
    - description (varchar)    -- คำอธิบายหมวดหมู่

**item**
    - id (PK)
    - name (varchar)           -- ชื่อไอเทม/เครื่องราง
    - description (varchar)    -- คำอธิบายไอเทม
    - image_id (FK)            -- รูปไอเทม
    - rarity_id (FK)           -- ระดับความหายาก (FK → rarity)
    - category_id (FK)         -- หมวดหมู่ไอเทม (FK → item_category)

**item_effect**
    - id (PK)
    - item_id (FK)             -- ไอดีไอเทม (1 ไอเทมมีได้หลาย effect)
    - stat_name (varchar)      -- ชื่อ stat ที่จะปรับ เช่น "pierce", "bounce", "pickup_radius"
    - value (int)              -- ค่าที่บวกเพิ่ม

**ai_type**
    - id (PK)
    - name (varchar)           -- ชื่อ AI เช่น "rush", "surround", "patrol", "ranged"
    - description (varchar)    -- อธิบายพฤติกรรม เช่น "วิ่งตรงเข้าหาผู้เล่น", "ล้อมรอบ"

**enemy_type**
    - id (PK)
    - name (varchar)           -- เช่น "ธรรมดา", "elite", "boss"
    - description (varchar)

**enemy**
    - id (PK)
    - name (varchar)               -- ชื่อผี เช่น "กระสือ", "ปอบ", "แม่นาคพระโขนง"
    - description (varchar)
    - image_id (FK)
    - enemy_type_id (FK)           -- FK → enemy_type
    - ai_type_id (FK)              -- FK → ai_type
    - hp (int)                     -- พลังชีวิต
    - defense (int)                -- ค่าป้องกัน (ใช้สูตรเดียวกับ class)
    - speed (int)                  -- ความเร็วเคลื่อนที่
    - attack (int)                 -- ความเสียหายเมื่อชนผู้เล่น
    - attack_cooldown (int)        -- ช่วงเวลาระหว่างโจมตี (ms)
    - xp_reward (int)              -- EXP ที่ได้เมื่อฆ่าตาย
    - knockback_resist (int)       -- ความต้านทาน knockback (0-100)
    - skill_effect_id (FK, nullable) -- เอฟเฟกต์ที่ติดผู้เล่นเมื่อโดนโจมตี

**wave**
    - id (PK)
    - time_start (int)          -- วินาทีที่ wave นี้เริ่ม
    - time_end (int, nullable)  -- วินาทีที่ wave นี้จบ (null = ไปจนจบเกม)
    - hp_multiplier (float)     -- ตัวคูณ HP ของผีทุกตัวใน wave นี้
    - attack_multiplier (float) -- ตัวคูณ attack ของผีทุกตัวใน wave นี้

**wave_enemy**
    - id (PK)
    - wave_id (FK)                  -- FK → wave
    - enemy_id (FK)                 -- FK → enemy (1 wave มีได้หลายตัว)
    - spawn_rate (float)            -- จำนวนตัวของผีชนิดนี้ต่อวินาที
    - max_on_screen (int, nullable) -- จำนวนสูงสุดบนหน้าจอของผีชนิดนี้


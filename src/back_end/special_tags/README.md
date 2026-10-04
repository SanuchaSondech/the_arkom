# Special Tags System (`src/back_end/special_tags`)

## วัตถุประสงค์
โฟลเดอร์นี้สร้างขึ้นเพื่อจัดการ **"ความสามารถพิเศษเฉพาะตัวของไอเทม"** ที่ไม่สามารถกำหนดด้วยค่าตัวเลขสเตตัสธรรมดาได้ (เช่น เผาไหม้ตามเวลา, ชุบชีวิตเมื่อเลือดหมด, สะท้อนความเสียหาย, ดูดเลือดเมื่อสังหาร ฯลฯ)

## สถาปัตยกรรม (Architecture)
1. **Strategy Pattern (1 Tag ต่อ 1 ไฟล์):**
   - แต่ละพฤติกรรมพิเศษจะถูกสร้างแยกเป็นไฟล์ของตัวเอง เช่น `fire_burn.ts`, `ghost_repel.ts`
   - ปฏิบัติตามสัญญา `ISpecialTagHandler` เพื่อให้โค้ดเป็นระเบียบ ไม่ปะปน และง่ายต่อการเขียน Unit Test
2. **Centralized Entrypoint (`index.ts`):**
   - รวบรวม Tag ทั้งหมดและส่งออกผ่าน `index.ts` เพียงจุดเดียว
   - มีฟังก์ชันหลัก `active_special_tags(activeTags, trigger, context)` ให้ Back-End / Combat Service เรียกใช้ตรวจสอบและกระตุ้นการทำงานได้ทันที
3. **Event-Driven Triggers:**
   - ป้องกันปัญหา Performance ตกในเกมแนว Survivors โดยไม่วนลูปเช็คทุกเฟรม (No per-frame polling)
   - ทำงานเฉพาะเมื่อมีเหตุการณ์เกิดขึ้นเท่านั้น:
     - `ON_HIT`: เมื่อผู้เล่นโจมตีโดนศัตรู
     - `ON_HURT`: เมื่อผู้เล่นได้รับความเสียหาย
     - `ON_KILL`: เมื่อศัตรูถูกกำจัด
     - `ON_LETHAL`: เมื่อเลือดผู้เล่นหมด (<= 0)
     - `ON_WAVE_START`: เมื่อเริ่ม Wave ใหม่
     - `ON_INTERVAL`: ทำงานเป็นจังหวะ Tick ตามคาบเวลา

## ขั้นตอนการเพิ่ม Special Tag ใหม่
1. สร้างไฟล์ใหม่ในโฟลเดอร์นี้ เช่น `resurrect.ts`
2. Implement สัญญา `ISpecialTagHandler`
3. ลงทะเบียนและ Export ผ่าน `index.ts` ใน `SPECIAL_TAG_REGISTRY`
4. ระบุชื่อ Tag นั้นลงในฟิลด์ `special_tags: ["resurrect"]` ของไฟล์ `public/data/item/items.json`

## เพิ่มดาเมจด้วย tag (ON_HIT)
- tag ตอนตีโดนให้เพิ่มดาเมจผ่าน `currentSummary.bonusDamagePct` (เช่น `+= 20` = ตีแรงขึ้น 20%)
- ห้ามแก้ `finalDamage` ตรงๆ ใน ON_HIT — ดาเมจคิดหลัง tag ทำงาน จึงผ่านคริและเกราะเหมือนดาเมจปกติ
- ON_HURT ยังแก้ `finalDamage` (ดาเมจที่กำลังเข้าตัวผู้เล่น) ได้ตามเดิม เช่น `ghost_repel` ลด 20%

## ชื่อ tag ที่ใช้ได้ (ต้องพิมพ์ใน `items.json` ให้ตรงตัว)
| ชื่อ tag | ทำงานตอน | ผล |
| --- | --- | --- |
| `fire_burn` | ON_HIT | ตีแรงขึ้น +20% (ผ่านคริและเกราะ) และติดสถานะ burn |
| `ghost_repel` | ON_HURT | ดาเมจที่ผู้เล่นได้รับลด 20% |

ตัวเลขของแต่ละ tag (เช่น 20%) ปรับได้ที่ `SPECIAL_TAG_CONFIG` ใน `config/gameConfig.ts` — tag ใหม่ก็ให้เก็บตัวเลขไว้ที่นั่นเหมือนกัน

ใช้ชื่อตามโค้ดชื่อเดียว — ชื่อย่อแบบ `fire`, `ghost` ในตัวอย่างของ database.md จะไม่ทำงาน
back_end จะเตือนใน console ครั้งเดียวต่อชื่อ เมื่อเจอ tag ที่ไม่รู้จักในไอเทมที่ผู้เล่นถือ

## ช่องผลลัพธ์ที่ tag แก้ได้ (`TagSummary`)
| ช่อง | ใช้ตอน | back_end ทำอะไรต่อ |
| --- | --- | --- |
| `bonusDamagePct` | ON_HIT | บวกเข้ากลุ่ม "เราตีแรงขึ้น" ของสูตรดาเมจ |
| `finalDamage` | ON_HURT | ดาเมจที่เข้าตัวผู้เล่นจริง |
| `preventDeath` | ON_HURT, ON_LETHAL | รอดตาย: ON_HURT เหลือเลือด 1, ON_LETHAL เหลือเลือด max(1, heal) |
| `heal` | ทุกจังหวะ | ฮีลผู้เล่น ไม่เกินเลือดสูงสุด |
| `bonusGold` | ทุกจังหวะ | บวกเงินระหว่างรอบ |
| `statusEffects`, `triggeredTags` | ทุกจังหวะ | ส่งต่อให้ front_end ไว้เล่นเอฟเฟกต์ |

## จังหวะที่ back_end เรียก
| จังหวะ | ที่เรียก |
| --- | --- |
| ON_HIT | `CombatService.processPlayerHit` |
| ON_HURT, ON_LETHAL | `CombatService.processEnemyHit` |
| ON_KILL | `GameService.onEnemyKilled` |
| ON_WAVE_START | `WaveService.advanceWave` |
| ON_INTERVAL | `GameService.tickPlayer` ทุก `SPECIAL_TAG_CONFIG.INTERVAL_SEC` วินาที |

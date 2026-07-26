# Codex Change Log

## ขอบเขตการเปลี่ยนแปลง

ปรับปรุง Runtime Snapshot และ `GameSessionManager` ให้รองรับการบันทึกสถานะดิบที่จำเป็นต่อการเล่นต่อ โดยไม่เก็บ Stat ที่ Backend สามารถคำนวณใหม่ได้

การเปลี่ยนแปลงรอบนี้ไม่ได้เพิ่ม `playerMaxHp` และไม่ได้ย้ายสูตรคำนวณไปยัง Data layer

## ไฟล์ที่แก้ไข

### `src/types/save.ts`

เพิ่ม shared types:

- `SkillCooldownSnapshot`
  - `skillId`
  - `remainingMs`
- `ActiveStatusEffectSnapshot`
  - `effectId`
  - `remainingMs`
  - `stacks`
  - `sourceId` แบบ optional

เพิ่ม field ใน `ActiveRunSnapshot`:

- `phase`
- `skillCooldowns`
- `activeStatusEffects`

Snapshot ยังคงเก็บ `wave`, `XP` และ `level` เพราะเป็นความคืบหน้าของรอบการเล่น ไม่ใช่ค่าคำนวณ Stat

### `src/data_base/database_services/IGameSessionManager.ts`

เพิ่ม contract สำหรับ:

- อ่าน/เขียน equipped skill IDs
- อ่าน/เขียน inventory item IDs
- อ่าน/เขียน skill cooldowns
- อ่าน/เขียน active status effects

แก้ comment ของ `InitialSessionConfig` ให้ตรงกับ type จริง โดยนำการอ้างถึง `classId` ที่ไม่มีอยู่ใน config ออก

### `src/data_base/database_service_impl/GameSessionManagerImpl.ts`

เพิ่มการจัดการข้อมูล runtime ดังนี้:

- เริ่ม session ใหม่ด้วย cooldown และ status effect ว่าง
- restore cooldown และ status effect จาก Snapshot
- restore `GamePhase` จาก Snapshot โดย Snapshot เก่าจะ fallback เป็น `RUNNING`
- เขียน cooldown และ status effect ลง Snapshot
- เขียน `GamePhase` ลง Snapshot
- คืนสำเนาของ array แทนการคืน reference ภายในโดยตรง
- รองรับ Snapshot เก่าที่ไม่มี field ใหม่ โดยใช้ค่าเริ่มต้นเป็น `[]`

### `src/types/session.ts`

- เพิ่ม `GamePhase.MAIN_MENU` สำหรับสถานะที่ผู้เล่นอยู่ในกลุ่มหน้าเมนูและไม่มี active run
- `GamePhase` ทำหน้าที่เป็น World State ที่ Frontend ใช้ตัดสินใจแสดงฉาก หลังจาก Backend อนุมัติการเปลี่ยนสถานะ

### `src/back_end/service_impl/SaveServiceImpl.ts`

- Backend เป็นผู้กำหนด phase ก่อนสั่งจบ Session
- `GAME_OVER` และ `VICTORY` เคลียร์ Checkpoint และรักษา phase สุดท้ายไว้
- `MAIN_MENU` ปิด active Session แต่เก็บ Checkpoint ไว้สำหรับ Continue

### `src/front_end/scenes/game/GameScene.ts`

- เปลี่ยนการบันทึก Checkpoint ให้เรียกผ่าน `SaveService`
- เปลี่ยนการออกหน้าเมนูให้ขอเปลี่ยน phase ผ่าน Backend แทนการเรียก `GameSessionManager.endSession()` โดยตรง

## หลักการออกแบบที่ใช้

Data layer เก็บเฉพาะข้อมูลสถานะดิบ:

```text
characterId + itemIds + skillIds + runtime state
        ↓
Backend โหลด Master Data และคำนวณ
        ↓
Frontend รับข้อมูล Stat ที่คำนวณแล้วเพื่อแสดงผล
```

จึงไม่บันทึกข้อมูลเช่น:

- `playerMaxHp`
- attack ที่คำนวณแล้ว
- defense ที่คำนวณแล้ว
- cooldown เต็มจาก Master Data
- Stat ที่เกิดจากการคูณ item, class หรือ status

## สิ่งที่ยังไม่ได้ทำในรอบนี้

- ยังไม่ได้เพิ่มระบบ Backend ที่คอยอัปเดต cooldown จริงระหว่างเล่น
- ยังไม่ได้เพิ่มระบบสร้างและลบ status effect ใน Gameplay
- ยังไม่ได้เปลี่ยน Frontend ให้เรียก Backend เพื่อขอ calculated stats
- ยังไม่ได้แก้ schema ของ Master Data อื่น ๆ เช่น wave, bullet หรือ skill effect
- ยังไม่ได้สร้าง Transition Matrix เพื่อจำกัดว่าแต่ละ `GamePhase` เปลี่ยนไป phase ใดได้บ้าง

เหตุผลที่ยังไม่ทำรายการเหล่านี้คือไม่ต้องการขยายขอบเขตจากการปรับ Snapshot และรักษาการทำงาน mock เดิมไว้ก่อน

## Compatibility

Snapshot เดิมที่อ่านจาก LocalStorage:

- ไม่มี `skillCooldowns` หรือ `activeStatusEffects` จะถูก restore เป็น array ว่าง
- ไม่มี `phase` จะถูก restore เป็น `GamePhase.RUNNING`

จึงไม่ทำให้ระบบ Continue เดิมพัง

## Verification

ตรวจสอบแล้ว:

- `npx tsc --noEmit` ผ่าน
- `npm run build` ผ่าน
- `git diff --check` ไม่พบ whitespace error

## ผล Review จาก Gemini

1. ยืนยันให้ใช้ `remainingMs` เพื่อไม่ผูกกับ System Clock
2. ยืนยันว่า `effectId`, `remainingMs`, `stacks`, `sourceId?` เพียงพอ และให้ Backend อ่านค่าพลังจาก Master Data
3. ยืนยันให้ `wave`, `XP` และ `level` อยู่ใน Snapshot เพราะเป็น Run Progress
4. ยืนยันการใช้ `[]` เป็น Graceful Fallback สำหรับ Snapshot เก่า
5. ยืนยันให้ผูก Cooldown/StatusEffect กับ Gameplay ในขั้นถัดไป
6. ยืนยันว่าไม่เก็บ `playerMaxHp` หรือ calculated stats ใน Data layer

## จุดที่ขอให้ Gemini Review รอบถัดไป

1. ตรวจ semantics ของ `GamePhase.MAIN_MENU` ว่าครอบคลุมหน้าเลือกตัวละคร/เลือกแมพ หรือควรแยก phase เพิ่ม
2. ตรวจว่า `SaveService` ควรเปลี่ยนชื่อหรือแยก `GameFlowService` สำหรับอนุมัติ Phase Transition หรือไม่
3. ออกแบบ Transition Matrix เช่น `RUNNING -> PAUSED_CHEST -> RUNNING` และป้องกัน transition ที่ผิดกติกา
4. ตรวจ flow การ restore `PAUSED_CHEST`/`PAUSED_LEVEL_UP` ว่า Frontend ต้องเปิด UI ใดหลัง Continue

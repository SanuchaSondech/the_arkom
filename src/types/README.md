# 🏷️ Shared Types Layer (`src/types/`)

โฟลเดอร์นี้คือ **ศูนย์กลางมาตรฐานการประกาศประเภทข้อมูล (Types / Interfaces)** ที่ใช้งานร่วมกันในทุกสถาปัตยกรรมของโปรเจกต์ (`front_end`, `back_end`, `data_base`)

---

## 📌 กฎมาตรฐานการใช้งาน

1. **Single Source of Truth:**
   * ประเภทข้อมูลใดก็ตามที่มีการเรียกใช้งานมากกว่า 1 Layer ให้ประกาศไว้ที่โฟลเดอร์นี้เสมอ ป้องกันการประกาศ Type ซ้ำซ้อน
2. **JSDoc Header Comments:**
   * เขียน JSDoc Comment สั้นๆ กระชับเฉพาะที่หัวข้อของแต่ละ Interface/Type อธิบาย **"ความหมาย"** และ **"การนำไปใช้"**
3. **Central Re-export (`index.ts`):**
   * Re-export ทุกหมวดหมู่ไฟล์ใน `index.ts` เพื่อให้ทุกไฟล์ในโปรเจกต์สามารถ Import ไปใช้งานได้สะดวกผ่าน:
     ```typescript
     import { CharacterStats, PermanentSaveData } from 'src/types'
     ```

---

## 📂 โครงสร้างไฟล์ในปัจจุบัน

- 📄 `character.ts` — ประเภทข้อมูลสเตตัสตัวละครและผลลัพธ์การโจมตี (`CharacterStats`, `HitInfo`)
- 📄 `masterData.ts` — ประเภทข้อมูล Master Data ที่โหลดจาก JSON (`ClassMasterData`, `EnemyMasterData` ฯลฯ)
- 📄 `save.ts` — ประเภทข้อมูลระบบเซฟถาวรและออโต้เซฟค้างด่าน (`PermanentSaveData`, `ActiveRunSnapshot` ฯลฯ)
- 📄 `session.ts` — ประเภทข้อมูลการตั้งค่าเริ่มต้นรอบการเล่น (`InitialSessionConfig`)
- 📄 `index.ts` — จุด Re-export ศูนย์รวมสำหรับ Import เข้าใช้งาน

# 📖 Git Workflow คู่มือการทำงานร่วมกันในทีม (The Arkom)

คู่มือฉบับนี้จัดทำขึ้นสำหรับการทำงานร่วมกันระหว่าง **Data/Database, Game Logic และ Art Assets** เพื่อให้โค้ดไม่ชนกันและอัปเดตงานกันได้อย่างราบรื่น

---

## 📌 1. การตรวจสอบสถานะต่างๆ (Status & Verification)

เช็กสถานะโปรเจกต์และกิ่งงาน (Branch) ที่ตัวเองกำลังทำอยู่ได้ตลอดเวลา:

```powershell
# ดูว่าตอนนี้อยู่ branch ไหน มีไฟล์อะไรแก้ไขค้างไว้บ้าง
git status -sb

# ดูชื่อ branch ปัจจุบัน
git branch --show-current

# ดูประวัติ commit ล่าสุด 5 รายการ
git log -n 5 --oneline
```

---

## 🔄 2. การทำ Action ประจำวัน (Daily Routine)

ทำทุกครั้ง**ก่อนเริ่มงานในแต่ละวัน** เพื่ออัปเดตรูปภาพ (Assets) หรือ Logic ใหม่ๆ ที่เพื่อนดันขึ้น `main` เข้ามาใน branch ของเรา

```powershell
# 1. บันทึกงานค้างของตัวเองก่อน (ถ้ามี)
git add .
git commit -m "wip: บันทึกงานค้างก่อนดึง main"

# 2. ดึงอัปเดตล่าสุดจาก main เข้ามาผสมใน branch ปัจจุบันของเรา
git fetch origin main
git merge origin/main
```

> 💡 **ทำไมต้องทำทุกวัน?** เพราะพวกเราแบ่งงานกันทำคนละส่วน (Data / Logic / Assets) การ merge `main` เข้ามาจะไม่กระทบไฟล์ที่เรากำลังทำอยู่ แต่จะทำให้เราได้รูปภาพและฟีเจอร์ใหม่ๆ จากเพื่อนเข้ามาใช้ทันที!

---

## 🌿 3. การสร้างและแยก Branch ตามสายงาน (Branch Strategy)

สร้าง branch แยกตามหน้าที่เพื่อให้ไม่งานปนกัน:

- `main` : โค้ดหลักที่ผ่านการสอบแล้ว ห้ามเขียนตรงนี้โดยไม่จำเป็น
- `plan/soda` : สายงาน Master Data & Database & Core Architecture (คุณ)
- `feature/logic-[name]` : สายงาน Game Logic & Systems (เพื่อน)
- `feature/art-[name]` : สายงาน 2D Vector & Assets (น้อง)

```powershell
# สร้างและสลับไปยัง branch ใหม่ตามงานที่จะทำ
git checkout -b feature/enemy-logic

# สลับกลับไปยัง branch เดิมที่มีอยู่แล้ว
git checkout plan/soda
```

---

## 📤 4. การ Push งานขึ้น Branch ตัวเอง (Save & Backup Work)

เมื่อทำฟีเจอร์เสร็จ หรือต้องการบันทึกงานขึ้น GitHub สำรองไว้:

```powershell
# 1. เช็กไฟล์ที่แก้ไข
git status

# 2. รวมไฟล์ทั้งหมดเข้าสเตจเตรียมบันทึก
git add .

# 3. บันทึกพร้อมข้อความอธิบายงานที่ทำ
git commit -m "feat: อัปเดตข้อมูล Master Data ชุดสกิลนักมวย"

# 4. ดันงานขึ้น GitHub บน branch ของตัวเอง
git push origin <ชื่อ-branch-ตัวเอง>

# ตัวอย่างสำหรับคุณ:
git push origin plan/soda
```

---

## 🔀 5. การรวมงานเข้า `main` (Merge to Main)

ทำเมื่อฟีเจอร์ใน branch ของเราทดสอบแล้วว่าเสร็จสมบูรณ์ และพร้อมรวมเข้ากับโปรเจกต์หลัก:

```powershell
# 1. สลับไปหน้า main และดึงข้อมูลล่าสุด
git checkout main
git pull origin main

# 2. รวมโค้ดจาก branch ของเราเข้า main
git merge plan/soda

# 3. ดัน main ที่รวมงานแล้วขึ้น GitHub
git push origin main

# 4. สลับกลับมาทำงานต่อที่ branch เดิม
git checkout plan/soda
```

---

## 🛡️ กฎเหล็กประจำทีม (Team Rules)

1. **ไม่ทำไฟล์เดียวกันพร้อมกัน:** 
   - Data/Database อยู่ที่ `public/data/` และ `src/classes/`
   - Assets อยู่ที่ `public/assets/`
   - Logic เกมหลักอยู่ที่ `src/scenes/` หรือ `src/systems/`
2. **Commit บ่อยๆ:** เมื่อเขียนฟีเจอร์ย่อยเสร็จหนึ่งอย่าง ให้ commit ไว้ทันที
3. **ถ้าติดปัญหาเรื่องไฟล์ชนกัน (Conflict):** ให้ทักหาเพื่อนหรือให้ AI ช่วยตรวจก่อนกดคำสั่งใดๆ ต่อไป

```

---

## 3. สร้าง Branch สำหรับฟีเจอร์ใหม่

อย่าเขียนโค้ดทับบน `main` โดยตรง ให้สร้าง branch ใหม่ เช่น:

```powershell
git switch -c feature/enemy-ai
```

ดัน Branch ใหม่ขึ้น GitHub ครั้งแรก:
```powershell
git push -u origin feature/enemy-ai
```

---

## 4. แก้โค้ด, ตรวจความถูกต้อง และ Commit

```powershell
# ตรวจการเปลี่ยนแปลง
git status
npm run build

# บันทึกงาน
git add .
git commit -m "feat: add basic enemy AI behavior"
git push
```

---

## 5. รวมงาน (Merge) กลับเข้า main

เมื่อทำฟีเจอร์เสร็จเรียบร้อยและต้องการรวมเข้า `main`:

```powershell
git switch main
git pull origin main
git merge feature/enemy-ai
git push origin main
```

ลบ Branch ที่ใช้งานเสร็จแล้ว (ถ้าต้องการ):
```powershell
git branch -d feature/enemy-ai
```

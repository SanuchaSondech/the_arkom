# Git Workflow สำหรับทำงานร่วมกับเพื่อน (The Arkom)

คู่มือนี้ใช้ `main` เป็น branch หลัก และใช้ branch แยกสำหรับงานแต่ละฟีเจอร์

---

## 1. ตรวจสอบข้อมูลก่อนเริ่ม

```powershell
git status -sb
git branch --show-current
git remote -v
git config user.name
git config user.email
```

ค่าของโปรเจกต์นี้:
- Remote: `https://github.com/SanuchaSondech/the-arkom.git`
- User: `SanuchaSondech`
- Email: `sanucha.son@gmail.com`

---

## 2. ดึงข้อมูลล่าสุดบน main ก่อนเริ่มงานใหม่

```powershell
git switch main
git pull origin main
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

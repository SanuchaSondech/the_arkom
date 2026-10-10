# screens/settings/ (Settings Screen & Audio Overlay)

โฟลเดอร์สำหรับหน้าจอการตั้งค่าเสียงและระบบ ซึ่งรองรับทั้งการเข้าถึงจากเมนูหลัก (Standalone Scene) และการเปิดเป็น Overlay ชั่วคราวจากหน้าต่างพักเกม (Pause Modal)

## 1. บทบาทและหน้าที่ (Responsibilities)
- แสดงแถบสไลเดอร์ปรับระดับเสียงเพลงประกอบ (BGM: 0–100%)
- แสดงแถบสไลเดอร์ปรับระดับเสียงเอฟเฟกต์อาคม (SFX: 0–100%)
- ปุ่มสลับเปิด/ปิดเสียงทั้งหมด (Mute Toggle) พร้อมจดจำค่าระดับเสียงก่อนหน้า
- บันทึกการเปลี่ยนแปลงลง LocalStorage ผ่าน `GameService.updateSettings()` โดยทันที
- ปุ่มย้อนกลับ (Back):
  - หากเปิดจาก Overlay ให้ปิดเฉพาะ SettingsScene
  - หากเปิดจาก Main Menu ให้นำทางกลับสู่ MainMenuScene

## 2. โครงสร้างไฟล์ (File Structure)
- `SettingsScene.ts`: คลาสซีนหลักสำหรับหน้าต่างตั้งค่าเสียง
- `index.ts`: Barrel export สำหรับส่งออกซีน
- `README.md`: เอกสารอธิบายโครงสร้างและหน้าที่ประจำโฟลเดอร์

## 3. กฎเกณฑ์และมาตรฐานโครงการ (Project Standards)
- Centralized Parameters: ขนาด, พิกัด, สี, และแอนิเมชันทั้งหมด ดึงมาจาก `src/front_end/core/parameters/uiParameters.ts` ภายใต้ `UI_PARAMS.SETTINGS`
- Clean Architecture: บันทึกข้อมูลผ่าน `GameService` เท่านั้น ไม่แตะ `data_base` หรือ LocalStorage โดยตรง
- No Emojis: ปราศจากอิโมจิในโค้ด, คอมเมนต์, เอกสาร และข้อความ UI

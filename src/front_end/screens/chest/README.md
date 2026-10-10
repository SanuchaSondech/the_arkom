# screens/chest/ (Chest Reward Modal Overlay)

โฟลเดอร์สำหรับหน้าต่างเปิดหีบสมบัติรับวัตถุมงคล (Boss Chest Reward Modal) ซึ่งเปิดขึ้นแบบ Overlay ทับ RunScene เมื่อปราบบอสประจำ Wave สำเร็จ

## 1. บทบาทและหน้าที่ (Responsibilities)
- แสดงผลหีบสมบัติพร้อมแอนิเมชันเปิดหีบ (Frame 0: หีบปิด -> Frame 1: หีบเปิดเรืองแสง)
- สุ่มดึงไอเทมวัตถุมงคลระดับตำนาน (S) จำนวน 3 ชิ้นผ่าน `ItemService.openChest(ChestType.BOSS)`
- แสดงการ์ดวัตถุมงคล 3 ใบ พร้อมระดับความหายาก, หมวดหมู่ และผลสเตตัสย่อ
- ระบบ Popover แสดงผลคุณสมบัติและสเตตัสโดยละเอียด พร้อมปุ่มยกเลิกและยืนยัน
- เมื่อผู้เล่นกดยืนยัน:
  1. บันทึกไอเทมเข้ากระเป๋าและคำนวณสเตตัสใหม่ผ่าน `ItemService.takeItem(itemId)`
  2. ส่งสัญญาณแจ้งระบบเวฟผ่าน `WaveService.notifyChestResolved()`
  3. สั่งเลื่อน Wave ถัดไปผ่าน `WaveService.advanceWave()`
  4. ปลด Pause ของ RunScene และปิดฉาก ChestModal

## 2. โครงสร้างไฟล์ (File Structure)
- `ChestModal.ts`: ซีน Overlay หลัก จัดการ UI, แอนิเมชัน และการโต้ตอบของผู้เล่น
- `index.ts`: Barrel export สำหรับนำเข้าซีน
- `README.md`: เอกสารอธิบายการทำงานและสถาปัตยกรรมประจำโฟลเดอร์

## 3. กฎเกณฑ์และมาตรฐานโครงการ (Project Standards)
- Centralized Parameters: ค่าคงที่ทางสถิติ, สี, ขนาด, พิกัด และแอนิเมชันทั้งหมด ดึงมาจาก `src/front_end/core/parameters/uiParameters.ts` ภายใต้ `UI_PARAMS.CHEST_MODAL` ปราศจาก Magic Numbers ในโค้ด
- Zero-GC Standard: ใช้งานชั่วคราวขณะเกม Pause และทำลายทิ้งเมื่อปิดโมดอล
- No Emojis: ปราศจากอิโมจิในโค้ด, คอมเมนต์, เอกสาร และข้อความ UI

# screens/result/ (Result Scene - Victory & Game Over)

โฟลเดอร์สำหรับหน้าจอแสดงผลสรุปเมื่อจบเกม (Result Scene) รองรับทั้งกรณีชนะ (Victory) และพ่ายแพ้ (Game Over)

## 1. บทบาทและหน้าที่ (Responsibilities)
- รับพารามิเตอร์ `isWin: boolean` จากผู้เรียก
- สรุปผลและบันทึกเงินสะสมถาวรผ่าน `GameService.endRun(isWin)` พร้อมล้างเซฟชั่วคราว
- แสดงหัวข้อตามผลลัพธ์:
  - ชนะ: "ปราบมารสำเร็จ" กรอบสีทองเรืองรอง
  - แพ้: "วิญญาณดับสูญ" กรอบสีแดงชาด
- แสดงตารางสรุปสถิติ 5 แถว:
  1. จำนวน Wave ที่ฝ่าฟันได้
  2. เลเวลตัวละครที่ทำได้
  3. เงินอาคมที่เก็บได้ในรอบ
  4. เงินโบนัสผลงาน
  5. ยอดเงินสะสมในกระเป๋า (ยอดสุทธิถาวร)
- ปุ่ม "กลับสู่หน้าหลัก": นำทางเข้าสู่ MainMenuScene

## 2. โครงสร้างไฟล์ (File Structure)
- `ResultScene.ts`: คลาสหลักสำหรับหน้าสรุปผลจบเกม
- `index.ts`: Barrel export สำหรับส่งออกซีน
- `README.md`: เอกสารอธิบายโครงสร้างและหน้าที่ประจำโฟลเดอร์

## 3. กฎเกณฑ์และมาตรฐานโครงการ (Project Standards)
- Centralized Parameters: ค่าคงที่ขนาด, พิกัด, สี, และฟอนต์ทั้งหมด ดึงมาจาก `src/front_end/core/parameters/uiParameters.ts` ภายใต้ `UI_PARAMS.RESULT_SCENE`
- Clean Architecture: ให้ Back-End รับผิดชอบการคำนวณเงินโบนัสและการบันทึกลง LocalStorage ผ่าน `GameService.endRun()`
- No Emojis: ปราศจากอิโมจิในโค้ด, คอมเมนต์, เอกสาร และข้อความ UI

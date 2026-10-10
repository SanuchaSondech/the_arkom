# screens/pause/ (Pause Modal Overlay)

โฟลเดอร์สำหรับหน้าต่างพักการเล่นเกม (Pause Modal) ซึ่งแสดงผลแบบ Overlay ซ้อนทับฉากต่อสู้เมื่อผู้เล่นกดปุ่มพักหรือพับหน้าจอ

## 1. บทบาทและหน้าที่ (Responsibilities)
- บันทึก Checkpoint ฉุกเฉินลง LocalStorage ผ่าน `SaveService.createSnapshot()` ทันทีที่เปิดหน้าต่าง
- ดึงข้อมูลสเตตัส สกิล และวัตถุมงคลจาก Back-End ผ่าน `GameService.getPauseInfo()`
- แสดงผลเค้าโครง 3 คอลัมน์:
  - คอลัมน์ที่ 1: สเตตัสละเอียดของผู้เล่น (HP, ATK, DEF พร้อม % ลดดาเมจ, Speed, Crit, Recovery, Luck, บาป/บุญ)
  - คอลัมน์ที่ 2: รายการวิชาอาคมที่ครอบครองพร้อมเลเวล
  - คอลัมน์ที่ 3: รายการวัตถุมงคลที่ครอบครองพร้อมระดับความหายากและเอฟเฟกต์
- ปุ่มควบคุม:
  - "เล่นต่อ (Resume)": ปลด Pause และเล่นต่อใน RunScene
  - "การตั้งค่า (Settings)": เปิดหน้าต่างปรับระดับเสียง SettingsScene
  - "ยอมแพ้ (Surrender)": จบรอบการเล่นผ่าน `GameService.endRun(false)` และนำทางสู่ ResultScene

## 2. โครงสร้างไฟล์ (File Structure)
- `PauseModal.ts`: ซีน Overlay หลักสำหรับหน้าต่างพักเกม
- `index.ts`: Barrel export สำหรับนำเข้าซีน
- `README.md`: เอกสารอธิบายโครงสร้างและหน้าที่ประจำโฟลเดอร์

## 3. กฎเกณฑ์และมาตรฐานโครงการ (Project Standards)
- Centralized Parameters: ค่าคงที่ทางขนาด, พิกัด, สี, และความหนาขอบ ดึงมาจาก `src/front_end/core/parameters/uiParameters.ts` ภายใต้ `UI_PARAMS.PAUSE_MODAL`
- Clean Architecture: ห้ามคำนวณสเตตัสหรือสูตรเอง เรียกผ่าน `GameService` และ `SaveService` เท่านั้น
- No Emojis: ปราศจากอิโมจิในโค้ด, คอมเมนต์, เอกสาร และข้อความ UI

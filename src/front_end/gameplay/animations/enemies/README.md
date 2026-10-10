# gameplay/animations/enemies/

โฟลเดอร์สำหรับจัดการลงทะเบียนแอนิเมชันของศัตรูและบอสทั้งหมดในเกม

## 1. บทบาทและหน้าที่ (Responsibilities)
- ลงทะเบียนแอนิเมชันเข้าสู่ Phaser AnimationManager ประจำโปรเจกต์
- จัดการกริดสไปรต์ชีตของศัตรู:
  - ศัตรูทั่วไป (Minions): Walk, Attack, Death (4 เฟรม)
  - บอสพญาเปรต (`PretAnimation`): Idle, Attack, Skill, Death (12 เฟรม)

## 2. โครงสร้างไฟล์
- `pretAnimation.ts`: คลาสลงทะเบียนแอนิเมชัน 12 เฟรมของบอสพญาเปรต (ID: 6)
- `index.ts`: รวมและส่งออกตัวช่วยสร้างแอนิเมชัน
- `README.md`: เอกสารอธิบายการทำงาน

## 3. กฎเกณฑ์และมาตรฐาน
- Centralized Parameters: ความเร็วเฟรม (FPS), รายการเฟรม (Frames Array) และระยะเวลาการแสดงผล ดึงจาก `ENEMY_PARAMS.ANIMATION` และ `ENEMY_PARAMS.BOSS.ANIMATION` ใน `src/front_end/core/parameters/enemyParameters.ts`
- Zero Magic Numbers: ห้ามระบุหมายเลขเฟรมหรือความเร็วลอยๆ ในฟังก์ชันสร้างแอนิเมชัน

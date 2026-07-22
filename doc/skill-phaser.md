# ⚡ Phaser 3 + TypeScript Performance Optimization Guide
*(ออกแบบเฉพาะสำหรับเกมแนว Survivors-like ที่มี Active Entities หลักพันบนหน้าจอ)*

---

## 1. Object Pooling (การจัดการหน่วยความจำสำหรับ Objects จำนวนมาก)
ในเกมแนว Vampire Survivors / Brotato การสร้าง `new Sprite()` หรือเรียกใช้ `destroy()` บ่อยๆ จะทำให้เกิด **Garbage Collection (GC) Stutter** (อาการเกมกระตุกเป็นระยะ)

### 📌 Best Practices
* **ใช้ `Phaser.GameObjects.Group` ร่วมกับ `classType`**
* ห้ามสั่ง `destroy()` เมื่อศัตรูตายหรือกระสุนออกจากหน้าจอ ให้เปลี่ยนเป็น `setActive(false)` และ `setVisible(false)` แทน
* ดึงวัตถุเก่ากลับมาใช้ใหม่ด้วย `get()`

```typescript
// Example: Bullet Pool in TypeScript
export class BulletPool extends Phaser.GameObjects.Group {
  constructor(scene: Phaser.Scene) {
    super(scene, {
      classType: Bullet,
      maxSize: 1000, // กำหนดจำนวนสูงสุดที่ยอมให้สร้าง
      runChildUpdate: true
    });
  }

  spawn(x: number, y: number, velocityX: number, velocityY: number) {
    const bullet = this.get(x, y) as Bullet;
    if (bullet) {
      bullet.fire(x, y, velocityX, velocityY);
    }
  }
}

export class Bullet extends Phaser.Physics.Arcade.Sprite {
  fire(x: number, y: number, vx: number, vy: number) {
    this.enableBody(true, x, y, true, true); // เปิดใช้งาน Body และ Reset ตำแหน่ง
    this.setVelocity(vx, vy);
  }

  deactivate() {
    this.disableBody(true, true); // ซ่อนภาพและปิด Physics Body (ส่งกลับเข้า Pool)
  }
}
```

---

## 2. Physics & Collision Optimization (ปรับแต่งระบบการชน)
การเช็ค overlap หรือ collide แบบตารางไขว้ (Cross check) กับศัตรู 1,000-2,000 ตัว จะทำให้ FPS ตกอย่างรุนแรง

### 📌 Best Practices
* **ใช้ Arcade Physics:** ห้ามใช้ Matter.js สำหรับเกมที่เน้นจำนวนยูนิตเยอะๆ
* **ปรับขนาด Physics Body ให้เล็ก:** ใช้ `body.setSize()` ให้เล็กลง เพื่อลดพื้นที่คำนวณและลดปัญหาศัตรูเดินติดกันเอง
* **Distance Check (คำนวณระยะห่าง) ก่อนทำ Physics Overlap:**
  * ใช้การคำนวณระยะทางแบบยกกำลังสอง (`Phaser.Math.Distance.BetweenSq()`) ซึ่งเร็วกว่า `Math.sqrt()`
  * คัดกรองเฉพาะศัตรูที่อยู่ในระยะรอบตัว Player ก่อนค่อยส่งไปเช็ค Collision

```typescript
// คำนวณระยะทางแบบไม่ใช้ Square Root (ประหยัดพลังงาน CPU)
const distSq = Phaser.Math.Distance.BetweenSq(player.x, player.y, enemy.x, enemy.y);
const maxDistSq = 600 * 600; // เช็คเฉพาะระยะภายใน 600px

if (distSq < maxDistSq) {
  // ประมวลผล AI หรือการชนเฉพาะศัตรูที่อยู่ใกล้
}
```

---

## 3. Texture Atlases & Batch Rendering (ลด Draw Calls)
การโหลดภาพแยกเป็นไฟล์ PNG เดี่ยวๆ หลายร้อยรูป จะทำให้ GPU ต้องสลับการ Render (High Draw Calls) ส่งผลให้เกมกระตุก

### 📌 Best Practices
* **ใช้ Texture Atlas:** รวม Sprite, Bullet, และ UI ทั้งหมดในเกมเข้าเป็นไฟล์ Atlas เดียว
* เมื่อ Game Objects ใช้ Texture แหล่งเดียวกัน Phaser จะรวมวาดในรอบเดียว (Batch Rendering) ทำให้ FPS นิ่งมากแม้มีวัตถุหลักพันบนจอ

```typescript
// Preload Atlas เพียงครั้งเดียวใน Scene
this.load.atlas('game_assets', 'assets/spritesheet.png', 'assets/spritesheet.json');

// เรียกใช้ frame จาก atlas
const enemy = this.add.sprite(x, y, 'game_assets', 'skeleton_walk_01');
```

---

## 4. Rendering & Display List Optimization
* **Off-screen Culling (ปิดการวาดสิ่งที่อยู่นอกจอ):**

```typescript
// ปิดการวาดวัตถุที่หลุดออกนอกมุมกล้อง
if (!this.cameras.main.worldView.contains(enemy.x, enemy.y)) {
  enemy.setVisible(false);
} else {
  enemy.setVisible(true);
}
```

* **เลี่ยงการใช้ Phaser.GameObjects.Container ซ้อนกันลึกๆ:** Container มีการคำนวณ Transform (Scale/Rotation/Pos) ย้อนหลังหลายชั้น หากแค่ต้องการให้อุปกรณ์หมุนตามตัวละคร ใช้วิธีอัปเดตพิกัดตามกันใน `update()` จะประหยัด Memory กว่า
* **ใช้ TileSprite ทำ Infinite Map:** สร้างพื้นหลังด้วย `add.tileSprite()` แล้วขยับ `tilePositionX` / `tilePositionY` ตามตำแหน่งกล้อง แทนการสร้าง Tilemap ขนาดใหญ่ยักษ์

---

## 5. Garbage Collection & Loop Optimization (ใน update())
❌ **สิ่งที่ไม่ควรรวมไว้ใน update() Loop เด็ดขาด**
* **การสร้าง Array หรือ Object ใหม่ทุกเฟรม:** เช่น `const pos = { x: player.x, y: player.y }` (สร้างขยะให้ GC ทุกๆ 1/60 วินาที)
* **การจัดการกับ DOM หรือ String Concatenation:** เช่น `scoreText.setText('Score: ' + score)` ทุกเฟรม (ควรอัปเดตเฉพาะเมื่อค่า Score เปลี่ยนแปลงจริงเท่านั้น)

### 📌 Example Code Optimization

```typescript
// ❌ BAD: สร้าง Vector2 Object ใหม่ขึ้นมาทุกเฟรม
update() {
  const dir = new Phaser.Math.Vector2(target.x - this.x, target.y - this.y).normalize();
  this.setVelocity(dir.x * 100, dir.y * 100);
}

// ✅ GOOD: Reuse Vector2 ตัวเดิมตลอดเวลา
private tempVec = new Phaser.Math.Vector2();

update() {
  this.tempVec.set(target.x - this.x, target.y - this.y).normalize();
  this.setVelocity(this.tempVec.x * 100, this.tempVec.y * 100);
}
```

---

## 6. Performance Checklist สำหรับ Survivors-like Game
- [ ] เลือกใช้ Arcade Physics (หลีกเลี่ยง Matter.js)
- [ ] ใช้ Object Pool กับ กระสุน, ศัตรู, XP Gem และ VFX พลังโจมตี
- [ ] แพ็ครูปสไปร์ททั้งหมดลง Texture Atlas
- [ ] คำนวณระยะห่างด้วย `Distance.BetweenSq()`
- [ ] Reuse ตัวแปร (Vector, Matrix, Objects) ไม่สร้างใหม่ใน `update()`
- [ ] อัปเดต UI แบบ Event-driven (อัปเดตเมื่อเปลี่ยนค่าเท่านั้น)

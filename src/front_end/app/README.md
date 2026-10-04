# app/ — จุดเริ่มต้นของเกม

ไม่มี logic เกม มีแค่การประกอบ Phaser

## ไฟล์ที่จะมี
- `gameConfig.ts` — Phaser.GameConfig: 1920x1080, Scale.FIT + CENTER_BOTH, physics arcade (gravity 0)
- `sceneKeys.ts` — enum `SceneKey` รวมชื่อ Scene ทุกตัวที่เดียว (ห้ามใช้ string ลอยๆ)
- `sceneRegistry.ts` — array ของ Scene class ที่ส่งเข้า config

## กฎ
- เพิ่ม/ลบ Scene แก้ที่นี่ + `sceneKeys.ts` เท่านั้น
- `src/main.ts` เรียกแค่ `new Phaser.Game(gameConfig)`

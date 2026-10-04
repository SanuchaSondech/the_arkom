# core/audio/

`AudioManager` — เล่น BGM/SFX, อ่านระดับเสียงจาก `GameService.getMenuInfo().settings`
มี API กลาง `playSfx(key)` เพื่อให้ปุ่ม/ฉากไม่เรียก Phaser sound ตรง

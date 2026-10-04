# core/input/

`InputManager` รวม Keyboard (WASD/ลูกศร), Gamepad และ Touch virtual joystick ให้เหลือ "action" เดียว
(เช่น `moveX, moveY, pause`) เพื่อให้ gameplay ไม่ต้องรู้ว่ามาจากอุปกรณ์ไหน

ใช้ออบเจกต์ผลลัพธ์ตัวเดิมซ้ำทุกเฟรม (Zero GC)

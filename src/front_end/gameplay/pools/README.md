# gameplay/pools/

Pre-allocate ตอน create ฉาก; `get()` = setActive(true).setVisible(true), `release()` = setActive(false).setVisible(false)
ห้าม `destroy()` กลางเกม; ถ้าพูลหมดให้ลดคุณภาพ (ข้าม effect) ไม่ใช่สร้างเพิ่มกลางเฟรม

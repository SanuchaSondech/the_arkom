"""
build_hero_spritesheet.py
รวบรวมและสร้าง Spritesheet มาตรฐาน 5 เฟรมของตัวละครผู้เล่น (กล้าหาญ / ยอด) ขนาด 128x128 px ต่อเฟรม
ตาราง 5 ช่องแนวนอน ขนาด 640x128 px (.webp Lossless พื้นหลังโปร่งใส 100%)
ตามกฎและคำสั่ง:
- Index 0: ท่ายืนตรง / การ์ดมวย (Standing / Idle) -> สำหรับแสดงในหน้าเลือกตัวละคร (CharSelectScene)
- Index 1: เดินก้าวซ้ายแบบธรรมชาติ (Natural Walk Step 1) -> ฝ่าเท้าวางราบกับพื้น เข่างอรองรับน้ำหนัก
- Index 2: เดินก้าวขวาแบบธรรมชาติ (Natural Walk Step 2) -> สลับก้าวขาราบพื้น ย่างก้าวลื่นไหล ไม่มีอาการขาเกร็งเป็นตะคริว
- Index 3: ท่าโจมตี / ต่อย (Attack Punch) -> หมัดตรงทรงพลังพร้อมไอหมัดยันต์สีฟ้าคราม
- Index 4: ท่าโดนโจมตี / เจ็บ (Hurt / Damage) -> ชะงักถอยหลัง
"""

import os
import glob
import numpy as np
from PIL import Image
from scipy.ndimage import label

def clean_frame(img):
    """ล้างพื้นเขียว ล้าง Green Spill และปรับขอบดำให้อยู่ในโทนถ่านมาตรฐาน [15, 15, 18]"""
    arr = np.array(img, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_bg = (g > 150) & (b < 80) & (g > r + 35)
    arr[:, :, 3] = np.where(is_bg, 0, 255)

    fg, fr, fb = arr[:, :, 1], arr[:, :, 0], arr[:, :, 2]
    spill = (arr[:, :, 3] > 0) & (fg > fr + 10) & (fg > fb + 10)
    arr[spill, 3] = 0

    dark = (arr[:, :, 3] > 0) & (fr < 35) & (fg < 35) & (fb < 35)
    arr[dark, 0] = 15
    arr[dark, 1] = 15
    arr[dark, 2] = 18

    c = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGBA")
    bbox = c.getbbox()
    return c.crop(bbox) if bbox else c

def keep_largest_component(arr):
    """เก็บเฉพาะชิ้นส่วนตัวละครหลัก ลบเศษขยะพิกเซลหรืออวัยวะที่หลุดจากเฟรมอื่น 100%"""
    alpha = arr[:, :, 3] > 0
    labeled, num = label(alpha)
    if num == 0:
        return arr
    counts = np.bincount(labeled.flat)
    largest_idx = np.argmax(counts[1:]) + 1
    arr[labeled != largest_idx, 3] = 0
    return arr

def build_hero_spritesheet():
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"

    # Frame 0: ท่ายืนตรงการ์ดมวย (สำหรับหน้าเลือกตัวละคร)
    char_dir = r"C:\MyGame\Arkom1\public\assets\characters"
    f0 = Image.open(os.path.join(char_dir, "yod.webp")).crop((0, 0, 128, 128))

    # Frame 1: เดินก้าวซ้ายแบบธรรมชาติ (เท้าหน้าราบพื้น เข่ายืดหยุ่น ไม่แข็งทื่อ)
    im1 = Image.open(os.path.join(brain_dir, "klahan_step_left_matched_1789916030522.jpg")).convert("RGBA")
    c1 = clean_frame(im1)

    # Frame 2: เดินก้าวขวาแบบธรรมชาติ
    im2_strip = Image.open(os.path.join(brain_dir, "klahan_smooth_walk_1789915995342.jpg")).convert("RGBA")
    arr2 = np.array(im2_strip)
    r, g, b = arr2[:, :, 0], arr2[:, :, 1], arr2[:, :, 2]
    is_bg2 = (g > 150) & (b < 80) & (g > r + 35)
    w2, h2 = im2_strip.size
    col_counts2 = np.sum(~is_bg2, axis=0)
    gap = min(range(int(0.40 * w2), int(0.60 * w2)), key=lambda x: col_counts2[x])
    sub2 = im2_strip.crop((gap, 0, w2, h2))
    c2 = clean_frame(sub2)

    # Frame 3 (ชกหมัดยันต์) & Frame 4 (เจ็บ/ชะงัก) จาก Action Strip ที่สะอาดสมบูรณ์
    strip_files = glob.glob(os.path.join(brain_dir, "klahan_action_strip*.jpg"))
    latest_strip = max(strip_files, key=os.path.getmtime)
    img_strip = Image.open(latest_strip).convert("RGBA")
    arr = np.array(img_strip, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_bg = (g > 150) & (b < 80) & (g > r + 35)

    # Frame 3: ชกหมัดยันต์
    punch = arr[:, 660:1100].copy()
    p_is_bg = is_bg[:, 660:1100].copy()
    for x in range(0, 690 - 660):
        p_is_bg[640:, x] = True
    for x in range(1040 - 660, 1100 - 660):
        p_is_bg[380:, x] = True
    punch[p_is_bg, 3] = 0
    punch_clean_arr = clean_frame(Image.fromarray(punch.astype(np.uint8)))
    punch_clean_arr = keep_largest_component(np.array(punch_clean_arr))
    im_p = Image.fromarray(punch_clean_arr.astype(np.uint8), mode="RGBA")
    c3 = im_p.crop(im_p.getbbox())

    # Frame 4: เจ็บ / ชะงัก
    hurt = arr[:, 1000:].copy()
    h_is_bg = is_bg[:, 1000:].copy()
    for x in range(0, 1070 - 1000):
        h_is_bg[:380, x] = True
    hurt[h_is_bg, 3] = 0
    hurt_clean_arr = clean_frame(Image.fromarray(hurt.astype(np.uint8)))
    hurt_clean_arr = keep_largest_component(np.array(hurt_clean_arr))
    im_h = Image.fromarray(hurt_clean_arr.astype(np.uint8), mode="RGBA")
    c4 = im_h.crop(im_h.getbbox())

    target_h = 116
    baseline_y = 122

    def to_128(img, is_punch=False):
        cw, ch = img.size
        if is_punch:
            # รักษาอัตราส่วนของท่าย่อตัว
            scale = target_h / 665.0
            new_w = int(round(cw * scale))
            new_h = int(round(ch * scale))
        else:
            scale = target_h / ch
            new_w = int(round(cw * scale))
            new_h = target_h
        scaled = img.resize((new_w, new_h), resample=Image.Resampling.NEAREST)
        c128 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        pos_x = (128 - new_w) // 2
        pos_y = baseline_y - new_h
        c128.paste(scaled, (pos_x, pos_y))
        return c128

    f1 = to_128(c1)
    f2 = to_128(c2)
    f3 = to_128(c3, is_punch=True)
    f4 = to_128(c4, is_punch=False)

    frames = [f0, f1, f2, f3, f4]

    # รวมเป็น Spritesheet ขนาด 640x128 px
    sheet640 = Image.new("RGBA", (640, 128), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet640.paste(f, (i * 128, 0))

    # Isolated Neighbor Filter ล้างเศษพิกเซลลอย
    final_arr = np.array(sheet640)
    alpha = final_arr[:, :, 3] > 0
    cleaned = final_arr.copy()
    for y in range(1, 127):
        for x in range(1, 639):
            if alpha[y, x]:
                neighbors = np.sum(alpha[y-1:y+2, x-1:x+2]) - 1
                if neighbors <= 1:
                    cleaned[y, x, 3] = 0

    final_img = Image.fromarray(cleaned, mode="RGBA")

    klahan_dest = os.path.join(char_dir, "klahan.webp")
    yod_dest = os.path.join(char_dir, "yod.webp")

    final_img.save(klahan_dest, "WEBP", lossless=True)
    final_img.save(yod_dest, "WEBP", lossless=True)
    print(f"🎉 อัปเดต Spritesheet ตัวละครแบบเดินธรรมชาติ (ไร้อาการเกร็ง/ตะคริว):")
    print(f"   - {klahan_dest}")
    print(f"   - {yod_dest}")

if __name__ == "__main__":
    build_hero_spritesheet()

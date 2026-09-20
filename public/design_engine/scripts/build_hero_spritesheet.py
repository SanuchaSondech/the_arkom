"""
build_hero_spritesheet.py
รวบรวมและสร้าง Spritesheet มาตรฐาน 5 เฟรมของตัวละครผู้เล่น (กล้าหาญ / ยอด) ขนาด 128x128 px ต่อเฟรม
ตาราง 5 ช่องแนวนอน ขนาด 640x128 px (.webp Lossless พื้นหลังโปร่งใส 100%)
ตามกฎและคำสั่ง:
- Index 0: ท่ายืนตรง / การ์ดมวย (Standing / Idle) -> สำหรับแสดงในหน้าเลือกตัวละคร (CharSelectScene)
- Index 1: เดินก้าวซ้าย (Walk Step 1) -> สลับก้าวขากว้าง ลำตัวเอี้ยวทิ้งน้ำหนัก แขนแกว่งสมจริง
- Index 2: เดินก้าวขวา (Walk Step 2) -> สลับก้าวขาอีกข้าง แขนแกว่งสวนทาง ลูปเดิน 2 เฟรมสมบูรณ์
- Index 3: ท่าโจมตี / ต่อย (Attack Punch) -> หมัดตรงทรงพลังพร้อมไอหมัดยันต์สีฟ้าคราม
- Index 4: ท่าโดนโจมตี / เจ็บ (Hurt / Damage) -> ชะงักถอยหลัง
"""

import os
import glob
import numpy as np
from PIL import Image
from scipy.ndimage import label

def clean_spill_and_dark(arr):
    """ล้างขอบเขียว (Green Spill) และปรับเส้นขอบดำให้อยู่ในโทนถ่านมาตรฐาน [15, 15, 18]"""
    fg, fr, fb = arr[:, :, 1], arr[:, :, 0], arr[:, :, 2]
    spill = (arr[:, :, 3] > 0) & (fg > fr + 10) & (fg > fb + 10)
    arr[spill, 3] = 0
    dark = (arr[:, :, 3] > 0) & (fr < 35) & (fg < 35) & (fb < 35)
    arr[dark, 0] = 15
    arr[dark, 1] = 15
    arr[dark, 2] = 18
    return arr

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

    # Frame 0: ท่ายืนตรงจากการ์ดมวยดั้งเดิม (สำหรับหน้าเลือกตัวละคร)
    f0 = Image.open(r"C:\MyGame\Arkom1\public\assets\characters\yod.webp").convert("RGBA")

    # โหลดแถบ Action Strip ที่มี 4 ท่าใหม่
    strip_files = glob.glob(os.path.join(brain_dir, "klahan_action_strip*.jpg"))
    latest_strip = max(strip_files, key=os.path.getmtime)
    img_strip = Image.open(latest_strip).convert("RGBA")
    arr = np.array(img_strip, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_bg = (g > 150) & (b < 80) & (g > r + 35)

    # 1. Pose 1: เดินก้าวซ้าย (Walk 1)
    w1 = arr[:, :336].copy()
    w1[is_bg[:, :336], 3] = 0
    w1 = clean_spill_and_dark(w1)
    w1 = keep_largest_component(w1)
    im_w1 = Image.fromarray(w1.astype(np.uint8), mode="RGBA")
    crop_w1 = im_w1.crop(im_w1.getbbox())

    # 2. Pose 2: เดินก้าวขวา (Walk 2)
    w2 = arr[:, 336:750].copy()
    w2_is_bg = is_bg[:, 336:750].copy()
    for x in range(660 - 336, 750 - 336):
        w2_is_bg[:640, x] = True
    w2[w2_is_bg, 3] = 0
    w2 = clean_spill_and_dark(w2)
    w2 = keep_largest_component(w2)
    im_w2 = Image.fromarray(w2.astype(np.uint8), mode="RGBA")
    crop_w2 = im_w2.crop(im_w2.getbbox())

    # 3. Pose 3: ชกหมัดยันต์ (Attack Punch)
    punch = arr[:, 660:1100].copy()
    p_is_bg = is_bg[:, 660:1100].copy()
    for x in range(0, 690 - 660):
        p_is_bg[640:, x] = True
    for x in range(1040 - 660, 1100 - 660):
        p_is_bg[380:, x] = True
    punch[p_is_bg, 3] = 0
    punch = clean_spill_and_dark(punch)
    punch = keep_largest_component(punch)
    im_p = Image.fromarray(punch.astype(np.uint8), mode="RGBA")
    crop_p = im_p.crop(im_p.getbbox())

    # 4. Pose 4: เจ็บ / ชะงัก (Hurt Recoil)
    hurt = arr[:, 1000:].copy()
    h_is_bg = is_bg[:, 1000:].copy()
    for x in range(0, 1070 - 1000):
        h_is_bg[:380, x] = True
    hurt[h_is_bg, 3] = 0
    hurt = clean_spill_and_dark(hurt)
    hurt = keep_largest_component(hurt)
    im_h = Image.fromarray(hurt.astype(np.uint8), mode="RGBA")
    crop_h = im_h.crop(im_h.getbbox())

    # สเกลเทียบความสูงตัวละครยืน (116 พิกเซล, Baseline Y = 122)
    scale = 116.0 / 665.0
    baseline_y = 122

    def to_128_frame(crop_img):
        cw, ch = crop_img.size
        new_h = int(round(ch * scale))
        new_w = int(round(cw * scale))
        scaled = crop_img.resize((new_w, new_h), resample=Image.Resampling.NEAREST)
        c128 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        pos_x = (128 - new_w) // 2
        pos_y = baseline_y - new_h
        c128.paste(scaled, (pos_x, pos_y))
        return c128

    f1 = to_128_frame(crop_w1)
    f2 = to_128_frame(crop_w2)
    f3 = to_128_frame(crop_p)
    f4 = to_128_frame(crop_h)

    frames = [f0, f1, f2, f3, f4]

    # รวมเป็น Spritesheet ขนาด 640x128 px
    sheet640 = Image.new("RGBA", (640, 128), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet640.paste(f, (i * 128, 0))

    # กวาดขจัดพิกเซลลอยเดี่ยวแบบ Isolated Neighbor Filter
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

    # บันทึกทั้ง klahan.webp และ yod.webp เพื่อรองรับทุกการอ้างอิง
    char_dir = r"C:\MyGame\Arkom1\public\assets\characters"
    klahan_dest = os.path.join(char_dir, "klahan.webp")
    yod_dest = os.path.join(char_dir, "yod.webp")

    final_img.save(klahan_dest, "WEBP", lossless=True)
    final_img.save(yod_dest, "WEBP", lossless=True)
    print(f"🎉 สร้าง Spritesheet สำเร็จ:")
    print(f"   - {klahan_dest} (640x128 px, 5 เฟรม)")
    print(f"   - {yod_dest} (640x128 px, 5 เฟรม)")

if __name__ == "__main__":
    build_hero_spritesheet()

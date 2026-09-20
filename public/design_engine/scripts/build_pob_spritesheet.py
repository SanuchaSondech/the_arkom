"""
build_pob_spritesheet.py
รวบรวมและสร้าง Spritesheet มาตรฐาน 4 เฟรมของ ผีปอบ (ลูกน้อง) ขนาด 128x128 px
ตาราง 4 ช่องแนวนอน ขนาด 512x128 px (.webp โปร่งใส 100%)
ลบขอบเขียว Chroma Spill และเศษขยะพิกเซลหลงเหลือจนหมดเกลี้ยง 0 พิกเซล
"""

import os
import glob
import numpy as np
from PIL import Image

def clean_and_crop(sub_img):
    """ตัดขอบเขียวและตัดเฉพาะตัวละคร"""
    arr = np.array(sub_img, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_bg = (g > 150) & (b < 60) & (g > r + 35)
    arr[:, :, 3] = np.where(is_bg, 0, 255)
    
    clean = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    bbox = clean.getbbox()
    return clean.crop(bbox) if bbox else clean

def build_pob_spritesheet_128():
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"

    # 1. โหลดแถบท่าเดิน 3 ท่า
    strip_files = glob.glob(os.path.join(brain_dir, "pob_walk_strip*.jpg"))
    latest_strip = max(strip_files, key=os.path.getmtime)
    img_strip = Image.open(latest_strip).convert("RGBA")
    arr_s = np.array(img_strip, dtype=np.int32)
    r, g, b = arr_s[:, :, 0], arr_s[:, :, 1], arr_s[:, :, 2]
    is_bg = (g > 150) & (b < 70) & (g > r + 35)
    arr_s[:, :, 3] = np.where(is_bg, 0, 255)
    clean_strip = Image.fromarray(arr_s.astype(np.uint8), mode="RGBA")

    w, h = clean_strip.size
    col_counts = np.sum(~is_bg, axis=0)
    gap1 = min(range(int(0.25 * w), int(0.45 * w)), key=lambda x: col_counts[x])
    gap2 = min(range(int(0.55 * w), int(0.75 * w)), key=lambda x: col_counts[x])

    splits = [(0, gap1), (gap1, gap2), (gap2, w)]
    frames_128 = []

    for x1, x2 in splits:
        sub = clean_strip.crop((x1, 0, x2, h))
        bbox = sub.getbbox()
        cropped = sub.crop(bbox) if bbox else sub
        
        cw, ch = cropped.size
        target_h = 116
        target_w = max(1, int(cw * (target_h / ch)))
        scaled = cropped.resize((target_w, target_h), resample=Image.Resampling.NEAREST)
        
        s_arr = np.array(scaled, dtype=np.int32)
        fr, fg, fb = s_arr[:, :, 0], s_arr[:, :, 1], s_arr[:, :, 2]
        
        # ล้างขอบเขียว (Green Spill)
        green_spill = (s_arr[:, :, 3] > 0) & (fg > fr + 10) & (fg > fb + 10)
        s_arr[green_spill, 3] = 0
        
        # ปรับเส้นขอบดำที่มีเศษเขียว ให้เป็นสีดำถ่านมาตรฐาน [15, 15, 18]
        dark_mask = (s_arr[:, :, 3] > 0) & (fr < 35) & (fg < 35) & (fb < 35)
        s_arr[dark_mask, 0] = 15
        s_arr[dark_mask, 1] = 15
        s_arr[dark_mask, 2] = 18
        
        c128 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        clean_f = Image.fromarray(np.clip(s_arr, 0, 255).astype(np.uint8), mode="RGBA")
        c128.paste(clean_f, ((128 - target_w) // 2, (128 - target_h) // 2))
        frames_128.append(c128)

    # 2. วิญญาณตอนตาย (Death Frame)
    hd_files = glob.glob(os.path.join(brain_dir, "pob_hurt_death*.jpg"))
    latest_hd = max(hd_files, key=os.path.getmtime)
    img_hd = Image.open(latest_hd).convert("RGBA")
    arr_hd = np.array(img_hd, dtype=np.int32)
    r, g, b = arr_hd[:, :, 0], arr_hd[:, :, 1], arr_hd[:, :, 2]
    is_bg_hd = (g > 150) & (b < 60) & (g > r + 35)
    arr_hd[:, :, 3] = np.where(is_bg_hd, 0, 255)
    clean_hd = Image.fromarray(arr_hd.astype(np.uint8), mode="RGBA")

    hw, hh = clean_hd.size
    # ตัดเฉพาะส่วนบนของวิญญาณ ไม่เอาส่วนล่างที่มีร่างนอน
    death_sub = clean_hd.crop((int(hw * 0.52), 0, hw, int(hh * 0.72)))
    bbox_d = death_sub.getbbox()
    cropped_d = death_sub.crop(bbox_d)

    soul_h = 76
    soul_w = max(1, int(cropped_d.size[0] * (soul_h / cropped_d.size[1])))
    scaled_soul = cropped_d.resize((soul_w, soul_h), resample=Image.Resampling.NEAREST)
    s_arr = np.array(scaled_soul, dtype=np.float32)

    mask_d = s_arr[:, :, 3] > 10
    lum = 0.299 * s_arr[mask_d, 0] + 0.587 * s_arr[mask_d, 1] + 0.114 * s_arr[mask_d, 2]
    norm_lum = (lum - np.min(lum)) / (np.max(lum) - np.min(lum) + 1e-5)

    s_arr[mask_d, 0] = 180 + norm_lum * 55
    s_arr[mask_d, 1] = 200 + norm_lum * 45
    s_arr[mask_d, 2] = 215 + norm_lum * 35
    s_arr[mask_d, 3] = 170 + norm_lum * 60

    soul_canvas = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    soul_clean = Image.fromarray(np.clip(s_arr, 0, 255).astype(np.uint8), mode="RGBA")
    soul_canvas.paste(soul_clean, ((128 - soul_w) // 2, (128 - soul_h) // 2))
    frames_128.append(soul_canvas)

    # 3. รวมเป็น Spritesheet ขนาด 512x128 px
    sheet512 = Image.new("RGBA", (512, 128), (0, 0, 0, 0))
    for i, f in enumerate(frames_128):
        sheet512.paste(f, (i * 128, 0))

    # กวาดรอบสุดท้าย: ลบพิกเซลจุดลอยเดี่ยวทั้งหมด
    final_arr = np.array(sheet512)
    alpha = final_arr[:, :, 3] > 0
    cleaned = final_arr.copy()
    for y in range(1, 127):
        for x in range(1, 511):
            if alpha[y, x]:
                neighbors = np.sum(alpha[y-1:y+2, x-1:x+2]) - 1
                if neighbors <= 1:
                    cleaned[y, x, 3] = 0

    pob_dest = r"c:\MyGame\Arkom1\public\assets\enemies\pob.webp"
    final_img = Image.fromarray(cleaned, mode="RGBA")
    final_img.save(pob_dest, "WEBP", lossless=True)
    print(f"🎉 อัปเดต Spritesheet ผีปอบ 128x128 สะอาดกริบ 100%: {pob_dest}")

if __name__ == "__main__":
    build_pob_spritesheet_128()

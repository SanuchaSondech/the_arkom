"""
build_pob_spritesheet.py
รวบรวมและสร้าง Spritesheet มาตรฐาน 4 เฟรมของ ผีปอบ (ลูกน้อง) ขนาด 128x128 px
ตาราง 4 ช่องแนวนอน ขนาด 512x128 px (.webp โปร่งใส 100%)
ตามกฎใหม่:
- เฟรม 0: เดินก้าวซ้าย (Walk 1)
- เฟรม 1: เดินก้าวขวา (Walk 2)
- เฟรม 2: ท่าตี / ตะปบเหยื่อ (Attack)
- เฟรม 3: วิญญาณหลุดลอย (Death Soul)
"""

import os
import glob
import numpy as np
from PIL import Image
from scipy.ndimage import label

def clean_frame(img, threshold=35):
    """ตัดพื้นเขียว ล้าง Green Spill และปรับขอบเข้ม"""
    arr = np.array(img, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_bg = (g > 150) & (b < 70) & (g > r + threshold)
    arr[:, :, 3] = np.where(is_bg, 0, 255)
    
    # ล้างขอบเขียว (Green Spill)
    fg, fr, fb = arr[:, :, 1], arr[:, :, 0], arr[:, :, 2]
    spill = (arr[:, :, 3] > 0) & (fg > fr + 10) & (fg > fb + 10)
    arr[spill, 3] = 0
    
    # ปรับเส้นขอบดำที่มีเศษเขียว ให้เป็นสีดำถ่านมาตรฐาน [15, 15, 18]
    dark = (arr[:, :, 3] > 0) & (fr < 35) & (fg < 35) & (fb < 35)
    arr[dark, 0] = 15
    arr[dark, 1] = 15
    arr[dark, 2] = 18
    
    c = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGBA")
    bbox = c.getbbox()
    return c.crop(bbox) if bbox else c

def remove_small_components(img, min_size=35):
    """ลบเศษขยะพิกเซลหรือเส้นสโตรกลอยแยกเดี่ยว"""
    arr = np.array(img)
    alpha = arr[:, :, 3] > 0
    labeled, num_features = label(alpha)
    counts = np.bincount(labeled.flat)
    cleaned_arr = arr.copy()
    for i in range(1, num_features + 1):
        if counts[i] < min_size:
            cleaned_arr[labeled == i] = 0
    return Image.fromarray(cleaned_arr)

def build_pob_spritesheet_128():
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"

    # 1. แอนิเมชันเดิน 2 เฟรม (Walk 1 ก้าวซ้าย, Walk 2 ก้าวขวา)
    strip_files = glob.glob(os.path.join(brain_dir, "pob_walk_strip*.jpg"))
    latest_strip = max(strip_files, key=os.path.getmtime)
    walk_img = Image.open(latest_strip).convert("RGBA")
    arr_w = np.array(walk_img)
    r, g, b = arr_w[:, :, 0], arr_w[:, :, 1], arr_w[:, :, 2]
    is_bg = (g > 150) & (b < 70) & (g > r + 35)
    col_counts = np.sum(~is_bg, axis=0)
    w, h = walk_img.size
    gap1 = min(range(int(0.25 * w), int(0.45 * w)), key=lambda x: col_counts[x])
    gap2 = min(range(int(0.55 * w), int(0.75 * w)), key=lambda x: col_counts[x])

    p0 = clean_frame(walk_img.crop((0, 0, gap1, h)))
    p1 = clean_frame(walk_img.crop((gap1, 0, gap2, h)))

    # 2. ท่าตี / ตะปบเหยื่อ (Attack Frame)
    att_files = glob.glob(os.path.join(brain_dir, "pob_attack_pose*.jpg"))
    latest_att = max(att_files, key=os.path.getmtime)
    att_img = Image.open(latest_att).convert("RGBA")
    p_att = clean_frame(att_img)

    # 3. วิญญาณตอนตาย (Death Frame)
    hd_files = glob.glob(os.path.join(brain_dir, "pob_hurt_death*.jpg"))
    latest_hd = max(hd_files, key=os.path.getmtime)
    img_hd = Image.open(latest_hd).convert("RGBA")
    arr_hd = np.array(img_hd, dtype=np.int32)
    r, g, b = arr_hd[:, :, 0], arr_hd[:, :, 1], arr_hd[:, :, 2]
    is_bg_hd = (g > 150) & (b < 60) & (g > r + 35)
    arr_hd[:, :, 3] = np.where(is_bg_hd, 0, 255)
    clean_hd = Image.fromarray(arr_hd.astype(np.uint8), mode="RGBA")
    hw, hh = clean_hd.size
    death_sub = clean_hd.crop((int(hw * 0.52), 0, hw, int(hh * 0.72)))
    bbox_d = death_sub.getbbox()
    cropped_d = death_sub.crop(bbox_d)

    target_ground_y = 122
    target_h = 114

    frames = []

    # Frame 0: Walk 1 (ก้าวซ้าย)
    w0 = int(p0.size[0] * (target_h / p0.size[1]))
    s0 = p0.resize((w0, target_h), resample=Image.Resampling.NEAREST)
    c0 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    c0.paste(s0, ((128 - w0) // 2, target_ground_y - target_h))
    frames.append(c0)

    # Frame 1: Walk 2 (ก้าวขวา)
    w1 = int(p1.size[0] * (target_h / p1.size[1]))
    s1 = p1.resize((w1, target_h), resample=Image.Resampling.NEAREST)
    c1 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    c1.paste(s1, ((128 - w1) // 2, target_ground_y - target_h))
    frames.append(c1)

    # Frame 2: Attack (ท่าตี/ตะปบเหยื่อ)
    w_att = int(p_att.size[0] * (target_h / p_att.size[1]))
    s_att = p_att.resize((w_att, target_h), resample=Image.Resampling.NEAREST)
    c_att = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    c_att.paste(s_att, ((128 - w_att) // 2, target_ground_y - target_h))
    c_att_clean = remove_small_components(c_att, min_size=35)
    frames.append(c_att_clean)

    # Frame 3: Death (วิญญาณหลุดลอย สีขาวนวลโปร่งแสง)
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
    frames.append(soul_canvas)

    # 4. รวมเข้าเป็น Spritesheet ขนาด 512x128 px
    sheet512 = Image.new("RGBA", (512, 128), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet512.paste(f, (i * 128, 0))

    # กวาดขจัดพิกเซลลอยเดี่ยวแบบ Isolated Neighbor Filter
    final_arr = np.array(sheet512)
    alpha = final_arr[:, :, 3] > 0
    cleaned = final_arr.copy()
    for y in range(1, 127):
        for x in range(1, 511):
            if alpha[y, x]:
                neighbors = np.sum(alpha[y-1:y+2, x-1:x+2]) - 1
                if neighbors <= 1:
                    cleaned[y, x, 3] = 0

    pob_dest = r"C:\MyGame\Arkom1\public\assets\enemies\pob.webp"
    final_img = Image.fromarray(cleaned, mode="RGBA")
    final_img.save(pob_dest, "WEBP", lossless=True)
    print(f"🎉 อัปเดต Spritesheet ผีปอบ 4 เฟรม (เดิน 2f, ตี 1f, ตาย 1f) ขนาด 512x128 px: {pob_dest}")

if __name__ == "__main__":
    build_pob_spritesheet_128()

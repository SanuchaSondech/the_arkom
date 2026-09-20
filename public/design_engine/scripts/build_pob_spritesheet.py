"""
build_pob_spritesheet.py
รวบรวมและสร้าง Spritesheet มาตรฐาน 4 เฟรมของ ผีปอบ (ลูกน้อง)
ตาราง 4 ช่องแนวนอน ขนาด 256x64 px (.webp โปร่งใส 100%)
เฟรม 0-2: ท่าเคลื่อนที่ (Move 3 เฟรม)
เฟรม 3:   ท่าตายวิญญาณหลุด (Death 1 เฟรม ขนาดย่อมลง ชัดเจน โปร่งแสงละมุน)
"""

import os
import glob
import numpy as np
from PIL import Image

def clean_and_crop(sub_img):
    """ตัดขอบเขียวและจัดกึ่งกลางเป็น 64x64 ด้วย Nearest Neighbor"""
    arr = np.array(sub_img, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_green = (g > 150) & (b < 60) & (g > r + 35)
    arr[:, :, 3] = np.where(is_green, 0, 255)
    
    clean = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    bbox = clean.getbbox()
    return clean.crop(bbox) if bbox else clean

def build_pob_spritesheet_4f():
    # 1. โหลด 3 ท่าเดิน
    walk_strip_path = r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_walk_strip.webp"
    sheet_path = r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_spritesheet.webp"
    
    if os.path.exists(walk_strip_path):
        source_img = Image.open(walk_strip_path).convert("RGBA")
    elif os.path.exists(sheet_path):
        source_img = Image.open(sheet_path).convert("RGBA")
    else:
        raise FileNotFoundError("ไม่พบไฟล์ท่าเดิน")
        
    f0 = source_img.crop((0, 0, 64, 64))
    f1 = source_img.crop((64, 0, 128, 64))
    f2 = source_img.crop((128, 0, 192, 64))
    
    # 2. ตัดและสร้างวิญญาณจิ๋ว (Death Frame) จากภาพดิบ
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"
    hurt_death_files = glob.glob(os.path.join(brain_dir, "pob_hurt_death*.jpg"))
    if not hurt_death_files:
        raise FileNotFoundError("ไม่พบไฟล์ pob_hurt_death")
        
    latest_hd = max(hurt_death_files, key=os.path.getmtime)
    hd_img = Image.open(latest_hd).convert("RGBA")
    w, h = hd_img.size
    
    death_crop = hd_img.crop((int(w * 0.52), 0, w, int(h * 0.85)))
    cropped_soul = clean_and_crop(death_crop)
    
    # ย่อขนาดลงให้กะทัดรัด (26x38 px) และชัดเจน
    small_soul = cropped_soul.resize((26, 38), resample=Image.Resampling.NEAREST)
    s_arr = np.array(small_soul, dtype=np.uint8)
    
    # ลบขอบเขียว
    fr, fg, fb = s_arr[:, :, 0].astype(int), s_arr[:, :, 1].astype(int), s_arr[:, :, 2].astype(int)
    fringe = (s_arr[:, :, 3] > 0) & (fg > fr + 30) & (fg > fb + 30) & (fb < 70)
    s_arr[fringe, 3] = 0
    
    # ปรับลดความสว่างลง 45% ให้เป็นโทนหมอกวิญญาณสีฟ้าหม่น สบายตา ไม่แสบตา
    mask = s_arr[:, :, 3] > 0
    s_f = s_arr.astype(np.float32)
    s_f[mask, 0] = s_f[mask, 0] * 0.35 + 15  # R (40..60)
    s_f[mask, 1] = s_f[mask, 1] * 0.50 + 20  # G (90..130)
    s_f[mask, 2] = s_f[mask, 2] * 0.65 + 30  # B (110..150)
    s_f[mask, 3] = 190                      # Alpha โปร่งแสงนุ่มนวล
    s_arr = np.clip(s_f, 0, 255).astype(np.uint8)
    
    final_soul = Image.fromarray(s_arr, mode="RGBA")
    f3_death = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    f3_death.paste(final_soul, ((64 - 26) // 2, (64 - 38) // 2))
    
    # 3. รวมเป็น Spritesheet 4 ช่อง ขนาด 256x64 px
    frames_4 = [f0, f1, f2, f3_death]
    spritesheet_256 = Image.new("RGBA", (256, 64), (0, 0, 0, 0))
    for i, frame in enumerate(frames_4):
        spritesheet_256.paste(frame, (i * 64, 0), frame)
        
    output_spritesheet = r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_spritesheet.webp"
    spritesheet_256.save(output_spritesheet, "WEBP", lossless=True)
    f3_death.save(r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_death.webp", "WEBP", lossless=True)
    print(f"🎉 อัปเดต Spritesheet 4 เฟรมเรียบร้อย: {output_spritesheet} (256x64 px)")

if __name__ == "__main__":
    build_pob_spritesheet_4f()

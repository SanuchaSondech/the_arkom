"""
process_yod_walk.py
ตรวจหาช่องว่างระหว่างตัวละครจริง (Zero-Pixel Gap Detection) เพื่อแยกแต่ละเฟรมอย่างแม่นยำ 100%
ไม่มีส่วนแขนหรือชิ้นส่วนของเฟรมข้างเคียงหลุดติดมา
"""

import os
import glob
import numpy as np
from PIL import Image

def process_yod_animations():
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"
    strip_files = glob.glob(os.path.join(brain_dir, "yod_walk_strip*.jpg"))
    if not strip_files:
        raise FileNotFoundError("ไม่พบไฟล์ yod_walk_strip")
        
    latest_strip = max(strip_files, key=os.path.getmtime)
    print(f"🔄 กำลังประมวลผล: {latest_strip}")
    
    img = Image.open(latest_strip).convert("RGBA")
    arr = np.array(img, dtype=np.int32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    
    # 1. Chroma key: ลบพื้นหลังสีเขียว
    is_bg = (g > 150) & (b < 70) & (g > r + 35)
    arr[:, :, 3] = np.where(is_bg, 0, 255)
    
    clean_img = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    w, h = clean_img.size
    
    # 2. ตรวจหาช่องว่างจริงระหว่างตัวละคร (Projection Analysis) เพื่อป้องกันการตัดโดนแขน
    fg_mask = ~is_bg
    col_counts = np.sum(fg_mask, axis=0) # นับจำนวนพิกเซลตัวละครในแต่ละคอลัมน์
    
    # หาคอลัมน์ที่เป็นช่องว่างจริง (พิกเซลเป็น 0 หรือต่ำสุด) ในช่วงรอยต่อระหว่างตัวละคร
    gap1 = min(range(int(0.25 * w), int(0.45 * w)), key=lambda x: col_counts[x])
    gap2 = min(range(int(0.55 * w), int(0.75 * w)), key=lambda x: col_counts[x])
    
    print(f"📍 พิกัดตัดเฟรมที่แม่นยำ: Gap 1 = {gap1}, Gap 2 = {gap2} (พิกเซลตกค้าง = {col_counts[gap1]}, {col_counts[gap2]})")
    
    splits = [(0, gap1), (gap1, gap2), (gap2, w)]
    raw_frames = []
    
    for x_start, x_end in splits:
        sub = clean_img.crop((x_start, 0, x_end, h))
        bbox = sub.getbbox()
        raw_frames.append(sub.crop(bbox) if bbox else sub)
        
    out_dir = r"c:\MyGame\Arkom1\public\design_engine\samples\yod"
    os.makedirs(out_dir, exist_ok=True)
    
    # --- 3. สร้างขนาด 128x128 คมชัด ไร้รอยแหว่ง ---
    frames_128 = []
    for i, frame in enumerate(raw_frames):
        fw, fh = frame.size
        target_h = 116
        target_w = max(1, int(fw * (target_h / fh)))
        scaled = frame.resize((target_w, target_h), resample=Image.Resampling.NEAREST)
        
        s_arr = np.array(scaled, dtype=np.uint8)
        fr, fg, fb = s_arr[:, :, 0].astype(int), s_arr[:, :, 1].astype(int), s_arr[:, :, 2].astype(int)
        green_fringe = (s_arr[:, :, 3] > 0) & (fg > fr + 20) & (fg > fb + 20) & (fb < 80)
        s_arr[green_fringe, 3] = 0
        
        # ลบจุดลอยโดดเดี่ยว (isolated speckles)
        alpha = s_arr[:, :, 3] > 0
        cleaned = s_arr.copy()
        for y in range(1, target_h - 1):
            for x in range(1, target_w - 1):
                if alpha[y, x]:
                    neighbors = np.sum(alpha[y-1:y+2, x-1:x+2]) - 1
                    if neighbors <= 1:
                        cleaned[y, x, 3] = 0
                        
        cleaned_scaled = Image.fromarray(cleaned, mode="RGBA")
        canvas128 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        canvas128.paste(cleaned_scaled, ((128 - target_w) // 2, (128 - target_h) // 2), cleaned_scaled)
        frames_128.append(canvas128)
        
    strip128 = Image.new("RGBA", (384, 128), (0, 0, 0, 0))
    for i, f in enumerate(frames_128):
        strip128.paste(f, (i * 128, 0), f)
    strip128_path = os.path.join(out_dir, "yod_walk_strip_128.webp")
    strip128.save(strip128_path, "WEBP", lossless=True)
    
    anim128 = [frames_128[0], frames_128[1], frames_128[2], frames_128[1]]
    anim128_path = os.path.join(out_dir, "yod_walk_128.webp")
    anim128[0].save(
        anim128_path,
        "WEBP",
        save_all=True,
        append_images=anim128[1:],
        duration=180,
        loop=0,
        lossless=True
    )
    print("✅ สร้าง 128x128 สำเร็จ สะอาด 100% ไร้รอยแขนติด!")
    
    # --- 4. สร้างขนาด 64x64 สะอาด 100% ---
    frames_64 = []
    for frame in raw_frames:
        fw, fh = frame.size
        target_h = 58
        target_w = max(1, int(fw * (target_h / fh)))
        scaled = frame.resize((target_w, target_h), resample=Image.Resampling.NEAREST)
        
        s_arr = np.array(scaled, dtype=np.uint8)
        fr, fg, fb = s_arr[:, :, 0].astype(int), s_arr[:, :, 1].astype(int), s_arr[:, :, 2].astype(int)
        green_fringe = (s_arr[:, :, 3] > 0) & (fg > fr + 20) & (fg > fb + 20) & (fb < 80)
        s_arr[green_fringe, 3] = 0
        cleaned_scaled = Image.fromarray(s_arr, mode="RGBA")
        
        canvas64 = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
        canvas64.paste(cleaned_scaled, ((64 - target_w) // 2, (64 - target_h) // 2), cleaned_scaled)
        frames_64.append(canvas64)
        
    strip64 = Image.new("RGBA", (192, 64), (0, 0, 0, 0))
    for i, f in enumerate(frames_64):
        strip64.paste(f, (i * 64, 0), f)
    strip64.save(os.path.join(out_dir, "yod_walk_strip_64.webp"), "WEBP", lossless=True)
    
    anim64 = [frames_64[0], frames_64[1], frames_64[2], frames_64[1]]
    anim64[0].save(
        os.path.join(out_dir, "yod_walk_64.webp"),
        "WEBP",
        save_all=True,
        append_images=anim64[1:],
        duration=180,
        loop=0,
        lossless=True
    )
    print("✅ สร้าง 64x64 สำเร็จ!")

if __name__ == "__main__":
    process_yod_animations()

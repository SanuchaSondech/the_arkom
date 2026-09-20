"""
process_yod_walk.py
สร้างภาพแอนิเมชันท่าเดินของ "ยอด" ทั้งสองขนาด (64x64 และ 128x128)
เพื่อนำมาเปิดเทียบความคมชัดและการมองเห็นแบบเคียงข้างกัน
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
    
    # 1. Chroma key: green background removal
    is_bg = (g > 150) & (b < 70) & (g > r + 35)
    arr[:, :, 3] = np.where(is_bg, 0, 255)
    
    clean_img = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    w, h = clean_img.size
    frame_w = w // 3
    
    raw_frames = []
    for i in range(3):
        box = (i * frame_w, 0, (i + 1) * frame_w, h)
        sub = clean_img.crop(box)
        bbox = sub.getbbox()
        raw_frames.append(sub.crop(bbox) if bbox else sub)
        
    out_dir = r"c:\MyGame\Arkom1\public\design_engine\samples\yod"
    os.makedirs(out_dir, exist_ok=True)
    
    # --- 2. ผลิตขนาด 64x64 (Spritesheet 192x64 + Animated WebP) ---
    frames_64 = []
    for frame in raw_frames:
        fw, fh = frame.size
        # scale to ~58px height to leave 3px padding
        target_h = 58
        target_w = max(1, int(fw * (target_h / fh)))
        scaled = frame.resize((target_w, target_h), resample=Image.Resampling.NEAREST)
        
        # Clean green fringe
        s_arr = np.array(scaled, dtype=np.uint8)
        fr, fg, fb = s_arr[:, :, 0].astype(int), s_arr[:, :, 1].astype(int), s_arr[:, :, 2].astype(int)
        fringe = (s_arr[:, :, 3] > 0) & (fg > fr + 20) & (fg > fb + 20) & (fb < 80)
        s_arr[fringe, 3] = 0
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
    print("✅ สร้างแอนิเมชัน 64x64 สำเร็จ!")
    
    # --- 3. ผลิตขนาด 128x128 (Spritesheet 384x128 + Animated WebP) ---
    frames_128 = []
    for frame in raw_frames:
        fw, fh = frame.size
        target_h = 116
        target_w = max(1, int(fw * (target_h / fh)))
        scaled = frame.resize((target_w, target_h), resample=Image.Resampling.NEAREST)
        
        s_arr = np.array(scaled, dtype=np.uint8)
        fr, fg, fb = s_arr[:, :, 0].astype(int), s_arr[:, :, 1].astype(int), s_arr[:, :, 2].astype(int)
        fringe = (s_arr[:, :, 3] > 0) & (fg > fr + 20) & (fg > fb + 20) & (fb < 80)
        s_arr[fringe, 3] = 0
        cleaned_scaled = Image.fromarray(s_arr, mode="RGBA")
        
        canvas128 = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        canvas128.paste(cleaned_scaled, ((128 - target_w) // 2, (128 - target_h) // 2), cleaned_scaled)
        frames_128.append(canvas128)
        
    strip128 = Image.new("RGBA", (384, 128), (0, 0, 0, 0))
    for i, f in enumerate(frames_128):
        strip128.paste(f, (i * 128, 0), f)
    strip128.save(os.path.join(out_dir, "yod_walk_strip_128.webp"), "WEBP", lossless=True)
    
    anim128 = [frames_128[0], frames_128[1], frames_128[2], frames_128[1]]
    anim128[0].save(
        os.path.join(out_dir, "yod_walk_128.webp"),
        "WEBP",
        save_all=True,
        append_images=anim128[1:],
        duration=180,
        loop=0,
        lossless=True
    )
    print("✅ สร้างแอนิเมชัน 128x128 สำเร็จ!")

if __name__ == "__main__":
    process_yod_animations()

"""
process_approach_a.py
แปลงภาพ AI Sprite Strip (3 ท่าในภาพเดียว)
ตัดพื้นหลังเขียว -> แยก 3 เฟรม -> ย่อเป็น 64x64 -> สร้าง Spritesheet (192x64) และ Animated WebP
"""

import os
import glob
import numpy as np
from PIL import Image

def process_ai_strip_to_spritesheet(input_path, output_strip_path, output_anim_path):
    print(f"🔄 กำลังประมวลผล Approach A: {input_path}")
    img = Image.open(input_path).convert("RGBA")
    arr = np.array(img, dtype=np.int32)
    
    # 1. ตัด Chroma Key สีเขียว
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_green = (g > 150) & (g > r + 30) & (g > b + 30)
    arr[:, :, 3] = np.where(is_green, 0, 255)
    
    clean_img = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    width, height = clean_img.size
    
    # 2. แบ่งภาพตามแนวนอนออกเป็น 3 ส่วนเท่าๆ กัน
    frame_w = width // 3
    frames_64 = []
    
    for i in range(3):
        box = (i * frame_w, 0, (i + 1) * frame_w, height)
        sub_img = clean_img.crop(box)
        
        # ตัดขอบว่างรอบตัวละครในแต่ละช่อง
        bbox = sub_img.getbbox()
        if bbox:
            cropped = sub_img.crop(bbox)
        else:
            cropped = sub_img
            
        # จัดกึ่งกลางบน Canvas สี่เหลี่ยมจัตุรัสก่อนย่อ
        cw, ch = cropped.size
        max_dim = max(cw, ch)
        sq = Image.new("RGBA", (max_dim, max_dim), (0, 0, 0, 0))
        sq.paste(cropped, ((max_dim - cw) // 2, (max_dim - ch) // 2), cropped)
        
        # ย่อเป็น 64x64 ด้วย Nearest Neighbor
        f64 = sq.resize((64, 64), resample=Image.Resampling.NEAREST)
        
        # ลบเศษขอบเขียวหลงเหลือ และจุดลอยเดี่ยว (Stray Speckles)
        f_arr = np.array(f64, dtype=np.uint8)
        fr, fg, fb = f_arr[:, :, 0].astype(int), f_arr[:, :, 1].astype(int), f_arr[:, :, 2].astype(int)
        green_fringe = (f_arr[:, :, 3] > 0) & (fg > fr + 15) & (fg > fb + 15)
        f_arr[green_fringe, 3] = 0
        
        # กำจัดจุดลอยเดี่ยว (ไม่มีเพื่อนบ้านใน 8 ทิศทาง)
        cleaned = f_arr.copy()
        alpha = f_arr[:, :, 3] > 0
        for y in range(64):
            for x in range(64):
                if alpha[y, x]:
                    y_min, y_max = max(0, y-1), min(64, y+2)
                    x_min, x_max = max(0, x-1), min(64, x+2)
                    if np.sum(alpha[y_min:y_max, x_min:x_max]) <= 2: # มีเพื่อนบ้านแค่ 1 จุดหรือไม่มีเลย
                        cleaned[y, x, 3] = 0
        f_arr = cleaned
        
        frames_64.append(Image.fromarray(f_arr, mode="RGBA"))
        
    # 3. ประกอบเป็น Spritesheet ตาราง 192x64 (3 เฟรมแนวนอน)
    spritesheet = Image.new("RGBA", (192, 64), (0, 0, 0, 0))
    for i, f in enumerate(frames_64):
        spritesheet.paste(f, (i * 64, 0), f)
        
    os.makedirs(os.path.dirname(output_strip_path), exist_ok=True)
    spritesheet.save(output_strip_path, "WEBP", lossless=True)
    print(f"✅ บันทึก Spritesheet (Approach A): {output_strip_path} (192x64 px)")
    
    # 4. สร้างภาพเคลื่อนไหว Animated WebP (ลูป Ping-Pong: 0 -> 1 -> 2 -> 1)
    ping_pong_frames = [frames_64[0], frames_64[1], frames_64[2], frames_64[1]]
    ping_pong_frames[0].save(
        output_anim_path,
        "WEBP",
        save_all=True,
        append_images=ping_pong_frames[1:],
        duration=180,  # 180ms ต่อเฟรม
        loop=0,        # เล่นวนไม่จำกัด
        lossless=True
    )
    print(f"✅ บันทึกภาพเคลื่อนไหว (Approach A): {output_anim_path}")

if __name__ == "__main__":
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"
    strip_files = glob.glob(os.path.join(brain_dir, "pob_walk_strip*.jpg"))
    if strip_files:
        latest = max(strip_files, key=os.path.getmtime)
        out_strip = r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_walk_strip.webp"
        out_anim = r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_walk.webp"
        process_ai_strip_to_spritesheet(latest, out_strip, out_anim)
    else:
        print("❌ ไม่พบไฟล์ภาพ sprite strip")

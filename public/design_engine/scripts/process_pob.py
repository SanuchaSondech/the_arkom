"""
process_pob.py
สคริปต์แปลงภาพ Concept ผีปอบ เข้าสู่ระบบ PixelMatrix 64x64
ตัดพื้นหลัง Chroma Key (สีเขียว) ให้โปร่งใส 100%
และ Export เป็น .webp ขนาด 64x64 พิกเซล สำหรับนำไปใช้ใน Phaser
"""

import os
import numpy as np
from PIL import Image

def process_pob_to_64x64_webp(input_img_path, output_webp_path):
    print(f"🔄 กำลังประมวลผลภาพ: {input_img_path}")
    img = Image.open(input_img_path).convert("RGBA")
    
    # 1. ครอปเฉพาะส่วนตัวละคร (Bounding Box) หากมีขอบเหลือ
    # ตรวจสอบสีเขียวพื้นหลัง: เขียวเด่นชัด (G สูงกว่า R และ B มาก)
    arr = np.array(img, dtype=np.int32)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    
    # เงื่อนไขสีเขียวฉาก: G > 160 และ G > R + 40 และ G > B + 40
    is_green_bg = (g > 150) & (g > r + 30) & (g > b + 30)
    
    # กำหนด alpha ให้พื้นหลังสีเขียวเป็น 0 (โปร่งใส)
    arr[:, :, 3] = np.where(is_green_bg, 0, 255)
    
    # แปลงกลับเป็น Image
    alpha_img = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    
    # ตัดขอบว่างส่วนเกิน (Crop Bounding Box)
    bbox = alpha_img.getbbox()
    if bbox:
        # เพิ่ม padding เล็กน้อยเพื่อให้รูปทรงสมดุล
        cropped = alpha_img.crop(bbox)
    else:
        cropped = alpha_img
        
    # วางลงบน Canvas สี่เหลี่ยมจัตุรัสก่อนย่อ เพื่อรักษาสัดส่วน (Aspect Ratio 1:1)
    w, h = cropped.size
    max_dim = max(w, h)
    square_canvas = Image.new("RGBA", (max_dim, max_dim), (0, 0, 0, 0))
    offset_x = (max_dim - w) // 2
    offset_y = (max_dim - h) // 2
    square_canvas.paste(cropped, (offset_x, offset_y), cropped)
    
    # 2. ย่อขนาดเป็น 64x64 พิกเซล ด้วย Resampling.NEAREST (คงความคมชัดแบบ Pixel Art 100%)
    pixel_art_64 = square_canvas.resize((64, 64), resample=Image.Resampling.NEAREST)
    
    # 3. Clean-up Matrix: กำจัดขอบเขียวและ Green Spill อย่างละเอียด
    final_arr = np.array(pixel_art_64, dtype=np.uint8)
    fg_mask = final_arr[:, :, 3] > 0
    fr, fg, fb = final_arr[:, :, 0].astype(int), final_arr[:, :, 1].astype(int), final_arr[:, :, 2].astype(int)
    
    # เงื่อนไขกำจัดขอบเขียว: จุดที่มีค่าสีเขียวเด่นกว่าแดงและน้ำเงิน
    is_green_fringe = fg_mask & (fg > fr + 15) & (fg > fb + 15)
    final_arr[is_green_fringe, 3] = 0
    
    # หรือถ้าขอบโปร่งใสติดเขียวอ่อน ให้ลด alpha เป็น 0
    weak_green = fg_mask & (fg > 100) & (fg > fr) & (fg > fb) & (final_arr[:, :, 3] < 200)
    final_arr[weak_green, 3] = 0
    
    # 4. บันทึกผลลัพธ์เป็น WebP (Lossless, Transparent) เท่านั้น
    os.makedirs(os.path.dirname(os.path.abspath(output_webp_path)), exist_ok=True)
    result_img = Image.fromarray(final_arr, mode="RGBA")
    result_img.save(output_webp_path, "WEBP", lossless=True)
    
    print(f"✅ สร้างไฟล์สำเร็จ:")
    print(f"   - WebP: {output_webp_path} ({result_img.size[0]}x{result_img.size[1]} px)")
    return output_webp_path

if __name__ == "__main__":
    import glob
    # ค้นหาภาพ concept ล่าสุดใน brain artifact
    brain_dir = r"C:\Users\sanucha\.gemini\antigravity\brain\5482297f-a3a7-4802-a7c8-1d7de25fee98"
    concept_files = glob.glob(os.path.join(brain_dir, "phi_pob_concept*.jpg"))
    if concept_files:
        latest_concept = max(concept_files, key=os.path.getmtime)
        output_webp = r"c:\MyGame\Arkom1\public\design_engine\samples\pob\pob_64x64.webp"
        process_pob_to_64x64_webp(latest_concept, output_webp)
    else:
        print("❌ ไม่พบไฟล์ภาพ concept")

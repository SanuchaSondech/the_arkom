"""
Pixel Matrix Engine (Engine สำหรับสร้างและประมวลผล Pixel Art ขนาด 64x64)
รองรับการจัดการ Pixel Matrix (RGBA), การวาดทรงเรขาคณิต, การแปลงภาพ AI, 
และการ Export เป็น .webp / .png พื้นหลังโปร่งใส 100%
"""

import os
import numpy as np
from PIL import Image


class PixelMatrix:
    def __init__(self, width=64, height=64):
        self.width = width
        self.height = height
        # Matrix 64x64 เก็บค่า [R, G, B, A] ตั้งต้นเป็นโปร่งใสทั้งหมด (Alpha = 0)
        self.matrix = np.zeros((height, width, 4), dtype=np.uint8)

    def set_pixel(self, x, y, rgba):
        """กำหนดสี RGBA ในพิกเซล (x, y)"""
        if 0 <= x < self.width and 0 <= y < self.height:
            self.matrix[y, x] = np.array(rgba, dtype=np.uint8)

    def get_pixel(self, x, y):
        """ดึงค่า RGBA จากพิกเซล (x, y)"""
        if 0 <= x < self.width and 0 <= y < self.height:
            return tuple(self.matrix[y, x])
        return (0, 0, 0, 0)

    def fill_rect(self, x, y, w, h, rgba):
        """วาดกล่องสี่เหลี่ยมพิกเซล"""
        x_end = min(self.width, x + w)
        y_end = min(self.height, y + h)
        if x < x_end and y < y_end:
            self.matrix[max(0, y):y_end, max(0, x):x_end] = np.array(rgba, dtype=np.uint8)

    def fill_circle(self, cx, cy, radius, rgba):
        """วาดวงกลมพิกเซล"""
        color = np.array(rgba, dtype=np.uint8)
        for dy in range(-radius, radius + 1):
            for dx in range(-radius, radius + 1):
                if dx * dx + dy * dy <= radius * radius:
                    px, py = cx + dx, cy + dy
                    if 0 <= px < self.width and 0 <= py < self.height:
                        self.matrix[py, px] = color

    def add_outline(self, outline_rgba=(20, 20, 25, 255)):
        """สร้างเส้นขอบรอบตัวละครโดยอัตโนมัติ (Outline) สไตล์ Pixel Art คลาสสิก"""
        outline = np.array(outline_rgba, dtype=np.uint8)
        new_matrix = self.matrix.copy()
        for y in range(self.height):
            for x in range(self.width):
                # ถ้าจุดนี้โปร่งใส แต่อยู่ติดกับจุดที่มีสี ให้เติมเป็นเส้นขอบ
                if self.matrix[y, x, 3] == 0:
                    has_neighbor = False
                    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < self.height and 0 <= nx < self.width:
                            if self.matrix[ny, nx, 3] > 0 and not np.array_equal(self.matrix[ny, nx], outline):
                                has_neighbor = True
                                break
                    if has_neighbor:
                        new_matrix[y, x] = outline
        self.matrix = new_matrix

    def export_webp(self, output_path, lossless=True):
        """บันทึก Matrix เป็นไฟล์ .webp คมชัดแบบ Lossless พร้อมพื้นหลังโปร่งใส"""
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        img = Image.fromarray(self.matrix, mode="RGBA")
        img.save(output_path, "WEBP", lossless=lossless)
        print(f"🎉 บันทึกสำเร็จ: {output_path} ({self.width}x{self.height} px, WebP)")

    def export_png(self, output_path):
        """บันทึกเป็นไฟล์ .png"""
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        img = Image.fromarray(self.matrix, mode="RGBA")
        img.save(output_path, "PNG")
        print(f"🎉 บันทึกสำเร็จ: {output_path} ({self.width}x{self.height} px, PNG)")

    @classmethod
    def from_image_file(cls, input_image_path, target_size=(64, 64), remove_chroma=None, tolerance=30):
        """
        แปลงภาพใด ๆ (เช่น ภาพจาก AI) เข้าสู่ PixelMatrix ขนาดเป้าหมาย (เช่น 64x64)
        โดยใช้ Nearest Neighbor เพื่อรักษาความคมของพิกเซล และสามารถตัดพื้นหลังสีทึบได้
        """
        raw_img = Image.open(input_image_path).convert("RGBA")
        # ย่อด้วย Nearest Neighbor ป้องกันภาพเบลอ
        pixel_img = raw_img.resize(target_size, resample=Image.Resampling.NEAREST)
        arr = np.array(pixel_img, dtype=np.uint8)

        # ตัด Chroma Key (ถ้ามีสีพื้นหลังที่ต้องการลบ)
        if remove_chroma is not None:
            cr, cg, cb = remove_chroma[:3]
            diff = np.abs(arr[:, :, 0].astype(int) - cr) + \
                   np.abs(arr[:, :, 1].astype(int) - cg) + \
                   np.abs(arr[:, :, 2].astype(int) - cb)
            mask = diff <= tolerance
            arr[mask, 3] = 0

        inst = cls(width=target_size[0], height=target_size[1])
        inst.matrix = arr
        return inst

import io
from PIL import Image

# โค้ด SVG ผีปอบ (Pop Ghost) สไตล์ 2D Vector ขอบหนา น่ารัก ไม่สยอง เล่นได้ทุกเพศทุกวัย (Brotato Style)
pop_ghost_svg_code = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <!-- Body Outline & Fill (ตัวผีปอบสีเขียวคล้ำทรงหลังค่อม) -->
  <path d="M 30 75 C 20 65, 20 40, 35 25 C 50 10, 75 20, 80 40 C 85 60, 75 75, 65 80 C 50 85, 40 85, 30 75 Z" 
        fill="#3A5A40" stroke="#101D13" stroke-width="5" stroke-linejoin="round"/>
  
  <!-- Ear Left (หูแหลมซ้าย) -->
  <path d="M 28 35 C 15 30, 18 20, 30 25 Z" fill="#3A5A40" stroke="#101D13" stroke-width="4"/>
  
  <!-- Big Cute Monster Eyes (ตากลมโตสไตล์การ์ตูน ไม่สยอง) -->
  <circle cx="42" cy="38" r="11" fill="#FFFFFF" stroke="#101D13" stroke-width="4"/>
  <circle cx="65" cy="40" r="13" fill="#FFFFFF" stroke="#101D13" stroke-width="4"/>
  
  <!-- Pupils (ตาดำคิ้วท์ๆ จ้องแบบงงๆ) -->
  <circle cx="44" cy="39" r="5" fill="#101D13"/>
  <circle cx="63" cy="41" r="6" fill="#101D13"/>
  <!-- Eye Highlights (จุดประกายตา) -->
  <circle cx="42" cy="37" r="2" fill="#FFFFFF"/>
  <circle cx="61" cy="39" r="2.5" fill="#FFFFFF"/>

  <!-- Mouth & Funny Tooth (ปากยิ้มตลกๆ มีเขี้ยวโผล่เล็กน้อย) -->
  <path d="M 38 58 Q 52 70 70 56" fill="none" stroke="#101D13" stroke-width="5" stroke-linecap="round"/>
  <!-- Cute Fang (เขี้ยวเล็กล่าง) -->
  <polygon points="46,59 50,59 48,65" fill="#FFFFFF" stroke="#101D13" stroke-width="2"/>
  <polygon points="58,58 62,58 60,64" fill="#FFFFFF" stroke="#101D13" stroke-width="2"/>

  <!-- Thai Loincloth / โจงกระเบนเก่าขาดๆ สีน้ำตาลป่าช้า -->
  <path d="M 28 70 C 35 68, 65 68, 72 70 L 68 88 C 50 92, 40 90, 32 88 Z" 
        fill="#5C4033" stroke="#101D13" stroke-width="4" stroke-linejoin="round"/>

  <!-- Claw Hands (มือตะปบสไตล์ปอบแบบน่ารัก) -->
  <path d="M 22 52 Q 10 50 18 62 Q 26 58 26 52 Z" fill="#3A5A40" stroke="#101D13" stroke-width="3"/>
  <path d="M 78 54 Q 90 52 82 64 Q 74 60 74 54 Z" fill="#3A5A40" stroke="#101D13" stroke-width="3"/>
</svg>"""

def save_svg_file(svg_code: str, output_path: str):
    """บันทึกโค้ด SVG ลงไฟล์"""
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(svg_code)
    print(f"📄 บันทึกไฟล์ SVG ต้นฉบับสำเร็จ: {output_path}")

def convert_png_to_webp(input_png_path: str, output_webp_path: str, size: tuple[int, int]):
    """แปลงรูปภาพ PNG เป็น WebP ความละเอียดสูงสำหรับใช้งานใน Phaser"""
    img = Image.open(input_png_path)
    img = img.resize(size, Image.Resampling.LANCZOS)
    img.save(output_webp_path, "WEBP", quality=100)
    print(f"✅ สร้างไฟล์ WebP สำเร็จ: {output_webp_path} ({size[0]}x{size[1]}px)")

if __name__ == "__main__":
    svg_filename = "c:/MyGame/Arkom1/python/pop_ghost.svg"
    save_svg_file(pop_ghost_svg_code, svg_filename)

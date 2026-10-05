"""
pack_spritesheets.py — Tool for assembling multi-frame sprite folders into unified index.webp Spritesheets

Folder Structure Example:
  public/assets/characters/Klahan/
    ├── stand_0.png, stand_1.png
    ├── walk_0.png, walk_1.png
    └── index.webp (Generated 2x2 Grid)
"""

import os
import glob
from PIL import Image

def pack_character_folder(char_dir: str):
    """Packs a character folder (4 frames: 2 idle, 2 walk) into a 2x2 grid index.webp."""
    files = [
        ['stand_0.png', 'stand_1.png'],
        ['walk_0.png', 'walk_1.png']
    ]
    
    # Check if all 4 files exist
    all_exist = all(os.path.exists(os.path.join(char_dir, f)) for row in files for f in row)
    if not all_exist:
        # Fallback: take first 4 png files found
        pngs = sorted([f for f in os.listdir(char_dir) if f.endswith('.png') and f != 'index.webp'])
        if len(pngs) < 2:
            return
        # Pad to 4
        while len(pngs) < 4:
            pngs.append(pngs[-1])
        files = [
            [pngs[0], pngs[1]],
            [pngs[2], pngs[3]]
        ]

    # Open first image to get target size (default 1080x1080)
    img0 = Image.open(os.path.join(char_dir, files[0][0]))
    fw, fh = img0.size
    
    sheet = Image.new('RGBA', (fw * 2, fh * 2), (0, 0, 0, 0))
    for r in range(2):
        for c in range(2):
            img_path = os.path.join(char_dir, files[r][c])
            img = Image.open(img_path)
            if img.size != (fw, fh):
                img = img.resize((fw, fh), Image.Resampling.LANCZOS)
            sheet.paste(img, (c * fw, r * fh))
            
    out_path = os.path.join(char_dir, 'index.webp')
    sheet.save(out_path, 'WEBP', lossless=True)
    print(f"✅ Generated {out_path} ({sheet.size[0]}x{sheet.size[1]} px)")

def pack_all():
    base_chars = os.path.join('public', 'assets', 'characters')
    if os.path.exists(base_chars):
        for char_name in os.listdir(base_chars):
            p = os.path.join(base_chars, char_name)
            if os.path.isdir(p):
                pack_character_folder(p)

if __name__ == '__main__':
    pack_all()

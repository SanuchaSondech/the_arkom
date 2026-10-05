"""
pack_spritesheets.py — Tool for assembling multi-frame sprite folders into unified index.webp Spritesheets

Standard Matrix:
  Rows (i) = 2
  Cols (j) = 3
  Total Canvas = 3240 x 2160 px (with 1080x1080 per frame)
  Row 0: Stand_0, Stand_1, (0, 2: Empty/Transparent) -> Frames 0, 1, 2
  Row 1: Walk_0, Walk_1, Walk_2                      -> Frames 3, 4, 5
"""

import os
from PIL import Image

def find_file(folder: str, name_variants: list) -> str | None:
    for f in os.listdir(folder):
        for v in name_variants:
            if f.lower() == v.lower():
                return os.path.join(folder, f)
    return None

def pack_character_folder(char_dir: str):
    """Packs a character folder (Idle: 2 frames, Walk: 3 frames) into a 2x3 grid index.webp."""
    grid_layout = [
        [['stand_0.png', 'Stand_0.png'], ['stand_1.png', 'Stand_1.png'], None],
        [['walk_0.png', 'Walk_0.png'], ['walk_1.png', 'Walk_1.png'], ['walk_2.png', 'Walk_2.png']]
    ]

    # Find first existing frame to determine frame width & height
    first_path = find_file(char_dir, ['stand_0.png', 'Stand_0.png', 'walk_0.png', 'Walk_0.png'])
    if not first_path:
        print(f"⚠️ No character frames found in {char_dir}")
        return

    img0 = Image.open(first_path)
    fw, fh = img0.size

    cols = 3
    rows = 2
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    for r in range(rows):
        for c in range(cols):
            variants = grid_layout[r][c]
            if variants is None:
                # Slot (0, 2) is deliberately transparent/empty
                continue
            file_path = find_file(char_dir, variants)
            if file_path and os.path.exists(file_path):
                img = Image.open(file_path)
                if img.size != (fw, fh):
                    img = img.resize((fw, fh), Image.Resampling.LANCZOS)
                sheet.paste(img, (c * fw, r * fh))
            else:
                print(f"⚠️ Warning: Missing frame {variants} in {char_dir}")

    out_path = os.path.join(char_dir, 'index.webp')
    if os.path.exists(out_path):
        os.remove(out_path)
    sheet.save(out_path, 'WEBP', lossless=True)
    print(f"✅ Generated {out_path} ({sheet.size[0]}x{sheet.size[1]} px, 2x3 Grid, frame: {fw}x{fh} px)")

def pack_all():
    base_chars = os.path.join('public', 'assets', 'characters')
    if os.path.exists(base_chars):
        for char_name in os.listdir(base_chars):
            p = os.path.join(base_chars, char_name)
            if os.path.isdir(p):
                pack_character_folder(p)

if __name__ == '__main__':
    pack_all()

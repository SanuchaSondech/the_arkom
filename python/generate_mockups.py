#!/usr/bin/env python3
"""
Generate SVG Mockups for Arkom Game Assets according to DESIGN_RULES.md & request.md
All multi-frame spritesheets use 1080x1080 px per cell so Phaser can slice them seamlessly.
"""

import os
from pathlib import Path

BASE_DIR = Path("public/assets/mockups")

def ensure_dir(path: Path):
    path.mkdir(parents=True, exist_ok=True)

def create_minion_svg(name_th: str, name_en: str, color_primary: str, color_accent: str, output_path: Path):
    """
    Creates a 2x2 grid (2160x2160 px), each frame 1080x1080 px:
    Row 0: Frame 0 (Walk 0), Frame 1 (Walk 1)
    Row 1: Frame 2 (Attack), Frame 3 (Death)
    """
    ensure_dir(output_path.parent)
    
    # 4 cell positions (col, row)
    cells = [
        (0, 0, "WALK 0 (ก้าวซ้าย)", "leg_left"),
        (1, 0, "WALK 1 (ก้าวขวา)", "leg_right"),
        (0, 1, "ATTACK (เงื้อจ้วง)", "attack_pose"),
        (1, 1, "DEATH (สลายวิญญาณ)", "death_pose"),
    ]
    
    frames_svg = []
    for col, row, label, pose in cells:
        cx = col * 1080 + 540
        cy = row * 1080 + 540
        x0 = col * 1080
        y0 = row * 1080
        
        # Frame box
        box = f'<rect x="{x0+10}" y="{y0+10}" width="1060" height="1060" rx="30" fill="none" stroke="{color_accent}" stroke-width="4" stroke-dasharray="16,12" opacity="0.4"/>'
        
        # Label
        text = f'''
        <text x="{cx}" y="{y0 + 100}" font-family="Arial, sans-serif" font-size="44" font-weight="bold" fill="{color_accent}" text-anchor="middle" letter-spacing="2">
            {name_en.upper()} — {label}
        </text>
        <text x="{cx}" y="{y0 + 160}" font-family="Arial, sans-serif" font-size="32" fill="#aaaaaa" text-anchor="middle">
            (หุ่นพยนต์ไม้จำลอง 1080p)
        </text>
        '''
        
        # Mannequin Body inside this frame
        # Real body occupies x: cx-180 to cx+180 (width ~360), y: cy-380 to cy+400 (height ~780)
        pose_offset_arm = 0
        pose_offset_leg = 0
        opacity_body = "1.0"
        extra_element = ""
        
        if pose == "leg_left":
            leg_l = f'<rect x="{cx - 100}" y="{cy + 160}" width="50" height="280" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6"/>'
            leg_r = f'<rect x="{cx + 50}" y="{cy + 180}" width="50" height="240" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6"/>'
        elif pose == "leg_right":
            leg_l = f'<rect x="{cx - 100}" y="{cy + 180}" width="50" height="240" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6"/>'
            leg_r = f'<rect x="{cx + 50}" y="{cy + 160}" width="50" height="280" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6"/>'
        elif pose == "attack_pose":
            leg_l = f'<rect x="{cx - 120}" y="{cy + 170}" width="50" height="250" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6"/>'
            leg_r = f'<rect x="{cx + 70}" y="{cy + 170}" width="50" height="250" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6"/>'
            extra_element = f'''
            <polygon points="{cx+150},{cy-80} {cx+280},{cy-140} {cx+240},{cy-30}" fill="{color_accent}" opacity="0.9"/>
            <text x="{cx+230}" y="{cy-160}" font-family="sans-serif" font-size="28" fill="{color_accent}" font-weight="bold">SLASH!</text>
            '''
        else: # death_pose
            opacity_body = "0.5"
            leg_l = f'<rect x="{cx - 80}" y="{cy + 190}" width="50" height="220" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6" opacity="0.5"/>'
            leg_r = f'<rect x="{cx + 30}" y="{cy + 190}" width="50" height="220" rx="20" fill="{color_primary}" stroke="{color_accent}" stroke-width="6" opacity="0.5"/>'
            extra_element = f'''
            <circle cx="{cx}" cy="{cy - 100}" r="220" fill="none" stroke="{color_accent}" stroke-width="4" stroke-dasharray="12,12" opacity="0.6"/>
            <text x="{cx}" y="{cy - 80}" font-family="sans-serif" font-size="36" fill="{color_accent}" text-anchor="middle" font-weight="bold">SOUL DISSOLVE</text>
            '''

        mannequin = f'''
        <g opacity="{opacity_body}">
            <!-- Head -->
            <circle cx="{cx}" cy="{cy - 240}" r="90" fill="{color_primary}" stroke="{color_accent}" stroke-width="8"/>
            <circle cx="{cx - 30}" cy="{cy - 250}" r="12" fill="{color_accent}"/>
            <circle cx="{cx + 30}" cy="{cy - 250}" r="12" fill="{color_accent}"/>
            <!-- Wooden Joint Neck -->
            <rect x="{cx - 20}" y="{cy - 150}" width="40" height="30" rx="8" fill="#5c4033" stroke="{color_accent}" stroke-width="4"/>
            <!-- Torso -->
            <polygon points="{cx - 130},{cy - 120} {cx + 130},{cy - 120} {cx + 90},{cy + 160} {cx - 90},{cy + 160}" fill="{color_primary}" stroke="{color_accent}" stroke-width="8"/>
            <!-- Yantra Mark on Chest -->
            <circle cx="{cx}" cy="{cy}" r="40" fill="none" stroke="{color_accent}" stroke-width="5"/>
            <polygon points="{cx},{cy-30} {cx+25},{cy+20} {cx-25},{cy+20}" fill="none" stroke="{color_accent}" stroke-width="4"/>
            <!-- Arms -->
            <rect x="{cx - 200}" y="{cy - 100}" width="55" height="230" rx="25" fill="{color_primary}" stroke="{color_accent}" stroke-width="6" transform="rotate(15 {cx-200} {cy-100})"/>
            <rect x="{cx + 150}" y="{cy - 100}" width="55" height="230" rx="25" fill="{color_primary}" stroke="{color_accent}" stroke-width="6" transform="rotate(-15 {cx+150} {cy-100})"/>
            <!-- Legs -->
            {leg_l}
            {leg_r}
            {extra_element}
        </g>
        '''
        frames_svg.append(box + text + mannequin)
        
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2160 2160" width="2160" height="2160">
    <rect width="2160" height="2160" fill="#0d0d12"/>
    {''.join(frames_svg)}
</svg>'''
    output_path.write_text(svg_content, encoding="utf-8")
    print(f"Generated: {output_path}")

def create_krasue_svg(output_path: Path):
    """
    Mini-Boss Krasue (7 frames): 4 cols x 2 rows (4320x2160 px), cell size 1080x1080 px
    Frames:
    0: Idle 0, 1: Idle 1, 2: Telegraph 0, 3: Attack 1
    4: Attack 2, 5: Death 0, 6: Death 1, 7: Blank
    """
    ensure_dir(output_path.parent)
    labels = [
        "IDLE 0 (ลอยหายใจ)", "IDLE 1 (ลอยวูบ)", "TELEGRAPH (อ้าปากเบิกตา)", "ATTACK 0 (คายกรดพ่นไฟ)",
        "ATTACK 1 (สะบัดไส้)", "DEATH 0 (หัวร่วง)", "DEATH 1 (สลายสู่ธุลี)", "EMPTY"
    ]
    
    frames_svg = []
    for idx, label in enumerate(labels):
        col = idx % 4
        row = idx // 4
        cx = col * 1080 + 540
        cy = row * 1080 + 540
        x0 = col * 1080
        y0 = row * 1080
        
        box = f'<rect x="{x0+10}" y="{y0+10}" width="1060" height="1060" rx="30" fill="none" stroke="#2ec4b6" stroke-width="4" stroke-dasharray="16,12" opacity="0.4"/>'
        text = f'''
        <text x="{cx}" y="{y0 + 100}" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="#2ec4b6" text-anchor="middle">
            KRASUE (กระสือ) — {label}
        </text>
        '''
        
        if idx == 7:
            frames_svg.append(box + text)
            continue
            
        glow_r = 160 if "ATTACK" in label else 120
        entrails_swing = 60 if "ATTACK" in label else 20
        opacity = "0.4" if "DEATH" in label else "1.0"
        
        entity = f'''
        <g opacity="{opacity}">
            <!-- Glow Aura -->
            <circle cx="{cx}" cy="{cy - 120}" r="{glow_r}" fill="#00f5d4" opacity="0.25"/>
            <!-- Floating Head -->
            <circle cx="{cx}" cy="{cy - 140}" r="110" fill="#2d3748" stroke="#00f5d4" stroke-width="8"/>
            <!-- Eyes Glowing -->
            <ellipse cx="{cx - 40}" cy="{cy - 160}" rx="20" ry="28" fill="#e63946"/>
            <ellipse cx="{cx + 40}" cy="{cy - 160}" rx="20" ry="28" fill="#e63946"/>
            <!-- Hair -->
            <path d="M {cx - 120} {cy - 140} Q {cx - 180} {cy} {cx - 140} {cy + 80}" stroke="#1a202c" stroke-width="16" fill="none"/>
            <path d="M {cx + 120} {cy - 140} Q {cx + 180} {cy} {cx + 140} {cy + 80}" stroke="#1a202c" stroke-width="16" fill="none"/>
            <!-- Entrails (ไส้เรืองแสง) -->
            <path d="M {cx - 30} {cy - 30} Q {cx - 70 - entrails_swing} {cy + 150} {cx - 20} {cy + 320} Q {cx + 60} {cy + 420} {cx} {cy + 470}" stroke="#e63946" stroke-width="24" fill="none" stroke-linecap="round"/>
            <path d="M {cx + 20} {cy - 30} Q {cx + 80 + entrails_swing} {cy + 160} {cx + 30} {cy + 330} Q {cx - 40} {cy + 430} {cx + 10} {cy + 480}" stroke="#d90429" stroke-width="18" fill="none" stroke-linecap="round"/>
            <circle cx="{cx - 20}" cy="{cy + 220}" r="40" fill="#720026"/>
            <circle cx="{cx + 30}" cy="{cy + 240}" r="35" fill="#720026"/>
        </g>
        '''
        frames_svg.append(box + text + entity)

    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4320 2160" width="4320" height="2160">
    <rect width="4320" height="2160" fill="#0b1114"/>
    {''.join(frames_svg)}
</svg>'''
    output_path.write_text(svg_content, encoding="utf-8")
    print(f"Generated: {output_path}")

def create_pret_boss_svg(output_path: Path):
    """
    Boss Pret (12 frames): 4 cols x 3 rows (4320x3240 px), cell size 1080x1080 px
    Row 0: Idle 0, 1, 2, Attack 0
    Row 1: Attack 1, 2, Skill 0, Skill 1
    Row 2: Skill 2, Death 0, Death 1, Death 2
    """
    ensure_dir(output_path.parent)
    labels = [
        "IDLE 0 (ข่มขวัญ 1)", "IDLE 1 (ข่มขวัญ 2)", "IDLE 2 (โยกตัว)", "ATTACK 0 (ง้างฝ่ามือ)",
        "ATTACK 1 (ฟาดฝ่ามือ)", "ATTACK 2 (กระแทกพื้น)", "SKILL 0 (สูดลมปากหวีด)", "SKILL 1 (ปล่อยคลื่นเปรต)",
        "SKILL 2 (คลื่นกระจาย)", "DEATH 0 (สะเทือนพังทลาย)", "DEATH 1 (สลายร่างท่อนบน)", "DEATH 2 (ละลายสู่ดิน)"
    ]
    
    frames_svg = []
    for idx, label in enumerate(labels):
        col = idx % 4
        row = idx // 4
        cx = col * 1080 + 540
        cy = row * 1080 + 540
        x0 = col * 1080
        y0 = row * 1080
        
        box = f'<rect x="{x0+10}" y="{y0+10}" width="1060" height="1060" rx="30" fill="none" stroke="#e63946" stroke-width="4" stroke-dasharray="16,12" opacity="0.4"/>'
        text = f'''
        <text x="{cx}" y="{y0 + 90}" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#e63946" text-anchor="middle">
            PHAYA PRET (พญาเปรตบอส) — {label}
        </text>
        '''
        
        opacity = "0.4" if "DEATH" in label else "1.0"
        hand_scale = 1.6 if "ATTACK" in label else 1.0
        
        boss = f'''
        <g opacity="{opacity}">
            <!-- Towering Spindly Silhouette -->
            <!-- Feet on ground (y ~ cy + 450) -->
            <rect x="{cx - 70}" y="{cy + 150}" width="40" height="320" rx="15" fill="#1f181b" stroke="#e63946" stroke-width="5"/>
            <rect x="{cx + 30}" y="{cy + 150}" width="40" height="320" rx="15" fill="#1f181b" stroke="#e63946" stroke-width="5"/>
            <!-- Ribs & Torso -->
            <path d="M {cx - 60} {cy + 150} L {cx + 60} {cy + 150} L {cx + 40} {cy - 200} L {cx - 40} {cy - 200} Z" fill="#2d2226" stroke="#e63946" stroke-width="6"/>
            <!-- Huge Palm Hands (มือเท่าใบตาล) -->
            <polygon points="{cx - 240},{cy - 120} {cx - 150},{cy - 180} {cx - 110},{cy - 90} {cx - 190},{cy - 50}" fill="#3d2d34" stroke="#ffb703" stroke-width="6" transform="scale({hand_scale})"/>
            <polygon points="{cx + 240},{cy - 120} {cx + 150},{cy - 180} {cx + 110},{cy - 90} {cx + 190},{cy - 50}" fill="#3d2d34" stroke="#ffb703" stroke-width="6" transform="scale({hand_scale})"/>
            <!-- Head with Needle Mouth (ปากเท่ารูเข็ม) -->
            <ellipse cx="{cx}" cy="{cy - 280}" rx="50" ry="70" fill="#1f181b" stroke="#e63946" stroke-width="6"/>
            <circle cx="{cx}" cy="{cy - 250}" r="8" fill="#ffb703"/> <!-- needle mouth -->
            <circle cx="{cx - 20}" cy="{cy - 300}" r="10" fill="#e63946"/>
            <circle cx="{cx + 20}" cy="{cy - 300}" r="10" fill="#e63946"/>
        </g>
        '''
        frames_svg.append(box + text + boss)

    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4320 3240" width="4320" height="3240">
    <rect width="4320" height="3240" fill="#100b0e"/>
    {''.join(frames_svg)}
</svg>'''
    output_path.write_text(svg_content, encoding="utf-8")
    print(f"Generated: {output_path}")

def create_skills_svgs():
    # 1. Skill Icon (1080x1080)
    icon_path = BASE_DIR / "skills" / "skill_talisman_fist.svg"
    ensure_dir(icon_path.parent)
    icon_content = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">
    <defs>
        <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffeaa7" stop-opacity="0.8"/>
            <stop offset="70%" stop-color="#ffb703" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
    </defs>
    <!-- Background Frame -->
    <rect width="1080" height="1080" fill="#121014"/>
    <rect x="40" y="40" width="1000" height="1000" rx="60" fill="#1e1814" stroke="#c29947" stroke-width="16"/>
    <!-- Outer Glow -->
    <circle cx="540" cy="540" r="420" fill="url(#goldGlow)"/>
    <!-- Sacred Yantra Geometric Frame -->
    <polygon points="540,160 880,540 540,920 200,540" fill="none" stroke="#dfb76c" stroke-width="12"/>
    <circle cx="540" cy="540" r="320" fill="none" stroke="#ffb703" stroke-width="10" stroke-dasharray="24,16"/>
    <!-- Golden Fist Symbol -->
    <rect x="440" y="360" width="200" height="340" rx="70" fill="#c29947" stroke="#ffeaa7" stroke-width="14"/>
    <rect x="360" y="440" width="120" height="180" rx="40" fill="#dfb76c" stroke="#ffeaa7" stroke-width="10"/>
    <text x="540" y="990" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#dfb76c" text-anchor="middle" letter-spacing="4">
        หมัดพันยันต์ (TALISMAN FIST)
    </text>
</svg>'''
    icon_path.write_text(icon_content, encoding="utf-8")
    print(f"Generated: {icon_path}")

    # 2. Bullet Fist VFX (3 frames 1x3 = 3240x1080)
    vfx_path = BASE_DIR / "skills" / "bullet_fist_vfx.svg"
    vfx_frames = []
    labels = ["FRAME 0 (START BURST)", "FRAME 1 (FLYING FIST)", "FRAME 2 (IMPACT FLARE)"]
    for i, lbl in enumerate(labels):
        cx = i * 1080 + 540
        x0 = i * 1080
        box = f'<rect x="{x0+10}" y="10" width="1060" height="1060" rx="30" fill="none" stroke="#ffb703" stroke-width="4" stroke-dasharray="16,12" opacity="0.4"/>'
        txt = f'<text x="{cx}" y="100" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#ffb703" text-anchor="middle">{lbl}</text>'
        
        if i == 0:
            content = f'''
            <circle cx="{cx}" cy="540" r="140" fill="#ffb703" opacity="0.6"/>
            <polygon points="{cx-80},500 {cx+120},540 {cx-80},580" fill="#e63946"/>
            '''
        elif i == 1:
            content = f'''
            <polygon points="{cx-240},440 {cx+180},540 {cx-240},640 {cx-140},540" fill="#e63946"/>
            <rect x="{cx-60}" y="470" width="180" height="140" rx="40" fill="#ffb703" stroke="#ffffff" stroke-width="8"/>
            <line x1="{cx-300}" y1="540" x2="{cx-80}" y2="540" stroke="#ffeaa7" stroke-width="12"/>
            '''
        else:
            content = f'''
            <circle cx="{cx}" cy="540" r="260" fill="none" stroke="#ffb703" stroke-width="18"/>
            <circle cx="{cx}" cy="540" r="180" fill="#e63946" opacity="0.8"/>
            <polygon points="{cx},360 {cx+50},510 {cx+200},540 {cx+50},570 {cx},720 {cx-50},570 {cx-200},540 {cx-50},510" fill="#ffeaa7"/>
            '''
        vfx_frames.append(box + txt + content)
        
    vfx_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3240 1080" width="3240" height="1080">
    <rect width="3240" height="1080" fill="#0d0a0b"/>
    {''.join(vfx_frames)}
</svg>'''
    vfx_path.write_text(vfx_content, encoding="utf-8")
    print(f"Generated: {vfx_path}")

def create_props_svgs():
    # 1. Chest (2 frames 1x2 = 2160x1080)
    chest_path = BASE_DIR / "props" / "chest.svg"
    ensure_dir(chest_path.parent)
    c0 = '''
    <g>
        <rect x="240" y="380" width="600" height="420" rx="40" fill="#3e2723" stroke="#dfb76c" stroke-width="16"/>
        <path d="M 240 380 Q 540 220 840 380 Z" fill="#4e342e" stroke="#dfb76c" stroke-width="16"/>
        <!-- Golden Lock -->
        <rect x="490" y="420" width="100" height="120" rx="20" fill="#ffb703" stroke="#b78103" stroke-width="8"/>
        <!-- Talisman Ribbon -->
        <rect x="520" y="270" width="40" height="380" fill="#e63946" stroke="#ffeaa7" stroke-width="4"/>
        <text x="540" y="920" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="#dfb76c" text-anchor="middle">CHEST CLOSED (หีบปิด)</text>
    </g>
    '''
    c1 = '''
    <g>
        <!-- Golden Holy Beam -->
        <polygon points="1350,900 1620,180 1890,900" fill="#ffb703" opacity="0.35"/>
        <rect x="1320" y="440" width="600" height="380" rx="40" fill="#3e2723" stroke="#dfb76c" stroke-width="16"/>
        <!-- Lid Opened Upwards -->
        <path d="M 1320 440 Q 1620 120 1920 320" stroke="#dfb76c" stroke-width="20" fill="#4e342e"/>
        <!-- Overflowing Relic Glow -->
        <circle cx="1620" cy="500" r="140" fill="#ffeaa7" opacity="0.8"/>
        <text x="1620" y="920" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="#ffeaa7" text-anchor="middle">CHEST OPENED (หีบเปิดมีแสง)</text>
    </g>
    '''
    chest_svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2160 1080" width="2160" height="1080">
    <rect width="2160" height="1080" fill="#100d11"/>
    {c0}
    {c1}
</svg>'''
    chest_path.write_text(chest_svg, encoding="utf-8")
    print(f"Generated: {chest_path}")

    # 2. Grave (1080x1080)
    grave_path = BASE_DIR / "props" / "prop_grave.svg"
    grave_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">
    <rect width="1080" height="1080" fill="none"/>
    <path d="M 340 850 L 340 380 Q 540 220 740 380 L 740 850 Z" fill="#2d3748" stroke="#4a5568" stroke-width="16"/>
    <!-- Moss and Cracks -->
    <path d="M 400 480 L 480 560 L 460 640" stroke="#1a202c" stroke-width="8" fill="none"/>
    <text x="540" y="460" font-family="sans-serif" font-size="48" fill="#e63946" text-anchor="middle">✝ ป่าช้า</text>
</svg>'''
    grave_path.write_text(grave_svg, encoding="utf-8")
    print(f"Generated: {grave_path}")

    # 3. Pillar (1080x1080)
    pillar_path = BASE_DIR / "props" / "prop_pillar.svg"
    pillar_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080">
    <rect width="1080" height="1080" fill="none"/>
    <rect x="420" y="160" width="240" height="740" rx="20" fill="#3a3028" stroke="#c29947" stroke-width="14"/>
    <polygon points="360,900 720,900 660,820 420,820" fill="#241c18" stroke="#c29947" stroke-width="10"/>
    <text x="540" y="520" font-family="sans-serif" font-size="36" fill="#ffb703" text-anchor="middle">ศิลาอาคม</text>
</svg>'''
    pillar_path.write_text(pillar_svg, encoding="utf-8")
    print(f"Generated: {pillar_path}")

def main():
    print("Generating Mockup Assets...")
    # Minions: phrai, krahang, pob, bamboo_bull
    create_minion_svg("ผีตายพราย", "phrai", "#1b3a4b", "#00f5d4", BASE_DIR / "enemies" / "phrai" / "index.svg")
    create_minion_svg("ผีกระหัง", "krahang", "#3d2616", "#dfb76c", BASE_DIR / "enemies" / "krahang" / "index.svg")
    create_minion_svg("ผีปอบ", "pob", "#4a121a", "#e63946", BASE_DIR / "enemies" / "pob" / "index.svg")
    create_minion_svg("ควายธนู", "bamboo_bull", "#283618", "#dda15e", BASE_DIR / "enemies" / "bamboo_bull" / "index.svg")
    
    # Mini-Boss & Boss
    create_krasue_svg(BASE_DIR / "enemies" / "krasue" / "index.svg")
    create_pret_boss_svg(BASE_DIR / "enemies" / "pret" / "index.svg")
    
    # Skills & Props
    create_skills_svgs()
    create_props_svgs()
    print("All mockups generated successfully!")

if __name__ == "__main__":
    main()

"""
sqlite_to_json.py
แปลงข้อมูลจาก SQLite database (arkom.db) → ไฟล์ JSON ทั้งหมดใน public/data/
ใช้เมื่อคุณแก้ไขข้อมูลผ่าน TablePlus แล้วต้องการนำข้อมูลกลับเข้าเกม

วิธีใช้:
  python python/sqlite_to_json.py
"""

import json
import sqlite3
import os

# ─── config ───────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR   = os.path.join(BASE_DIR, "public", "data")
INPUT_DB   = os.path.join(BASE_DIR, "python", "arkom.db")

# รายการ table และไฟล์ JSON ปลายทาง
TABLE_MAPPINGS = [
    # Lookup
    ("stat_type",              "lookup/stat_type.json"),
    ("rarity",                 "lookup/rarity.json"),
    ("ai_type",                "lookup/ai_type.json"),
    ("enemy_type",             "lookup/enemy_type.json"),
    ("skill_type",             "lookup/skill_type.json"),
    ("item_category",          "lookup/item_category.json"),
    # Character
    ("class",                  "character/classes.json"),
    ("character",              "character/characters.json"),
    # Skill
    ("skill_effect",           "skill/skill_effects.json"),
    ("bullet",                 "skill/bullets.json"),
    ("skill",                  "skill/skills.json"),
    ("skill_type_mapping",     "skill/skill_type_mappings.json"),
    ("damage_scale",           "skill/damage_scales.json"),
    ("skill_effect_scale",     "skill/skill_effect_scales.json"),
    # Item
    ("item",                   "item/items.json"),
    ("item_category_mapping",  "item/item_category_mappings.json"),
    ("item_effect",            "item/item_effects.json"),
    # Enemy
    ("enemy",                  "enemy/enemies.json"),
    ("wave",                   "enemy/waves.json"),
    ("wave_enemy",             "enemy/wave_enemies.json"),
    # Map
    ("map",                    "map/maps.json"),
]
# ──────────────────────────────────────────────────────────────────────────────


def main():
    print(f"🔄 Arkom — SQLite → JSON")
    print(f"   Input DB : {INPUT_DB}")
    print(f"   Data dir : {DATA_DIR}\n")

    if not os.path.exists(INPUT_DB):
        print(f"❌ ไม่พบไฟล์ {INPUT_DB} กรุณาตรวจสอบว่ามีไฟล์นี้อยู่หรือไม่")
        return

    conn = sqlite3.connect(INPUT_DB)
    conn.row_factory = sqlite3.Row  # ให้คืนค่าเป็น dict-like object
    cursor = conn.cursor()

    # ดึงรายชื่อ tables ทั้งหมดที่มีอยู่ใน DB
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    existing_tables = {row['name'] for row in cursor.fetchall()}

    for table_name, rel_json_path in TABLE_MAPPINGS:
        if table_name not in existing_tables:
            print(f"  ⏭️  {table_name:30s} ← ไม่พบ Table ใน DB ข้าม")
            continue

        cursor.execute(f'SELECT * FROM "{table_name}" ORDER BY id ASC')
        rows = [dict(row) for row in cursor.fetchall()]

        output_path = os.path.join(DATA_DIR, rel_json_path)
        os.makedirs(os.path.dirname(output_path), exist_ok=True)

        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=2)

        print(f"  ✅ {table_name:30s} → {len(rows):>3} rows saved to ({rel_json_path})")

    conn.close()
    print(f"\n🎉 อัปเดตไฟล์ JSON ทั้งหมดเรียบร้อยแล้ว!")


if __name__ == "__main__":
    main()

"""
json_to_sqlite.py
แปลงไฟล์ JSON ทั้งหมดใน public/data/ → SQLite database (arkom.db)
พร้อมสร้าง Views เพื่อช่วยให้ดูข้อมูลใน TablePlus ได้ง่ายขึ้น

วิธีใช้:
  python python/json_to_sqlite.py
"""

import json
import sqlite3
import os

# ─── config ───────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR   = os.path.join(BASE_DIR, "public", "data")
OUTPUT_DB  = os.path.join(BASE_DIR, "python", "arkom.db")

JSON_FILES = [
    # Lookup
    ("lookup/stat_types.json",             "stat_type"),
    ("lookup/rarities.json",               "rarity"),
    ("lookup/ai_types.json",               "ai_type"),
    ("lookup/enemy_types.json",            "enemy_type"),
    ("lookup/skill_types.json",            "skill_type"),
    ("lookup/item_categories.json",         "item_category"),
    # Character
    ("character/classes.json",             "class"),
    ("character/characters.json",          "character"),
    # Skill
    ("skill/skill_effects.json",           "skill_effect"),
    ("skill/bullets.json",                 "bullet"),
    ("skill/skills.json",                  "skill"),
    ("skill/skill_branches.json",          "skill_branch"),
    ("skill/damage_scales.json",           "damage_scale"),
    ("skill/skill_effect_scales.json",     "skill_effect_scale"),
    # Item
    ("item/items.json",                    "item"),
    ("item/chest_types.json",              "chest_type"),
    ("item/item_effects.json",             "item_effect"),
    # Enemy
    ("enemy/enemies.json",                 "enemy"),
    ("enemy/waves.json",                   "wave"),
    ("enemy/wave_enemies.json",            "wave_enemy"),
    # Map
    ("map/maps.json",                      "map"),
]

VIEWS = [
    ("v_character_overview", """
        CREATE VIEW IF NOT EXISTS v_character_overview AS
        SELECT 
            c.id AS character_id,
            c.name AS character_name,
            cl.name AS class_name,
            cl.hp,
            cl.merit,
            cl.demerit,
            cl.physical_attack,
            cl.arkom_attack,
            cl.speed,
            cl.luck,
            c.background
        FROM character c
        JOIN class cl ON cl.id = c.class_id;
    """),
    ("v_skill_overview", """
        CREATE VIEW IF NOT EXISTS v_skill_overview AS
        SELECT 
            s.id AS skill_id,
            s.name AS skill_name,
            s.description,
            b.name AS bullet_name,
            b.shape AS bullet_shape,
            COALESCE(se.name, 'ไม่มี') AS effect_name,
            COALESCE(se.effect_type, '-') AS effect_type,
            s.amount,
            s.cooldown,
            s.range
        FROM skill s
        LEFT JOIN bullet b ON b.id = s.bullet_id
        LEFT JOIN skill_effect se ON se.id = s.skill_effect_id;
    """),
    ("v_skill_types", """
        CREATE VIEW IF NOT EXISTS v_skill_types AS
        SELECT 
            s.id AS skill_id,
            s.name AS skill_name,
            COALESCE(st.name, j.value) AS skill_type_name,
            st.description AS skill_type_description
        FROM skill s, json_each(s.skill_types) j
        LEFT JOIN skill_type st ON st.name = j.value;
    """),
    ("v_skill_damage_scaling", """
        CREATE VIEW IF NOT EXISTS v_skill_damage_scaling AS
        SELECT 
            ds.id,
            s.name AS skill_name,
            ds.skill_level,
            st.name AS stat_name,
            ds.percentage || '%' AS scaling_percentage
        FROM damage_scale ds
        JOIN skill s ON s.id = ds.skill_id
        JOIN stat_type st ON st.id = ds.stat_type_id
        ORDER BY s.id, ds.skill_level;
    """),
    ("v_item_overview", """
        CREATE VIEW IF NOT EXISTS v_item_overview AS
        SELECT 
            i.id AS item_id,
            i.name AS item_name,
            r.name AS rarity,
            st.name AS buffed_stat,
            ie.value AS stat_bonus,
            i.description
        FROM item i
        LEFT JOIN rarity r ON r.id = i.rarity_id
        LEFT JOIN item_effect ie ON ie.item_id = i.id
        LEFT JOIN stat_type st ON st.id = ie.stat_type_id;
    """),
    ("v_item_categories", """
        CREATE VIEW IF NOT EXISTS v_item_categories AS
        SELECT 
            i.id AS item_id,
            i.name AS item_name,
            COALESCE(ic.name, j.value) AS category_name,
            ic.description AS category_description
        FROM item i, json_each(i.item_categories) j
        LEFT JOIN item_category ic ON ic.name = j.value;
    """),
    ("v_enemy_overview", """
        CREATE VIEW IF NOT EXISTS v_enemy_overview AS
        SELECT 
            e.id AS enemy_id,
            e.name AS enemy_name,
            et.name AS enemy_type,
            ai.name AS ai_behavior,
            e.hp,
            e.speed,
            e.attack,
            e.xp_reward,
            COALESCE(se.name, 'ไม่มี') AS on_hit_effect
        FROM enemy e
        LEFT JOIN enemy_type et ON et.id = e.enemy_type_id
        LEFT JOIN ai_type ai ON ai.id = e.ai_type_id
        LEFT JOIN skill_effect se ON se.id = e.skill_effect_id;
    """)
]


def infer_column_type(value) -> str:
    if value is None:
        return "TEXT"
    if isinstance(value, bool):
        return "INTEGER"
    if isinstance(value, int):
        return "INTEGER"
    if isinstance(value, float):
        return "REAL"
    return "TEXT"


def create_table(cursor: sqlite3.Cursor, table_name: str, rows: list[dict]):
    if not rows:
        return
    sample = rows[0]
    col_defs = []
    for col, val in sample.items():
        col_type = infer_column_type(val)
        if col == "id":
            col_defs.append(f'"{col}" {col_type} PRIMARY KEY')
        else:
            col_defs.append(f'"{col}" {col_type}')

    ddl = f'CREATE TABLE IF NOT EXISTS "{table_name}" ({", ".join(col_defs)});'
    cursor.execute(ddl)


def insert_rows(cursor: sqlite3.Cursor, table_name: str, rows: list[dict]):
    if not rows:
        return
    columns = list(rows[0].keys())
    placeholders = ", ".join(["?" for _ in columns])
    col_names = ", ".join([f'"{c}"' for c in columns])
    sql = f'INSERT OR REPLACE INTO "{table_name}" ({col_names}) VALUES ({placeholders})'

    data = [
        tuple(
            json.dumps(row.get(c), ensure_ascii=False)
            if isinstance(row.get(c), (list, dict))
            else row.get(c)
            for c in columns
        )
        for row in rows
    ]
    cursor.executemany(sql, data)


def load_json(filepath: str) -> list[dict] | None:
    if not os.path.exists(filepath):
        return None
    with open(filepath, encoding="utf-8") as f:
        return json.load(f)


def main():
    print(f"📦 Arkom — JSON → SQLite (with Auto Views)")
    print(f"   Data dir : {DATA_DIR}")
    print(f"   Output   : {OUTPUT_DB}\n")

    if os.path.exists(OUTPUT_DB):
        os.remove(OUTPUT_DB)

    conn = sqlite3.connect(OUTPUT_DB)
    conn.execute("PRAGMA foreign_keys = ON")
    cursor = conn.cursor()

    for rel_path, table_name in JSON_FILES:
        filepath = os.path.join(DATA_DIR, rel_path)
        rows = load_json(filepath)

        if rows is None:
            continue

        create_table(cursor, table_name, rows)
        insert_rows(cursor, table_name, rows)
        print(f"  ✅ Table: {table_name:25s} ← {len(rows):>3} rows")

    print("\n🔍 สร้าง Views อัตโนมัติ...")
    for view_name, ddl in VIEWS:
        try:
            cursor.execute(ddl)
            print(f"  👁️  View : {view_name:25s} Created!")
        except Exception as e:
            print(f"  ⚠️ View : {view_name:25s} Skipped ({e})")

    conn.commit()
    conn.close()

    print(f"\n🎉 เรียบร้อยแล้ว! ลองสลับกลับไปดูที่ TablePlus ได้เลยครับ")


if __name__ == "__main__":
    main()

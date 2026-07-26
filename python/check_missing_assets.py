"""
check_missing_assets.py
ตรวจสอบ image_path จากไฟล์ JSON Master Data ทั้งหมดใน public/data/
เปรียบเทียบกับไฟล์ที่มีอยู่จริงใน public/assets/

หากพบรูปที่ยังไม่มีจริงในดิสก์ จะสร้างหรืออัปเดตไฟล์ doc/request_image.md
เพื่อให้ทีม Art (น้องชาย) รู้ว่าต้องวาดรูปอะไรบ้าง
และหากรูปไหนถูกวาดและใส่เข้ามาแล้ว จะถูกลบออกจากรายการให้อัตโนมัติ

วิธีใช้:
  python python/check_missing_assets.py
"""

import json
import os
import glob

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "public", "data")
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
REQUEST_MD_PATH = os.path.join(PUBLIC_DIR, "assets", "request_image.md")


def collect_image_paths():
    """วนอ่านทุกไฟล์ JSON ใน public/data/ เพื่อหา field 'image_path'"""
    missing_assets = []
    found_assets = []

    json_files = glob.glob(os.path.join(DATA_DIR, "**", "*.json"), recursive=True)

    for json_file in json_files:
        try:
            with open(json_file, encoding="utf-8") as f:
                data = json.load(f)
                if not isinstance(data, list):
                    continue

                for item in data:
                    if isinstance(item, dict) and "image_path" in item and item["image_path"]:
                        rel_img_path = item["image_path"].strip()
                        item_name = item.get("name", "Unnamed")
                        
                        # สร้าง absolute path ไปยังไฟล์รูปภาพ
                        full_img_path = os.path.join(PUBLIC_DIR, rel_img_path.replace("/", os.sep))

                        asset_info = {
                            "name": item_name,
                            "image_path": rel_img_path,
                            "source_json": os.path.relpath(json_file, BASE_DIR)
                        }

                        if os.path.exists(full_img_path):
                            found_assets.append(asset_info)
                        else:
                            missing_assets.append(asset_info)
        except Exception as e:
            print(f"⚠️ ไม่สามารถอ่านไฟล์ {json_file}: {e}")

    return missing_assets, found_assets


def update_request_md(missing_assets, found_assets):
    """สร้างหรืออัปเดตไฟล์ doc/request_image.md"""
    doc_dir = os.path.dirname(REQUEST_MD_PATH)
    os.makedirs(doc_dir, exist_ok=True)

    lines = [
        "# 🎨 รายการรูปภาพที่ต้องวาด (Asset Request List)\n",
        "เอกสารนี้สร้างและอัปเดตอัตโนมัติโดยสคริปต์ `python/check_missing_assets.py`  ",
        "รายการด้านล่างคือรูปภาพที่มีอ้างอิงใน Master Data แต่ยังไม่มีไฟล์จริงใน `public/assets/`\n",
        "---\n",
    ]

    if not missing_assets:
        lines.append("## 🎉 ครบแล้ว! ไม่มีรูปภาพที่ขาดอยู่ ณ ขณะนี้\n")
    else:
        lines.append(f"## 📌 รูปภาพที่ยังขาดอยู่ ({len(missing_assets)} รายการ)\n")
        lines.append("| ชื่อองค์ประกอบ | Path ที่ต้องวางไฟล์ | อ้างอิงจาก Master Data | สถานะ |")
        lines.append("|---|---|---|---|")
        for asset in missing_assets:
            lines.append(f"| **{asset['name']}** | `{asset['image_path']}` | `{asset['source_json']}` | ❌ ยังไม่มีรูป |")

    lines.append("\n---\n")

    if found_assets:
        lines.append(f"### ✅ รูปภาพที่มีในระบบแล้ว ({len(found_assets)} รายการ)\n")
        lines.append("<details><summary>คลิกเพื่อดูรายการรูปที่มีแล้ว</summary>\n")
        lines.append("| ชื่อองค์ประกอบ | Path ไฟล์ |")
        lines.append("|---|---|")
        for asset in found_assets:
            lines.append(f"| {asset['name']} | `{asset['image_path']}` |")
        lines.append("\n</details>\n")

    with open(REQUEST_MD_PATH, "w", encoding="utf-8") as f:
        f.writelines("\n".join(lines))

    print(f"📄 อัปเดตไฟล์ {REQUEST_MD_PATH} เรียบร้อยแล้ว!")


def main():
    print("🔍 กำลังตรวจสอบรูปภาพทั้งหมดใน Master Data...")
    missing_assets, found_assets = collect_image_paths()

    print(f"   - พบรูปที่มีในระบบแล้ว : {len(found_assets)} รูป")
    print(f"   - พบรูปที่ยังไม่มีไฟล์จริง : {len(missing_assets)} รูป\n")

    update_request_md(missing_assets, found_assets)


if __name__ == "__main__":
    main()

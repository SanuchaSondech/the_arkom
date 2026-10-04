# widgets/ — ชิ้นส่วน UI ระดับโดเมนเกมที่ใช้ซ้ำข้ามหน้า (Game Domain Widgets)

โฟลเดอร์นี้อยู่ระหว่าง `screens/` และ `ui-kit/`:
- **ความสัมพันธ์:** `screens/*` → `widgets/*` → `ui-kit/*`
- **หน้าที่:** รวมชิ้นส่วน UI ที่ผูกกับโมเดล/สเตตัสของเกม Arkom โดยตรง และถูกเรียกใช้ในหลายหน้าจอ

## รายการ Widgets สำคัญ
| Widget | หน้าร่วมที่เรียกใช้ | รายละเอียด |
| :-- | :-- | :-- |
| `StatusPanel` | `screens/char-select`, `screens/pause` | แผงแสดงค่าสเตตัสผู้เล่น (HP, ATK, DEF, MoveSpeed, Crit) มีไอคอนและสเกล |
| `SkillListWidget` | `screens/pause`, `screens/run/hud` | รายการช่องสกิลพร้อมเลเวลและไอคอน |
| `ItemListWidget` | `screens/pause`, `screens/run/hud` | รายการวัตถุมงคล/ไอเทมที่ถือครอง |
| `CharacterPortrait` | `screens/char-select`, `screens/run/hud` | กรอบรูปภาพตัวละครหมอผีพร้อมหลอดเลือด |
| `MapCard` | `screens/map-select` | การ์ดแสดงภาพสถานที่, ความยาก, จำนวน Wave, และสถานะล็อก |

## กฎ
- `widgets` รู้จัก DTO/Types ของเกม แต่ **ห้ามสั่งเปลี่ยน Scene หรือเรียก Save/Logic เอง**
- การโต้ตอบ (คลิก, hover) ให้ส่งออกเป็น Callback ไปยัง Presenter ของหน้านั้นๆ
- ห้าม `screens/` หน้าอื่น import สิ่งของจากโฟลเดอร์ `screens/` ด้วยกัน ให้ยกชิ้นส่วนที่แชร์กันมาไว้ที่ `widgets/` นี้เสมอ

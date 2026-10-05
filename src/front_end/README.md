# front_end — ชั้นแสดงผลและ UI ของ Arkom

ทิศทางการอ้างอิงเป็นทางเดียว: `front_end → back_end/services → data_base → types`
หน้าที่: วาดภาพ, รับ input, จัดหน้าจอ **ห้ามคำนวณกฎเกม/สูตร/เก็บ state เอง** (ให้ back_end ทำ)

## โครงสร้าง
| โฟลเดอร์ | หน้าที่ | อ่านเมื่อ |
| :-- | :-- | :-- |
| `app/` | จุดเริ่มต้น: config, รายชื่อ Scene | เปลี่ยนขนาดจอ/เพิ่ม Scene |
| `core/` | โครงพื้นฐานใช้ร่วม: parameters, backend gateway, navigation, event, layout, input, audio, fx | ต้องแก้ระบบกลาง |
| `core/parameters/` | ศูนย์รวมค่าคงที่เกม (1 ไฟล์ = 1 หมวดหมู่): ขนาด, ตำแหน่ง, มุม, สเกล, เวลา, กล่องชน | ห้ามใส่ตัวเลขลอยๆ (Magic Numbers) ต้องดึงจากที่นี่ |
| `ui-kit/` | ชิ้นส่วน UI ทั่วไป + theme (ไม่รู้จักเกม) | แก้หน้าตาปุ่ม/กรอบ/หลอด/Modal |
| `widgets/` | ชิ้นส่วน UI ระดับเกมที่ใช้ซ้ำข้ามหน้า (StatusPanel, SkillList, MapCard) | แก้แผงสเตตัส/พอร์ตเทรตที่ใช้หลายหน้า |
| `screens/` | 1 หน้า = 1 โฟลเดอร์ (ตรงกับ 1 Frame ใน Figma) | แก้บั๊กหรือดีไซน์ของหน้านั้น |
| `gameplay/` | โลกฉากต่อสู้: entity, system, object pool, animations | แก้ผี/กระสุน/สปอน/ชน/แอนิเมชัน |

## กฎ import และข้อกำหนดสถาปัตยกรรม (บังคับ)
```
app        -> screens, core
screens/*  -> core, widgets, ui-kit, gameplay, back_end/services        ห้าม import screens อื่น
widgets/*  -> back_end/services (เฉพาะ DTO), ui-kit                      ห้าม import screens
gameplay   -> core, ui-kit/theme, back_end/services                     ห้าม import screens, widgets
ui-kit     -> phaser, types เท่านั้น                                     ห้าม import back_end, screens, widgets
core       -> types, back_end/services                                  ห้าม import screens, widgets, gameplay
```
- **Single Source of Truth สำหรับ Types**: ห้ามประกาศ `interface` หรือ `type` ใน `src/front_end` เด็ดขาด ทุก Type ต้องประกาศใน `src/types/` และ Re-export ผ่าน `src/types/index.ts` เสมอ
- **ระบบแอนิเมชันแบบโมดูลาร์ (`gameplay/animations/`)**: แยกหมวดหมู่ `characters`, `skills`, `enemies`, `items` (1 ไฟล์ = 1 ชิ้นงาน) พร้อมมีไฟล์ `index.ts` (Barrel Export) ทุกระดับ
- **ระบบ Input รวมศูนย์ (`core/input/`)**: ควบคุมผ่าน `InputManager` แปลง Keyboard, Pointer, Gamepad, Touch ให้เป็น `InputState` กลางแบบ Zero-GC (ใช้ออบเจกต์เดิมซ้ำทุกเฟรม)
- **ห้ามใส่ตัวเลขลอย ๆ (No Magic Numbers)**: ค่าคงที่ทางกายภาพ, ขนาดกรอบ, สเกลภาพ, ขนาดกล่องชน, พิกัดตำแหน่ง, เวลา Tween, FPS และมุม ต้องกำหนดผ่าน `core/parameters/` (1 ไฟล์ = 1 หมวดหมู่) เสมอ
- **ข้ามหน้าด้วย `SceneNavigator` เท่านั้น**: ห้ามสั่ง `scene.start('...')` ตรงๆ

## โครงภายใน 1 Screen
`XScene` (บาง - ทำหน้าที่เป็น Coordinator) / `XPresenter` (เรียก service, map DTO→ViewModel) / `views/` (วาด UI/Overlay) / `README.md`

- View ห้าม import `core/backend`
- Presenter ห้ามแตะ Phaser GameObject

## ขนาดจอ
ออกแบบที่ **1920x1080 แนวนอน 16:9** (ย่อสเกลลงมือถือด้วย `Scale.FIT` + anchors + safe area)

## ประสิทธิภาพ (120 FPS)
- `update()`: O(1), ห้าม new Object/Array/Vector2, ห้าม .find/.filter วนใน loop
- ของเกิด-ดับบ่อยต้องผ่าน object pool (`setActive(false)` ไม่ `destroy()`)
- HUD วาดใหม่เฉพาะค่าที่เปลี่ยน (dirty-check)

## เพิ่มหน้าใหม่ (checklist)
1. สร้าง `screens/<name>/` ตามโครงภายใน 1 Screen + README
2. เพิ่ม key ใน `app/sceneKeys.ts` และ params ใน `core/navigation/navigationTypes.ts`
3. ลงทะเบียนใน `app/sceneRegistry.ts`
4. อัปเดตตาราง flow ใน README นี้และ `private/agents.md`

# ui-kit/ — ชิ้นส่วน UI ที่ไม่รู้จักเกม

รับแค่ข้อมูลธรรมดา (ตัวเลข/ข้อความ/callback) ห้าม import `core/backend`, DTO ของเกม หรือ screens
ต้องใช้ซ้ำได้ทุกหน้า และเป็นที่เดียวที่กำหนดหน้าตา (ผูกกับ Figma Components/Variables)

| โฟลเดอร์ | เนื้อหา |
| :-- | :-- |
| `theme/` | tokens (สี/ระยะ/ขนาด), typography (stroke+shadow), assetKeys |
| `primitives/` | Panel (NineSlice), Label, Icon, Divider |
| `controls/` | TactileButton, Toggle, Slider, TabBar |
| `feedback/` | GhostBar (หลอด 2 ชั้น), Toast, Tooltip |
| `containers/` | AnchorContainer, ModalFrame, CardGrid |

สไตล์: Dark Fantasy ไทย — ห้ามหน้าตาแบบเว็บ (ดู skill `game-ui-design`)

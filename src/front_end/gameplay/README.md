# Gameplay Systems & World (`src/front_end/gameplay/`)

- หน้าที่: รวบรวมระบบทั้งหมดที่ทำงานระหว่างการเล่นเกมในฉาก RunScene (120 FPS Zero-GC)
- รับเข้า: `src/types/`, `src/front_end/core/`, `src/back_end/services/`
- ใช้ที่: `src/front_end/screens/run/RunScene.ts`
- สมาชิก:
  - `animations/`: ตัวควบคุมแอนิเมชันสำหรับตัวละคร มอนสเตอร์ และไอเทม (1 ไฟล์ = 1 ตัว)
  - `entities/`: เอนทิตี้นักแสดงในโลกเกม (PlayerEntity, EnemyEntity, ProjectileEntity, DamageTextEntity)
  - `pools/`: Object Pools สำหรับกระสุน ศัตรู ตัวเลขดาเมจ และ EXP Gem (ไม่สร้างใหม่ ไม่ทำลายทิ้ง)
  - `skills/`: สกิลแต่ละชนิดแบบควบคุมตัวเองเบ็ดเสร็จ (1 สกิล = 1 ไฟล์)
  - `systems/`: ระบบจัดการการเกิด (SpawnSystem), ระบบปะทะ (CombatSystem), ระบบจัดการสกิล (SkillSystem)
  - `world/`: การสร้างพื้นหลังและขอบเขตโลกเกม

# 📖 Arkom — Database Service Guide (`database_services`)

คู่มือสรุปการทำงานของ Data Layer ประจำโปรเจกต์ แบ่งออกเป็น **3 Services หลัก** ออกแบบตามมาตรฐาน Clean Architecture เพื่อให้ผู้พัฒนาทั้งฝั่ง **Back-End** และ **Front-End** ทราบวิธีเรียกใช้ และสิ่งที่ได้รับกลับมาอย่างรวดเร็ว

```typescript
// นำเข้าใช้งานผ่าน Entry Point เดียว
import { MasterDataManager, GameSessionManager, SaveManager } from '../data_base/database_services'
```

---

## ภาคที่ 1: `MasterDataManager` (ข้อมูลหลัก Master Data & DTO)
> **หน้าที่:** อ่านข้อมูลคงที่ (Read-Only) จากไฟล์ JSON ทั้ง 21 ตารางที่โหลดเข้า RAM ตอนเริ่มเกม ประกอบความสัมพันธ์ข้ามตาราง และผูกคอนฟิกสไปรต์แอนิเมชัน 128x128 px

### มาตรฐานคำสั่งหลักในทุก Repository
* `.get(id)` ➜ ได้ **Detailed DTO** (ข้อมูลฉบับสมบูรณ์พร้อม Class, Stats, แอนิเมชัน)
* `.getAll()` ➜ ได้ **Detailed DTO[]** (รายการพร้อมใช้ทั้งหมด)
* `.getRaw(id)` ➜ ได้ **MasterData** (ข้อมูลดิบเฉพาะตาราง ไม่ผูกตารางอื่น)
* `.getAllRaw()` ➜ ได้ **MasterData[]** (ข้อมูลดิบทั้งหมด)

---

### รายการโมดูลและวิธีเรียกใช้

| Domain Repository | วิธีเรียกใช้ (How to call) | สิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- | :--- |
| **👤 1. characters**<br>(ตัวละคร & คลาส) | `MasterDataManager.characters.get(id)`<br>`MasterDataManager.characters.getAll()`<br>`MasterDataManager.characters.getClass(classId)` | `DetailedCharacterDTO` (รวมคลาส + สไปรต์ 128px)<br>`DetailedCharacterDTO[]` ทั้งหมดในเกม<br>`ClassMasterData` (Base Stats, บุญ/บาป) |
| **2. skills**<br>(สกิล & คาถา) | `MasterDataManager.skills.get(id, level)`<br>`MasterDataManager.skills.getAllLevels(id)`<br>`MasterDataManager.skills.getBranches(id)`<br>`MasterDataManager.skills.getBullet(bulletId)` | `DetailedSkillDTO` (รวมสูตรดาเมจ, คำอธิบายเฉพาะเลเวล, กระสุน, เอฟเฟกต์)<br>`DetailedSkillDTO[]` (เลเวล 1–5 ของสกิลนั้น)<br>`SkillBranchMasterData[]` (สายที่แตกแขนงได้)<br>`BulletMasterData` (ความเร็ว, รัศมี, เจาะทะลุ) |
| **🎒 3. items**<br>(ไอเทม & เครื่องราง) | `MasterDataManager.items.get(id)`<br>`MasterDataManager.items.getAll()`<br>`MasterDataManager.items.getEffects(itemId)` | `DetailedItemDTO` (รวม Rarity + บัฟสเตตัส)<br>`DetailedItemDTO[]` ทั้งหมดในเกม<br>`ItemEffectMasterData[]` (สเตตัสที่เพิ่ม) |
| **🎁 4. chests**<br>(หีบสมบัติ) | `MasterDataManager.chests.get(id)`<br>`MasterDataManager.chests.getAll()` | `DetailedChestTypeDTO` (ช่วง Rarity + สไปรต์หีบ)<br>`DetailedChestTypeDTO[]` ทั้งหมด |
| **👻 5. enemies**<br>(ผี & มอนสเตอร์) | `MasterDataManager.enemies.get(id)`<br>`MasterDataManager.enemies.getAll()` | `DetailedEnemyDTO` (รวม AI, HP, Atk, สไปรต์ชีต)<br>`DetailedEnemyDTO[]` ทั้งหมดในเกม |
| **🌊 6. waves**<br>(รอบการบุก) | `MasterDataManager.waves.get(waveId)`<br>`MasterDataManager.waves.getByMapId(mapId)`<br>`MasterDataManager.waves.getEnemies(waveId)` | `DetailedWaveDTO` (สเกลความยาก + รายการผี)<br>`DetailedWaveDTO[]` (Wave ทั้งหมดของด่านนั้น)<br>`WaveEnemyMasterData[]` (ตาราง Spawn ผี) |
| **🗺️ 7. maps**<br>(แผนที่) | `MasterDataManager.maps.get(id)`<br>`MasterDataManager.maps.getAll()` | `DetailedMapDTO` (ขนาดฉาก Width/Height, รูปภาพ)<br>`DetailedMapDTO[]` ทั้งหมด |
| **🔍 8. lookups**<br>(ตารางอ้างอิง) | `MasterDataManager.lookups.rarity(id)`<br>`MasterDataManager.lookups.statType(id)`<br>`MasterDataManager.lookups.skillTypeByName(name)` | `RarityMasterData` (ชื่อ, สี, ตัวคูณสุ่ม)<br>`StatTypeMasterData` (ชื่อสเตตัสภาษาไทย/อังกฤษ)<br>`SkillTypeMasterData` (melee, ranged, arkom) |
| **🎬 9. animations**<br>(คอนฟิกสไปรต์) | `MasterDataManager.animations.getCharacterSpriteConfig(char)`<br>`MasterDataManager.animations.getEnemySpriteConfig(enemy)` | `SpriteSheetConfig` (128x128 px, เฟรมเดิน/ตี/เจ็บ)<br>`SpriteSheetConfig` (มอน 128px, บอส 256px) |

---

## ภาคที่ 2: `GameSessionManager` (สถานะการเล่นสด Runtime State)
> **หน้าที่:** ถือสถานะสดของการเล่นรอบปัจจุบันใน RAM เท่านั้น (Pure In-Memory) สำหรับ Combat Loop 120 FPS ไม่เขียนลงดิสก์จนกว่าจะจบหรือเซฟ

### แบ่งออกเป็น 4 หมวดหมู่การทำงาน:

### 1. 🔄 Session Lifecycle & Game Phase
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `GameSessionManager.startNewSession(config)` | เริ่มเล่นรอบใหม่ (รีเซ็ต wave=1, level=1, เลือดเต็ม) ➜ คืนค่า `void` |
| `GameSessionManager.endSession()` | สั่งจบ Session เมื่อตายหรือชนะ ➜ คืนค่า `void` |
| `GameSessionManager.isSessionActive()` | เช็คว่ากำลังอยู่ในด่านหรือไม่ ➜ คืนค่า `boolean` |
| `GameSessionManager.getGamePhase()` | ดึงเฟสเกม (`RUNNING`, `PAUSED_LEVEL_UP`, `GAME_OVER`) ➜ คืนค่า `GamePhase` |
| `GameSessionManager.setGamePhase(phase)` | เปลี่ยนเฟสเกมปัจจุบัน ➜ คืนค่า `void` |
| `GameSessionManager.getSnapshot()` | ถ่ายภาพรวมสถานะทั้งหมดส่งให้ SaveManager ➜ คืนค่า `ActiveRunSnapshot \| null` |
| `GameSessionManager.restoreFromSnapshot(snap)` | โหลดสถานะเดิม (เลือด, เวฟ, EXP, ไอเทม) กลับเข้า RAM ➜ คืนค่า `void` |

### 2. 🌊 Wave Progression State
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `GameSessionManager.getCurrentWave()` | ดึงหมายเลข Wave ปัจจุบัน ➜ คืนค่า `number` |
| `GameSessionManager.setCurrentWave(wave)` | เปลี่ยนหมายเลข Wave ➜ คืนค่า `void` |
| `GameSessionManager.getWaveElapsedSec()` | ดึงเวลาที่เล่นไปแล้วใน Wave นี้ ➜ คืนค่า `number` (วินาที) |
| `GameSessionManager.addWaveElapsedSec(delta)` | เดินเวลา Wave ไปข้างหน้า ➜ คืนค่าเวลาสะสมล่าสุด `number` |

### 3. 👤 Player Runtime State
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `GameSessionManager.getPlayerHp()` | ดึง HP เลือดปัจจุบันของผู้เล่น ➜ คืนค่า `number` |
| `GameSessionManager.setPlayerHp(hp)` | ปรับเลือดผู้เล่น (เช่น เมื่อโดนตีหรือฟื้นฟู) ➜ คืนค่า `void` |
| `GameSessionManager.getPlayerXp()` | ดึง EXP สะสมปัจจุบัน ➜ คืนค่า `number` |
| `GameSessionManager.addPlayerXp(amount)` | เพิ่ม EXP ให้ผู้เล่น ➜ คืนค่า EXP รวมล่าสุด `number` |
| `GameSessionManager.getPlayerLevel()` | ดึงเลเวลปัจจุบันในรอบนี้ ➜ คืนค่า `number` |
| `GameSessionManager.setPlayerLevel(level)` | ปรับระดับเลเวลเมื่อเลเวลอัป ➜ คืนค่า `void` |
| `GameSessionManager.getPlayerPosition()` | ดึงพิกัดผู้เล่นบนแผนที่ ➜ คืนค่า `{ x: number, y: number }` |
| `GameSessionManager.setPlayerPosition(x, y)` | อัปเดตพิกัดตัวละครตามเฟรมการเดิน ➜ คืนค่า `void` |

### 4. 🎒 Loadout & Inventory State
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `GameSessionManager.getEquippedSkills()` | ดึงรายการสกิลที่ถืออยู่พร้อมเลเวล ➜ คืนค่า `EquippedSkillEntry[]` |
| `GameSessionManager.addOrUpgradeSkill(skillId)` | ติดตั้งสกิลใหม่หรืออัปเลเวลสกิลเดิม (+1) ➜ คืนค่าเลเวลใหม่ `number` |
| `GameSessionManager.getSkillLevel(skillId)` | เช็คเลเวลของสกิลที่ถืออยู่ ➜ คืนค่า `number` (0 ถ้าไม่ได้ถือ) |
| `GameSessionManager.getInventoryItemIds()` | ดึงไอเทมทั้งหมดที่ผู้เล่นเก็บได้ในด่าน ➜ คืนค่า `number[]` (Item IDs) |
| `GameSessionManager.setInventoryItemIds(ids)` | บันทึกรายการไอเทมที่ถือ ➜ คืนค่า `void` |
| `GameSessionManager.getSkillCooldowns()` | ดึงเวลาคูลดาวน์สกิลที่ค้างอยู่ ➜ คืนค่า `SkillCooldownSnapshot[]` |
| `GameSessionManager.getActiveStatusEffects()` | ดึงสถานะบัฟ/ดีบัฟที่ติดตัวอยู่ ➜ คืนค่า `ActiveStatusEffectSnapshot[]` |

### 5. 🎲 Rerolls, Skips & Run Gold (ตัวนับและเงินรอบนี้)
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `GameSessionManager.getRerollsUsed()` | ดึงจำนวนครั้งที่ใช้สุ่มการ์ดใหม่ (Reroll) ➜ คืนค่า `number` |
| `GameSessionManager.setRerollsUsed(count)` | อัปเดตจำนวนครั้งที่สุ่มการ์ดใหม่ ➜ คืนค่า `void` |
| `GameSessionManager.getSkipsUsed()` | ดึงจำนวนครั้งที่กดข้ามไม่รับสกิล (Skip) ➜ คืนค่า `number` |
| `GameSessionManager.setSkipsUsed(count)` | อัปเดตจำนวนครั้งที่กดข้าม ➜ คืนค่า `void` |
| `GameSessionManager.getRunGold()` | ดึงเงินทองที่สะสมได้เฉพาะในรอบนี้ ➜ คืนค่า `number` |
| `GameSessionManager.setRunGold(amount)` | อัปเดตเงินทองสะสมของรอบนี้ ➜ คืนค่า `void` |

---

## ภาคที่ 3: `SaveManager` (บันทึกลง LocalStorage & Auto-Save)
> **หน้าที่:** บันทึกและโหลดข้อมูลลง Storage ถาวร จัดการ Auto-Save เมื่อพับจอหรือปิดแอป และระบบเซฟเล่นค้าง (Continue)

### 1. 💾 Permanent Progression (เซฟถาวรระยะยาว)
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `SaveManager.load()` | อ่านข้อมูลเซฟถาวรทั้งหมดจาก LocalStorage ➜ คืนค่า `PermanentSaveData` |
| `SaveManager.addGold(amount)` | เพิ่ม/ลด เงินสะสมถาวร ➜ คืนค่า `void` |
| `SaveManager.unlockCharacter(id)` | ปลดล็อกตัวละครถาวร ➜ คืนค่า `boolean` (true = สำเร็จ, false = เคยปลดแล้ว) |
| `SaveManager.isCharacterUnlocked(id)` | เช็คว่าตัวละครนี้ปลดล็อกแล้วหรือไม่ ➜ คืนค่า `boolean` |
| `SaveManager.unlockClass(classId)` | ปลดล็อกคลาสถาวร ➜ คืนค่า `boolean` (true = สำเร็จ) |
| `SaveManager.isClassUnlocked(classId)` | เช็คว่าคลาสนี้ปลดล็อกแล้วหรือไม่ ➜ คืนค่า `boolean` |
| `SaveManager.unlockMap(mapId)` | ปลดล็อกแผนที่ถาวร ➜ คืนค่า `boolean` (true = สำเร็จ) |
| `SaveManager.isMapUnlocked(mapId)` | เช็คว่าแผนที่นี้ปลดล็อกแล้วหรือไม่ ➜ คืนค่า `boolean` |
| `SaveManager.updateSettings(settings)` | เซฟค่าปรับเสียง BGM/SFX ➜ คืนค่า `void` |

### 2. ⏱️ Active Run Snapshot & Auto-Save (เซฟชั่วคราวขณะเล่นในด่าน)
| วิธีเรียกใช้ (How to call) | หน้าที่และสิ่งที่ได้รับกลับมา (What you get) |
| :--- | :--- |
| `SaveManager.initAutoSaveListener(provider)` | ผูกระบบ Auto-save ดักจับพับจอมือถือ (`pause`) หรือปิดเบราว์เซอร์ (`beforeunload`) ➜ คืนค่า `void` |
| `SaveManager.saveCurrentRun(snapshot)` | บันทึกสถานะเกมค้างลง Storage (คีย์ `'ARKOM_CURRENT_RUN'`) ➜ คืนค่า `void` |
| `SaveManager.getCurrentRun()` | อ่านข้อมูลเกมที่เล่นค้างไว้ ➜ คืนค่า `ActiveRunSnapshot \| null` |
| `SaveManager.hasActiveRun()` | ตรวจสอบว่ามีเซฟเกมค้างอยู่ไหม (ใช้เปิดไฟปุ่ม Continue) ➜ คืนค่า `boolean` |
| `SaveManager.clearCurrentRun()` | ลบเซฟเกมค้างทิ้ง (เรียกเมื่อตาย Game Over หรือชนะ Victory) ➜ คืนค่า `void` |

---

### 💡 วงจรตัวอย่างการทำงานร่วมกัน (Complete Flow Example)

```typescript
// 1. เริ่มเล่นเกมใหม่ (Boot / Menu)
SaveManager.initAutoSaveListener(() => GameSessionManager.getSnapshot())
const hero = MasterDataManager.characters.get(1)
GameSessionManager.startNewSession({ characterId: 1, mapId: 1, initialHp: hero.classData.hp })

// 2. ขณะเล่นในด่าน (Gameplay)
GameSessionManager.setPlayerPosition(player.x, player.y)
GameSessionManager.setPlayerHp(90)
GameSessionManager.addPlayerXp(25)

// 3. ปิดเกมหรือพักหน้าจอ (Auto-save หรือกด Pause)
SaveManager.saveCurrentRun(GameSessionManager.getSnapshot()!)

// 4. กลับเข้ามาเล่นต่อ (Continue)
if (SaveManager.hasActiveRun()) {
  const savedState = SaveManager.getCurrentRun()!
  GameSessionManager.restoreFromSnapshot(savedState)
  // เลือด, EXP, เวฟ, ตำแหน่ง จะคืนค่ากลับมาเท่าเดิม 100%
}

// 5. เมื่อเล่นแพ้ (Game Over)
SaveManager.clearCurrentRun()
GameSessionManager.endSession()
```

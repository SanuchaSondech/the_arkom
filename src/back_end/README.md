# Back-End — คู่มือสำหรับ Front-End

## อ่านแค่นี้ก่อน

1. **import จาก `back_end/services` ที่เดียว** — ไม่ต้องเรียก `data_base` เอง
2. **ไม่ต้องส่งข้อมูลผู้เล่นมา** — Back-End รู้เองว่าเล่นตัวไหน สกิลเลเวลเท่าไหร่ เลือดเหลือเท่าไหร่
   Front-End บอกแค่ "เกิดอะไรขึ้น" เช่น สกิล 3 โดนผี 12
3. **ทุกเฟรมเรียก 4 อย่างนี้:**

   ```ts
   const wave = WaveService.tick(dt, จำนวนลูกน้องบนจอ)          // event ของ wave
   for (const id of SkillService.tickCooldowns(dt)) ยิงสกิล(id)  // สกิลที่ถึงเวลายิง
   GameService.tickPlayer(dt)                                    // ฟื้นเลือด + นาฬิกา
   hud.render(GameService.getHudState())                         // ค่าที่ HUD ต้องวาด
   ```

4. **เจออะไร เรียกอะไร:**

   | เกิดอะไรขึ้น | เรียก |
   | --- | --- |
   | เปิดเกม | `GameService.boot(this)` |
   | เลือกตัวละคร + แมพแล้วกดเริ่ม | `CharacterService.startSession(charId, mapId)` |
   | เข้าฉากเกม | `GameService.getSceneSetup()` |
   | สร้างผี | `CombatService.getEnemyStats(enemyId)` |
   | กระสุนโดนผี | `CombatService.processPlayerHit(skillId, enemyId)` |
   | ผีโดนตัวผู้เล่น | `CombatService.processEnemyHit(enemyId)` |
   | ผีตาย | `GameService.onEnemyKilled(enemyId)` |
   | เลเวลอัป | `SkillService.drawCards()` → `chooseCard()` / `chooseFallback()` / `skipCards()` / `rerollCards()` |
   | เปิดหีบ | `ItemService.openChest(type)` → `takeItem(itemId)` |
   | จบ wave | `GameService.isFinalWave()` ? `endRun(true)` : `WaveService.advanceWave()` |
   | ตาย | `GameService.endRun(false)` |

5. **ข้อควรระวัง**
   - หาข้อมูลไม่เจอ หรือกดซ้ำ จะได้ `null` / `[]` ไม่ throw — เช็กก่อนใช้
   - `tick()` กับ `getHudState()` คืน object ตัวเดิมทุกเฟรม ใช้ให้เสร็จในเฟรมนั้น
   - ตัวเลขเลือดที่ได้เป็นจำนวนเต็มเสมอ เอาไปแสดงได้เลย — ตัดสินว่าตายจาก `isDead`

รายละเอียดทีละฉากพร้อมโค้ดตัวอย่างอยู่ข้างล่าง

---

# รายละเอียด

```ts
import {
  GameService, CharacterService, MapService, WaveService, CombatService,
  SkillService, ItemService, SaveService, ProgressionService,
  WaveEventType, ChestType, type LevelUpCardDTO,
} from '../../../back_end/services'
import { GamePhase } from '../../../types'
```

| Service | ใช้ทำอะไร |
| --- | --- |
| `GameService` | เปิดเกม, หน้าเมนู, ตั้งค่า, ตั้งฉาก, HUD, หน้าพักเกม, ผีตาย, จบรอบ |
| `CharacterService` | หน้าเลือกตัวละคร, เริ่มรอบใหม่ |
| `MapService` | หน้าเลือกแมพ, ขอบแมพ |
| `WaveService` | loop ของ wave (เรียกทุกเฟรม), แผนสปอน, บอส |
| `CombatService` | ตีโดนผี, ผีตีโดนผู้เล่น, สเตตัสผีตอนสปอน |
| `SkillService` | การ์ดเลเวลอัป, คูลดาวน์สกิล |
| `ItemService` | เปิดหีบ, เก็บไอเทม |
| `SaveService` | เซฟ checkpoint, เปลี่ยนเฟสเกม |
| `ProgressionService` | เงิน, ปลดล็อกตัวละคร/แมพ |

## เปลี่ยนจากโค้ดเดิม

| ตอนนี้ Front-End เรียก | เปลี่ยนเป็น |
| --- | --- |
| `MasterDataManager.init(this)` + `SaveManager.load()` + `SaveManager.initAutoSaveListener(...)` | `GameService.boot(this)` |
| `SaveManager.load().gold`, `SaveManager.hasActiveRun()` | `GameService.getMenuInfo()` |
| `SaveManager.getCurrentRun()` + `GameSessionManager.restoreFromSnapshot(...)` | `GameService.continueRun()` |
| `SaveManager.updateSettings(...)` | `GameService.updateSettings(...)` |
| `MasterDataManager.getMap(...)`, `GameSessionManager.getPlayerPosition()`, `getPlayerHp()`, `getCurrentWave()` | `GameService.getSceneSetup()` |
| `hud.updateHP(hp, 100)` | `GameService.getHudState()` (มี `maxHp` จริง) |
| `GameSessionManager.setPlayerPosition(x, y)` | `GameService.savePlayerPosition(x, y)` |

## 1. BootScene

```ts
create() {
  GameService.boot(this)            // โหลด master data + เซฟ + เซฟอัตโนมัติตอนปิดแอป
  this.scene.start('MainMenuScene')
}
```

## 2. MainMenuScene

```ts
const menu = GameService.getMenuInfo()          // { gold, hasContinue, settings }
if (menu.hasContinue) { /* แสดงปุ่มเล่นต่อ */ }

onContinue() {
  if (GameService.continueRun()) this.scene.start('GameScene')
}

onToggleSfx() {
  const settings = GameService.updateSettings({ sfxVolume: menu.settings.sfxVolume > 0 ? 0 : 1 })
}
```

## 3. เลือกตัวละคร / เลือกแมพ

```ts
const characters = CharacterService.getSelectableCharacters()   // มี isUnlocked, className, abilityName
const preview = CharacterService.getPreviewStats(charId)        // สเตตัสไว้โชว์ก่อนเลือก
const maps = MapService.getSelectableMaps()                     // มี isUnlocked, canEnter

if (CharacterService.startSession(charId, mapId)) this.scene.start('GameScene')
```

## 4. GameScene — create()

```ts
create() {
  const setup = GameService.getSceneSetup()
  if (!setup) return this.scene.start('MainMenuScene')   // ไม่มีรอบที่กำลังเล่น

  this.physics.world.setBounds(0, 0, setup.mapWidth, setup.mapHeight)
  this.player = /* สร้างที่ */ (setup.spawnX, setup.spawnY)

  // แผนสปอนลูกน้องของ wave นี้: [{ enemyId, intervalSec, maxOnScreen }]
  this.spawnPlan = WaveService.getSpawnPlan()
}

spawnEnemy(enemyId: number) {
  const e = CombatService.getEnemyStats(enemyId)
  // e.maxHp, e.speed, e.attack, e.kind ('normal' | 'elite' | 'boss'), e.aiType, e.imagePath, e.spriteConfig
  // เลือดของผีแต่ละตัว Front-End ถือเองใน object ของผีตัวนั้น (เริ่มที่ e.maxHp)
}
```

## 5. GameScene — update() ทุกเฟรม

```ts
update(_time: number, deltaMs: number) {
  const wave = WaveService.tick(deltaMs / 1000, this.minions.countActive())

  for (const event of wave.events) {
    switch (event.type) {
      case WaveEventType.SPAWN_ELITE:     this.spawnEnemy(event.enemy!.id); break
      case WaveEventType.CLEAR_MINIONS:   this.minions.clear(true, true); break
      case WaveEventType.SPAWN_BOSS:      this.spawnEnemy(event.enemy!.id); break
      case WaveEventType.OPEN_BOSS_CHEST: this.openChest(ChestType.BOSS); break
      case WaveEventType.WAVE_COMPLETED:  this.onWaveCompleted(); break
    }
  }

  // สปอนลูกน้อง: ระยะห่างจริง = intervalSec × spawnIntervalScale (ผีเกิดถี่ขึ้นเรื่อยๆ จนปลาย wave)
  for (const entry of this.spawnPlan) {
    this.spawnTimer[entry.enemyId] = (this.spawnTimer[entry.enemyId] ?? 0) + deltaMs / 1000
    if (this.spawnTimer[entry.enemyId] >= entry.intervalSec * wave.spawnIntervalScale) {
      this.spawnTimer[entry.enemyId] = 0
      this.spawnEnemy(entry.enemyId)
    }
  }

  GameService.tickPlayer(deltaMs / 1000)   // ฟื้นเลือด + นาฬิกาช่วงอมตะ/ดูดเลือด — ต้องเรียกทุกเฟรม
  GameService.savePlayerPosition(this.player.x, this.player.y)
  this.hud.render(GameService.getHudState())
}
```

> `tick()` และ `getHudState()` คืน **ออบเจกต์ตัวเดิมทุกเฟรม** (เพื่อไม่ให้เกิด GC)
> ใช้ค่าให้เสร็จในเฟรมนั้น ห้ามเก็บ reference ไว้ใช้เฟรมถัดไป
>
> ตัวเลขเลือดทุกตัวที่ back_end ส่งให้ (`hp`, ฮีล, ดูดเลือด) เป็น **จำนวนเต็ม** เอาไปแสดงได้เลย
> เลือดจริงใน session เก็บทศนิยม (ฟื้นเลือด/ดูดเลือดทีละนิดจึงไม่หาย) back_end ปัดขึ้นให้ตอนส่ง
> ยังไม่ตายจะเห็นอย่างน้อย 1 เสมอ — ตัดสินว่าตายจาก `isDead` ไม่ใช่จาก `hp`

## 6. สกิลยิง / ตีโดนผี

```ts
// ทุกเฟรมตอนเกมกำลังเล่น: Back-End นับคูลดาวน์ให้ แล้วบอกว่าสกิลไหนต้องยิงเฟรมนี้
for (const skillId of SkillService.tickCooldowns(deltaMs / 1000)) {
  this.fireSkill(skillId)                     // สร้างกระสุน / เอฟเฟกต์ของสกิลนั้น
}
const leftSec = SkillService.getCooldownRemaining(skillId)   // วาดวงคูลดาวน์บน HUD

onBulletHit(skillId: number, enemy: EnemyObject) {
  // ตัวที่ 3 ไม่บังคับ: debuff ที่ผีตัวนี้ติดอยู่ (Front-End ถือไว้ในออบเจกต์ผีเอง)
  const hit = CombatService.processPlayerHit(skillId, enemy.enemyId, {
    vulnerabilityPct: enemy.vulnerabilityPct,   // เช่น 20 = รับดาเมจเพิ่ม 20%
    defenseDelta: enemy.defenseDelta,           // เช่น -30 = โดนลดเกราะ 30
  })
  if (!hit) return

  enemy.hp -= hit.damage.finalDamage
  this.showDamageText(hit.damage.finalDamage, hit.damage.isCritical)

  const fx = hit.effect
  if (fx?.effectType === 'debuff') enemy.vulnerabilityPct = fx.value           // หมดเวลาแล้วตั้งกลับเป็น 0
  if (fx?.effectType === 'dot')    enemy.startDot(fx.dotTickDamage, fx.dotTickMs, fx.remainingMs)  // ไม่คิดเกราะ
  if (fx?.effectType === 'slow')   enemy.speedMultiplier = fx.slowMultiplier  // คิดค่าต้านของผีแล้ว
  // lifesteal: Back-End ฮีลผู้เล่นให้แล้ว fx.lifesteal คือตัวเลข "+N" ที่โชว์ได้เลย (จำนวนเต็ม อาจเป็น 0)
  // ทุกเอฟเฟกต์: หมดเวลาใน fx.remainingMs ms, ติดซ้ำ = ตั้งเวลาใหม่ ไม่ทบซ้อน

  if (enemy.hp <= 0) this.onEnemyDied(enemy)
}
```

ลำดับการคิดดาเมจ (อยู่ใน `formulas/damage.ts` และหัวข้อ "ดาเมจ" ของเอกสารสูตร):

```
ดาเมจ = max(1, ⌊ ดิบ × (1 + โบนัสเรา%) × (1 + ผีรับเพิ่ม%) × คริ × M(เกราะ) ⌋)
M(เกราะ) = 30 / (30 + เกราะ)          ถ้าเกราะ ≥ 0  (ไม่มีเพดาน)
         = 2 − 30 / (30 − เกราะ)      ถ้าเกราะ < 0  (แรงขึ้นไม่เกิน 2 เท่า)
```

## 7. ผีตาย → EXP, เงิน, หีบ, เลเวลอัป

```ts
onEnemyDied(enemy: EnemyObject) {
  const result = GameService.onEnemyKilled(enemy.enemyId)
  if (!result) return
  // result: { xp, gold, chest, levelUps, progress }

  if (result.chest) this.dropChest(result.chest)       // ChestType.NORMAL | ChestType.ELITE
  if (result.levelUps > 0) this.openLevelUp(result.levelUps)
}
```

- ถ้าผีตัวนั้นเป็นบอส Back-End จะรู้เอง และ `tick()` ถัดไปจะส่ง `OPEN_BOSS_CHEST` มาให้
- หีบบอสมาทาง event นี้เท่านั้น `result.chest` ของบอสเป็น `null` เสมอ จะได้ไม่เปิดซ้ำ

## 8. เลเวลอัป (เลือกการ์ด)

```ts
openLevelUp(times: number) {
  SaveService.changePhaseAndSave(GamePhase.PAUSED_LEVEL_UP)   // หยุดเกม + เซฟกันแอปปิด
  const cards = SkillService.drawCards()
  for (const card of cards) {
    if (card.kind === 'skill') { /* card.skill, card.nextLevel, card.isNew, card.triggersBranch */ }
    else { /* การ์ดสำรอง: card.kind = 'heal' | 'gold', card.amount */ }
  }
  // สกิลไม่พอ 5 ใบ (เช่น เต็มหมดแล้ว) จะเติมการ์ดฮีล แล้วการ์ดเงินในช่องที่เหลือ ไม่เกิน 5 ใบ ไม่มีทางได้หน้าว่าง
  // ปุ่ม "สุ่มใหม่":   SkillService.getRerollsLeft() ครั้ง (ฟรี 2 ครั้งต่อรอบ)
  // ปุ่ม "ไม่รับสกิล": หัก SkillService.getSkipPenalty() EXP
}

onReroll() {
  const r = SkillService.rerollCards()   // null = สิทธิ์หมดแล้ว ใช้การ์ดชุดเดิมต่อ
  if (r) { /* แสดง r.cards ใหม่ และ r.rerollsLeft */ }
}

onSkip() {
  const r = SkillService.skipCards()     // { penalty, skipsUsed, xpDebt, nextPenalty, progress } | null (กดซ้ำ = null)
  // ปิดหน้าการ์ด (หรือเปิดชุดถัดไปถ้าเลเวลอัปหลายครั้ง)
}

onPickCard(card: LevelUpCardDTO) {
  if (card.kind === 'skill') {
    const r = SkillService.chooseCard(card.skill.id)   // { owned, level, branchOptions } | null
    if (!r) return                                     // กดซ้ำ / ไม่ใช่การ์ดในชุดนี้ → ไม่ทำอะไร
    if (r.branchOptions) { /* สกิลถึงเลเวล 5 ให้แสดงหน้าเลือกสายย่อย */ }
  } else {
    const r = SkillService.chooseFallback(card.kind)   // { kind, amount, hp, runGold } | null
  }
  // ถ้า times > 1 ให้เปิดการ์ดชุดใหม่อีกรอบ
}
// back_end จำการ์ดชุดที่ยื่นให้ไว้จนกว่าจะเลือก/ข้าม: เรียก drawCards() ซ้ำได้ชุดเดิม,
// เลือกการ์ดที่ไม่อยู่ในชุด หรือกดซ้ำหลังเลือกแล้ว จะได้ null (กันดับเบิลคลิกอัป 2 เลเวล)
```

## 9. หีบ + ไอเทม

```ts
openChest(type: ChestType) {
  SaveService.changePhaseAndSave(GamePhase.PAUSED_CHEST)
  const options = ItemService.openChest(type)   // ใช้ luck ของผู้เล่นให้เอง
}

onPickItem(itemId: number, type: ChestType) {
  const r = ItemService.takeItem(itemId)   // { itemIds, stats } | null — สเตตัสใหม่ทันที
  if (!r) return                           // กดซ้ำ / ไอเทมไม่อยู่ในหีบนี้ → ไม่ทำอะไร
  if (type === ChestType.BOSS) WaveService.notifyChestResolved()
}
```

## 10. โดนผีตี / จบ wave / จบรอบ

```ts
onPlayerTouched(enemy: EnemyObject) {
  // เรียกตามจังหวะ enemy.attackCooldown (ms) ของผีตัวนั้น
  const r = CombatService.processEnemyHit(enemy.enemyId)   // หักเลือดใน session ให้แล้ว
  if (r?.blocked) return                                   // อยู่ในช่วงอมตะ 300 ms หลังโดนครั้งก่อน
  if (r?.isDead) this.showGameOver(GameService.endRun(false))
}

onWaveCompleted() {
  if (GameService.isFinalWave()) this.showVictory(GameService.endRun(true))
  else {
    WaveService.advanceWave()
    this.spawnPlan = WaveService.getSpawnPlan()
  }
}
```

`endRun()` คิดโบนัสเงิน บันทึกเงินทั้งหมดลงเซฟ ลบเซฟค้าง และปิด session ให้เสร็จในตัว
คืน `{ isWin, wavesCleared, level, goldEarned, bonusGold, totalGold }` สำหรับหน้าสรุปผล

## 11. พักเกม

```ts
onPause() {
  SaveService.saveCheckpoint()
  const info = GameService.getPauseInfo()   // { stats, defenseReductionPct, skills, items, level, wave, runGold }
}

onExitToMenu() {
  SaveService.changePhaseAndSave(GamePhase.MAIN_MENU)   // เซฟไว้กด "เล่นต่อ" ได้
  this.scene.start('MainMenuScene')
}
```

## กติกาที่ควรรู้

- ฟังก์ชันที่หาข้อมูลไม่เจอจะคืน `null` หรือ `[]` ไม่ throw ให้เช็กก่อนใช้
- หน่วยเวลา: `tick(deltaSec)` และ `tickPlayer(deltaSec)` เป็นวินาที, `getInterval()` เป็นวินาที,
  `attackCooldown` ของผี และ `remainingMs` / `dotTickMs` ของเอฟเฟกต์เป็น ms
- ถ้ายังไม่เรียก `GameService.tickPlayer()` ทุกเฟรม เลือดจะไม่ฟื้น และช่วงอมตะ/เพดานดูดเลือดจะถูกปิดไว้
- เงินระหว่างรอบถูกบันทึกลงเซฟตอน `saveCheckpoint()`, `changePhaseAndSave(...)` และ `endRun()`
  ไม่ได้เขียนดิสก์ทุกครั้งที่ผีตาย
- สุ่มใหม่ / ไม่รับสกิล: ตอนนี้ Back-End จำจำนวนครั้งและหนี้ EXP ไว้เอง
  ถ้าปิดเกมแล้วกด "เล่นต่อ" ค่าเหล่านี้จะรีเซ็ต (รอ data_base เพิ่มช่องใน session — DB_REQUESTS.md ข้อ 4)

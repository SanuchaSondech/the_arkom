import Phaser from 'phaser'
import { SceneKey } from '../../../types'
import { GameService } from '../../../back_end/services'

import { SceneNavigator } from '../../core/navigation/SceneNavigator'
import { TactileButton } from '../../ui-kit/controls/TactileButton'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import { ComingSoonModal } from './ComingSoonModal'

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKey.MAIN_MENU })
  }

  create(): void {
    const { width, height } = this.scale
    const menuInfo = GameService.getMenuInfo()

    // 1. พื้นหลัง
    this.add.rectangle(width / 2, height / 2, width, height, THEME_COLORS.BG_DARK)

    // 2. ป้ายเวอร์ชัน (มุมบนซ้าย)
    this.add.text(32, 32, 'Version: 1.0.0 (Phase 1)', TYPOGRAPHY.BODY_MUTED)

    // 3. ยอดเงินคงเหลือในคลัง (มุมบนขวา)
    const goldText = `เงินอาคม: ${menuInfo.gold.toLocaleString()} ก้อน`
    this.add.text(width - 32, 32, goldText, {
      ...TYPOGRAPHY.BODY,
      color: THEME_COLORS.TEXT_GOLD,
    }).setOrigin(1, 0)

    // 4. โลโก้และชื่อเกม (กึ่งกลางบน)
    const title = this.add.text(width / 2, height * 0.28, 'ARKOM', TYPOGRAPHY.TITLE)
    title.setFontSize('72px')
    title.setOrigin(0.5)

    const subtitle = this.add.text(width / 2, height * 0.36, 'อาคม : หมอผี VS ผีไทย', TYPOGRAPHY.SUBHEADER)
    subtitle.setOrigin(0.5)

    // 5. ปุ่มเมนูหลัก (ตรงกลางล่าง)
    const startY = height * 0.48
    const spacing = 84

    // ปุ่มเริ่มเกม (Start Game)
    new TactileButton(
      this,
      width / 2,
      startY,
      'เริ่มเกม (Start Game)',
      () => {
        SceneNavigator.goTo(this, SceneKey.CHAR_SELECT)
      },
      { width: 340, height: 68 }
    )

    // ปุ่มเล่นต่อ (Continue) — แสดงเมื่อมีเซฟค้าง
    if (menuInfo.hasContinue) {
      new TactileButton(
        this,
        width / 2,
        startY + spacing,
        'เล่นต่อ (Continue)',
        () => {
          const continued = GameService.continueRun()
          if (continued) {
            const setup = GameService.getSceneSetup()
            if (setup) {
              SceneNavigator.goTo(this, SceneKey.RUN, {
                characterId: 1, // Default or restored
                mapId: setup.mapId,
              })
            }
          }
        },
        { width: 340, height: 68, borderColor: THEME_COLORS.GHOST_BASE }
      )
    }

    // ปุ่มความสำเร็จ (Achievements)
    new TactileButton(
      this,
      width / 2,
      startY + (menuInfo.hasContinue ? spacing * 2 : spacing),
      'ความสำเร็จ',
      () => {
        new ComingSoonModal(this, {
          title: 'ระบบความสำเร็จ',
          message: 'ระบบตราเกียรติยศและความสำเร็จอยู่ระหว่างการปลุกเสก!',
        })
      },
      { width: 340, height: 68, borderColor: THEME_COLORS.PANEL_BORDER }
    )

    // ปุ่มการตั้งค่าเสียงและระบบ (Settings)
    const settingsY = startY + (menuInfo.hasContinue ? spacing * 3 : spacing * 2)
    new TactileButton(
      this,
      width / 2,
      settingsY,
      'การตั้งค่า (Settings)',
      () => {
        this.scene.start(SceneKey.SETTINGS, { fromOverlay: false })
      },
      { width: 340, height: 68, borderColor: THEME_COLORS.GOLD_DARK }
    )

    // 6. ปุ่มด้านล่าง (Login & Social)
    new TactileButton(
      this,
      180,
      height - 60,
      'ข้อมูล Login',
      () => {
        new ComingSoonModal(this, {
          title: 'ระบบเชื่อมต่อบัญชี',
          message: 'ระบบเข้าสู่ระบบและบันทึกคลาวด์กำลังเตรียมการ!',
        })
      },
      { width: 200, height: 48, borderColor: THEME_COLORS.PANEL_BORDER }
    )

    new TactileButton(
      this,
      width - 180,
      height - 60,
      'ช่องทางติดตาม',
      () => {
        new ComingSoonModal(this, {
          title: 'ช่องทางติดตาม Arkom',
          message: 'ติดตามข่าวสารการอัปเดตและคอมมูนิตี้ได้เร็วๆ นี้!',
        })
      },
      { width: 200, height: 48, borderColor: THEME_COLORS.PANEL_BORDER }
    )
  }
}

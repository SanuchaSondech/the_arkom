import Phaser from 'phaser'
import { UI_PARAMS } from '../../core/parameters'
import { THEME_COLORS } from '../../ui-kit/theme/tokens'
import { TYPOGRAPHY } from '../../ui-kit/theme/typography'
import { TactileButton } from '../../ui-kit/controls/TactileButton'

export interface ComingSoonModalData {
  title?: string
  message?: string
}

/**
 * ComingSoonModal — หน้าต่างแจ้งเตือนฟีเจอร์ที่อยู่ระหว่างการพัฒนา
 */
export class ComingSoonModal extends Phaser.GameObjects.Container {
  private backdrop: Phaser.GameObjects.Rectangle
  private boxBg: Phaser.GameObjects.Rectangle
  private titleText: Phaser.GameObjects.Text
  private descText: Phaser.GameObjects.Text
  private okBtn: TactileButton

  constructor(scene: Phaser.Scene, data?: ComingSoonModalData) {
    const { width, height } = scene.scale
    super(scene, width / 2, height / 2)

    const p = UI_PARAMS.COMING_SOON_MODAL
    this.setDepth(p.DEPTH)

    // ม่านฉากหลัง
    this.backdrop = scene.add.rectangle(0, 0, width, height, p.VIGNETTE.COLOR, p.VIGNETTE.ALPHA)
    this.backdrop.setInteractive()
    this.add(this.backdrop)

    // กล่องแจ้งเตือน
    const box = p.MAIN_BOX
    this.boxBg = scene.add.rectangle(0, 0, box.WIDTH, box.HEIGHT, box.BG_COLOR, box.BG_ALPHA)
    this.boxBg.setStrokeStyle(box.BORDER_WIDTH, THEME_COLORS.GOLD_BASE)
    this.add(this.boxBg)

    const title = data?.title ?? 'กำลังปลุกเสกฟีเจอร์'
    this.titleText = scene.add.text(0, p.TITLE_Y, title, {
      ...TYPOGRAPHY.HEADER,
      fontSize: p.TITLE_FONT_SIZE,
      color: THEME_COLORS.TEXT_GOLD,
      stroke: THEME_COLORS.TEXT_STROKE,
      strokeThickness: p.TITLE_STROKE_THICKNESS,
    }).setOrigin(0.5)
    this.add(this.titleText)

    const desc = data?.message ?? 'ฟีเจอร์นี้อยู่ระหว่างการพัฒนา จะเปิดให้ใช้งานในอัปเดตถัดไป'
    this.descText = scene.add.text(0, p.DESC_Y, desc, {
      ...TYPOGRAPHY.BODY,
      fontSize: p.DESC_FONT_SIZE,
      color: THEME_COLORS.TEXT_PRIMARY,
      align: 'center',
      wordWrap: { width: box.WIDTH - 40 },
    }).setOrigin(0.5)
    this.add(this.descText)

    this.okBtn = new TactileButton(
      scene,
      0,
      p.BUTTON_Y,
      'ตกลง',
      () => this.close(),
      {
        width: p.BUTTON_WIDTH,
        height: p.BUTTON_HEIGHT,
        bgColor: THEME_COLORS.GOLD_DARK,
        borderColor: THEME_COLORS.GOLD_BRIGHT,
        textColor: THEME_COLORS.TEXT_GOLD,
        fontSize: p.BUTTON_FONT_SIZE,
      }
    )
    this.add(this.okBtn)

    scene.add.existing(this)
  }

  public close(): void {
    this.destroy()
  }
}

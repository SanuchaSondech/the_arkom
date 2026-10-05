import type Phaser from 'phaser'
import { THEME_COLORS } from './tokens'

export const TYPOGRAPHY = {
  TITLE: {
    fontFamily: 'Arial, sans-serif',
    fontSize: '48px',
    color: THEME_COLORS.TEXT_GOLD,
    stroke: THEME_COLORS.TEXT_STROKE,
    strokeThickness: 6,
    shadow: { offsetX: 3, offsetY: 3, color: '#000000', blur: 8, fill: true },
  } as Phaser.Types.GameObjects.Text.TextStyle,

  HEADER: {
    fontFamily: 'Arial, sans-serif',
    fontSize: '32px',
    color: THEME_COLORS.TEXT_PRIMARY,
    stroke: THEME_COLORS.TEXT_STROKE,
    strokeThickness: 5,
    shadow: { offsetX: 2, offsetY: 2, color: '#000000', blur: 6, fill: true },
  } as Phaser.Types.GameObjects.Text.TextStyle,

  SUBHEADER: {
    fontFamily: 'Arial, sans-serif',
    fontSize: '24px',
    color: THEME_COLORS.TEXT_GOLD,
    stroke: THEME_COLORS.TEXT_STROKE,
    strokeThickness: 4,
  } as Phaser.Types.GameObjects.Text.TextStyle,

  BODY: {
    fontFamily: 'Arial, sans-serif',
    fontSize: '20px',
    color: THEME_COLORS.TEXT_PRIMARY,
    stroke: THEME_COLORS.TEXT_STROKE,
    strokeThickness: 3,
  } as Phaser.Types.GameObjects.Text.TextStyle,

  BODY_MUTED: {
    fontFamily: 'Arial, sans-serif',
    fontSize: '18px',
    color: THEME_COLORS.TEXT_MUTED,
    stroke: THEME_COLORS.TEXT_STROKE,
    strokeThickness: 2,
  } as Phaser.Types.GameObjects.Text.TextStyle,

  BUTTON: {
    fontFamily: 'Arial, sans-serif',
    fontSize: '22px',
    color: THEME_COLORS.TEXT_PRIMARY,
    stroke: THEME_COLORS.TEXT_STROKE,
    strokeThickness: 4,
  } as Phaser.Types.GameObjects.Text.TextStyle,
}

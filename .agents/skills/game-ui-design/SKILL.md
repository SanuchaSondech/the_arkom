---
name: game-ui-design
description: >
  Professional game interface design that eliminates the "AI web-slop / pasted web page" look.
  Provides game UI/UX principles, Phaser 3 canvas-native UI patterns (Containers, NineSlice,
  tactile button juice, layered health bars, thematic modal popups), dark fantasy Thai horror
  visual styling, readable game typography, and anti-patterns to avoid. Use when designing or
  implementing game UI, HUD, menus, pause screens, level-up cards, item tooltips, or any visual
  interface elements for Phaser games.
---

# Game UI Design (Anti-Web Slop & Immersive Game Interface)

## 1. The Core Philosophy: A Game UI is Not a Website

A game UI must feel **diegetic, tactile, and forged from the game's world**—never like a Tailwind/Bootstrap admin dashboard or a flat SaaS landing page pasted on top of a canvas.

### The "AI Web Page in a Game" Tells (What to KILL immediately):
1. **Generic Modern Web Tells:**
   - Smooth pastel cards with `border-radius: 12px` and 1px generic gray borders.
   - Modern corporate sans-serif fonts (Inter, Roboto, Space Grotesk) floating naked without stroke or shadow.
   - Indigo-to-violet linear gradients (`#6366f1` to `#8b5cf6`).
   - Flat glassmorphism with vague white glows.
   - Tiny web pill badges (`bg-blue-100 text-blue-800 rounded-full`).
2. **Lifeless Interaction Tells:**
   - Buttons that only change opacity on hover (`opacity: 0.8`) with zero tactile movement.
   - Modals that snap into existence or use a boring CSS fade-in with no weight.
   - Health bars that are plain solid rectangles without frame, fill textures, or damage-delay ghost bars.
3. **Detached Architecture:**
   - Heavy HTML/DOM overlays covering the game canvas that cause input capture bugs, scaling desync, and blur on zoom. Game UI should live **natively inside Phaser** using UI Containers, NineSlice, and high-DPI scaling.

---

## 2. Visual Rules for Dark Fantasy & Thai Horror (Arkom Style)

### A. Thematic Palettes & Materials
* **Background Panels:** Weathered dark wood, ancient stone slate, blackened iron, aged parchment (`#121014`, `#1a1612`, `#241c18`).
* **Borders & Frames:** Tarnished antique gold (`#c29947`, `#dfb76c`), blood rust bronze (`#87442b`), or engraved talisman motifs. Never a 1px flat solid line.
* **Glows & Arcane Accents:**
  - Holy / Protection: Talismanic gold amber (`#ffb703`, `#ffeaa7`)
  - Ghostly / Necromancy: Ethereal spirit green (`#2ec4b6`, `#00f5d4`, `#38ef7d`)
  - Curse / Danger / Boss: Blood crimson (`#e63946`, `#d90429`, `#720026`)
  - Mana / Mystery: Indigo spirit flame (`#4361ee`, `#7209b7`)

### B. Game Typography Rules
In game rendering, backgrounds constantly move and vary in brightness. Plain text becomes unreadable:
1. **Always Use Text Stroke & Shadow:**
   - Every primary text label MUST have a dark outline: `stroke: '#050305'`, `strokeThickness: 4` (or 6 for headers).
   - Use high-contrast fill colors (antique parchment `#f8f9fa`, gold `#ffd166`, danger red `#ff4d6d`).
   - Add a subtle drop shadow (`shadow: { offsetX: 2, offsetY: 2, color: '#000000', blur: 4, fill: true }`).
2. **Typography Hierarchy:**
   - Headers: Heavy, impactful, stylized (Thai antique/gothic feel, all-caps or majestic).
   - Numbers & Stats: Bold, clean, immediately readable at high combat speeds.
   - Flavor Text: Italicized muted gold or parchment gray, separated by an ornate divider line.

---

## 3. Tactile Feedback & "Juice" for Game UI

Every UI element the player touches must react with weight:

### A. Button Micro-Interactions (Phaser Pattern)
```typescript
// Tactile button: Scale pop + Audio hook + Frame shift
buttonContainer.setSize(width, height);
buttonContainer.setInteractive({ useHandCursor: true });

buttonContainer.on('pointerover', () => {
    // 1. Gentle swell and brighten
    scene.tweens.add({
        targets: buttonContainer,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
        ease: 'Quad.easeOut'
    });
    // Play subtle hover tick sound
});

buttonContainer.on('pointerout', () => {
    scene.tweens.add({
        targets: buttonContainer,
        scaleX: 1.0,
        scaleY: 1.0,
        duration: 120,
        ease: 'Quad.easeIn'
    });
});

buttonContainer.on('pointerdown', () => {
    // 2. Punchy squash on press
    scene.tweens.add({
        targets: buttonContainer,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 60,
        ease: 'Quad.easeIn'
    });
});

buttonContainer.on('pointerup', () => {
    // 3. Elastic spring back + click sound + execute action
    scene.tweens.add({
        targets: buttonContainer,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
        ease: 'Back.easeOut',
        onComplete: () => {
            onClick();
        }
    });
});
```

### B. Health & Resource Bars (The Two-Layer Delayed Bar)
Never show a single jumping bar when damage is dealt. Use the **Fighting Game / Souls-like Delayed Ghost Bar**:
1. Top layer: Instant green/red health bar moves immediately to `currentHp / maxHp`.
2. Bottom layer: Pale white or yellow ghost bar waits for `300ms`, then smoothly tweens down to match the top layer over `400ms`.
3. Critical health (< 25%): Pulse the bar's glow or tint with a throbbing heartbeat tween.

### C. Modals & Level-Up Upgrade Cards
* **Backdrop:** Dark vignette (`#000000` with 0.7 alpha) with a subtle slow-motion or pause effect.
* **Entrance:** Cards do not just appear; they deal out like physical cards:
  - Staggered entrance (`delay: index * 80ms`).
  - Slight initial rotation (`angle: Phaser.Math.Between(-3, 3)`), settling to 0.
  - Scale from `0.6` to `1.0` with `Back.easeOut`.
* **Selection:** When a card is chosen, flash it bright white (`setTintFill(0xffffff)` for 80ms), scale it up, while unselected cards fade out downward.

---

## 4. Phaser 3 UI Architecture & Layout Patterns

### A. Use UI Containers & Dedicated UI Camera
To keep UI crisp and unaffected by the gameplay world camera (zoom, rotation, shake):
1. **Option 1 (UI Scene):** Run a parallel `UIScene` on top of `GameScene` (`this.scene.launch('UIScene')`). The UI scene never moves or shakes when the game camera shakes from explosions.
2. **Option 2 (Scroll Factor 0):** Every root UI container in the game scene must call:
   ```typescript
   container.setScrollFactor(0);
   container.setDepth(1000); // Always above game entities
   ```

### B. Responsive Screen Anchors (Resolution Independent)
Never use hardcoded pixel coordinates like `x = 640, y = 360` for screen borders.
Use **Anchors relative to viewport size**:
```typescript
const { width, height } = scene.scale;

// Top-Left (Player Avatar & HP):
playerHud.setPosition(24, 24);

// Top-Center (Timer & Wave counter):
waveTracker.setPosition(width / 2, 24);

// Top-Right (Gold / Kill count / Pause button):
statsTracker.setPosition(width - 24, 24);

// Bottom-Center (Skill Cooldown Bar):
skillBar.setPosition(width / 2, height - 48);

// Handle window resize dynamically:
scene.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
    repositionUI(gameSize.width, gameSize.height);
});
```

### C. NineSlice for Thematic Frames
Instead of drawing primitive rectangles, use Phaser 3's native `NineSlice` (available in Phaser 3.60+):
```typescript
// Slices a 3x3 grid from an ornate border texture without distorting ornate corners
const panel = scene.add.nineslice(
    x, y,
    'ui_frame_dark_gold', // Key of 9-slice texture
    0,                    // Frame
    width, height,        // Target dimensions
    16, 16, 16, 16        // Left, Right, Top, Bottom corner margins
);
```

---

## 5. Checklist Before Declaring Game UI "Done"

- [ ] Does the UI look like it belongs in the dark fantasy game world (not a web dashboard)?
- [ ] Is all text clearly legible against any bright or dark moving background (stroke + shadow applied)?
- [ ] Do buttons have clear hover and press states with tactile audio-visual punch?
- [ ] Does the HUD adapt cleanly if the screen resolution or aspect ratio changes?
- [ ] Are modal cards animated in with weight and staggered easing instead of instant popping?
- [ ] Does health loss show a delayed ghost damage bar?
- [ ] Is input handling isolated so clicking UI doesn't accidentally trigger character movement/attacks underneath?

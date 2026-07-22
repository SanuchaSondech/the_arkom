import Phaser from 'phaser';
class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
    }
    create() {
        this.add.text(400, 300, 'Arkom Game Initialized', {
            fontSize: '32px',
            color: '#00ff88',
        }).setOrigin(0.5);
    }
}
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: false,
        },
    },
    scene: MainScene,
};
new Phaser.Game(config);
//# sourceMappingURL=main.js.map
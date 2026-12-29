import Phaser from 'phaser';
import { ensureSharedTextures } from '../components/textures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public create(): void {
    ensureSharedTextures(this);
    const startDirect = this.registry.get('autostart') === true;
    if (startDirect) {
      this.scene.start('GameScene', { levelId: this.registry.get('initialLevelId') ?? 1 });
    } else {
      this.scene.start('MenuScene');
    }
  }
}

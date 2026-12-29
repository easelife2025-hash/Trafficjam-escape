import Phaser from 'phaser';
import { LEVELS, PALETTE } from '../data/levels';
import { BoardMetrics, VehicleSprite } from '../components/VehicleSprite';
import { BoundaryExit } from '../types';

/**
 * Ambient sunlit parking courtyard backdrop rendered live on the title screen.
 * Mirrors Level 1 with rectangular bays, boundary exits, and directional arrows.
 */
export class MenuScene extends Phaser.Scene {
  private bgLayer!: Phaser.GameObjects.Graphics;
  private asphaltTile!: Phaser.GameObjects.TileSprite;
  private shrubs: Phaser.GameObjects.Image[] = [];
  private vehicles: VehicleSprite[] = [];
  private exitArrows!: Phaser.GameObjects.Graphics;
  private metrics: BoardMetrics = { originX: 0, originY: 0, cellSize: 72, cols: 6, rows: 6 };
  private arrowPhase = 0;

  constructor() {
    super({ key: 'MenuScene' });
  }

  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.plazaBgHex);
    this.bgLayer = this.add.graphics();
    this.asphaltTile = this.add.tileSprite(0, 0, 400, 400, 'asphalt-tile').setOrigin(0, 0);
    this.exitArrows = this.add.graphics();

    const level = LEVELS[0];
    this.metrics = { originX: 0, originY: 0, cellSize: 72, cols: level.cols, rows: level.rows };
    this.vehicles = level.vehicles.map((v) => {
      const sprite = new VehicleSprite(this, v, this.metrics);
      sprite.getHitZone().disableInteractive();
      return sprite;
    });

    // Corner courtyard foliage (reset so returning to MenuScene reuses 4 shrubs cleanly)
    this.shrubs = [];
    for (let i = 0; i < 4; i++) {
      const img = this.add.image(0, 0, 'shrub-cluster').setAlpha(0.95);
      this.shrubs.push(img);
    }

    this.layoutScene();
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.shrubs = [];
      this.vehicles = [];
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.arrowPhase += dt * 3.2;
    this.drawExitArrows();

    // Gentle living breeze sway on courtyard foliage
    this.shrubs.forEach((s, idx) => {
      s.setRotation(Math.sin(this.arrowPhase * 0.35 + idx * 1.3) * 0.035);
    });
  }

  private handleResize(): void {
    this.layoutScene();
  }

  private layoutScene(): void {
    const level = LEVELS[0];
    const { cols, rows, exits } = level;
    const w = this.scale.width;
    const h = this.scale.height;
    const margin = Math.min(w, h) * 0.14;
    const availW = Math.max(240, w - margin * 1.5);
    const availH = Math.max(240, h - margin * 1.2);
    const cellSize = Math.max(40, Math.floor(Math.min(availW / cols, availH / rows, 620 / Math.max(cols, rows))));
    const boardW = cellSize * cols;
    const boardH = cellSize * rows;
    const originX = Math.round((w - boardW) / 2);
    const originY = Math.round((h - boardH) / 2);

    this.metrics = { originX, originY, cellSize, cols, rows };
    this.asphaltTile.setPosition(originX, originY);
    this.asphaltTile.setSize(boardW, boardH);

    const g = this.bgLayer;
    g.clear();

    // Soft concrete plaza paving lines
    g.lineStyle(1, 0xc9d0ca, 0.7);
    const tileStep = Math.max(48, Math.round(cellSize * 0.9));
    for (let x = 0; x <= w; x += tileStep) {
      g.lineBetween(x, 0, x, h);
    }
    for (let y = 0; y <= h; y += tileStep) {
      g.lineBetween(0, y, w, y);
    }

    const curb = Math.max(16, Math.round(cellSize * 0.28));

    // Outer courtyard shadow
    g.fillStyle(0x1f272e, 0.12);
    g.fillRoundedRect(originX - curb + 10, originY - curb + 12, boardW + curb * 2, boardH + curb * 2, 22);

    // Sidewalk apron
    g.fillStyle(PALETTE.sidewalkHex, 1);
    g.fillRoundedRect(originX - curb, originY - curb, boardW + curb * 2, boardH + curb * 2, 20);
    g.lineStyle(2, 0xc7cec8, 1);
    g.strokeRoundedRect(originX - curb, originY - curb, boardW + curb * 2, boardH + curb * 2, 20);

    // Boundary exit driveways
    for (const ex of exits) {
      this.drawExitDriveway(g, ex, originX, originY, boardW, boardH, cellSize, curb, w, h);
    }

    // Subtle bay grid markings on asphalt
    g.lineStyle(2, 0xe8e4d8, 0.18);
    for (let i = 1; i < cols; i++) {
      g.lineBetween(originX + i * cellSize, originY + 8, originX + i * cellSize, originY + boardH - 8);
    }
    for (let j = 1; j < rows; j++) {
      g.lineBetween(originX + 8, originY + j * cellSize, originX + boardW - 8, originY + j * cellSize);
    }

    // Highlight hero exit lane subtly
    const hero = level.vehicles.find((v) => v.isTarget);
    if (hero) {
      const exitY = originY + hero.y * cellSize;
      g.fillStyle(0xe04632, 0.1);
      g.fillRect(originX, exitY + 2, boardW, cellSize - 4);
    }

    // Position decorative courtyard trees around lot perimeter
    const treeScale = Math.max(0.55, Math.min(1.05, cellSize / 76));
    const treeCoords = [
      { x: originX - curb - 36 * treeScale, y: originY - curb - 12 * treeScale },
      { x: originX + boardW + curb + 34 * treeScale, y: originY - curb + 10 * treeScale },
      { x: originX - curb - 32 * treeScale, y: originY + boardH + curb - 10 * treeScale },
      { x: originX + boardW + curb + 38 * treeScale, y: originY + boardH + curb + 4 * treeScale },
    ];
    this.shrubs.forEach((s, i) => {
      s.setPosition(treeCoords[i].x, treeCoords[i].y);
      s.setScale(treeScale);
    });

    this.vehicles.forEach((v) => v.applyMetrics(this.metrics, false));
    this.drawExitArrows();
  }

  private drawExitDriveway(
    g: Phaser.GameObjects.Graphics,
    ex: BoundaryExit,
    originX: number,
    originY: number,
    boardW: number,
    boardH: number,
    cellSize: number,
    curb: number,
    w: number,
    h: number
  ): void {
    const shoulder = curb * 0.42;
    if (ex.dir === 'right') {
      const ey = originY + ex.index * cellSize;
      const dw = w - (originX + boardW) + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(originX + boardW - 1, ey, dw, cellSize);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(originX + boardW, ey - shoulder, dw, shoulder);
      g.fillRect(originX + boardW, ey + cellSize, dw, shoulder);
    } else if (ex.dir === 'left') {
      const ey = originY + ex.index * cellSize;
      const dw = originX + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(-20, ey, dw, cellSize);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(-20, ey - shoulder, dw, shoulder);
      g.fillRect(-20, ey + cellSize, dw, shoulder);
    } else if (ex.dir === 'up') {
      const exX = originX + ex.index * cellSize;
      const dh = originY + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(exX, -20, cellSize, dh);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(exX - shoulder, -20, shoulder, dh);
      g.fillRect(exX + cellSize, -20, shoulder, dh);
    } else {
      const exX = originX + ex.index * cellSize;
      const dh = h - (originY + boardH) + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(exX, originY + boardH - 1, cellSize, dh);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(exX - shoulder, originY + boardH, shoulder, dh);
      g.fillRect(exX + cellSize, originY + boardH, shoulder, dh);
    }
  }

  private drawExitArrows(): void {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const g = this.exitArrows;
    g.clear();

    for (const ex of LEVELS[0].exits) {
      for (let i = 0; i < 2; i++) {
        const pulse = (Math.sin(this.arrowPhase - i * 0.9) + 1) / 2;
        const alpha = 0.25 + pulse * 0.65;
        const sz = cellSize * 0.14;
        const offset = cellSize * 0.2 + i * (cellSize * 0.28);
        g.lineStyle(Math.max(2.5, cellSize * 0.05), 0xe3a52d, alpha);

        if (ex.dir === 'right') {
          const ax = originX + cols * cellSize + offset;
          const ay = originY + (ex.index + 0.5) * cellSize;
          g.beginPath();
          g.moveTo(ax - sz * 0.45, ay - sz);
          g.lineTo(ax + sz * 0.45, ay);
          g.lineTo(ax - sz * 0.45, ay + sz);
          g.strokePath();
        } else if (ex.dir === 'left') {
          const ax = originX - offset;
          const ay = originY + (ex.index + 0.5) * cellSize;
          g.beginPath();
          g.moveTo(ax + sz * 0.45, ay - sz);
          g.lineTo(ax - sz * 0.45, ay);
          g.lineTo(ax + sz * 0.45, ay + sz);
          g.strokePath();
        } else if (ex.dir === 'up') {
          const ax = originX + (ex.index + 0.5) * cellSize;
          const ay = originY - offset;
          g.beginPath();
          g.moveTo(ax - sz, ay + sz * 0.45);
          g.lineTo(ax, ay - sz * 0.45);
          g.lineTo(ax + sz, ay + sz * 0.45);
          g.strokePath();
        } else {
          const ax = originX + (ex.index + 0.5) * cellSize;
          const ay = originY + rows * cellSize + offset;
          g.beginPath();
          g.moveTo(ax - sz, ay - sz * 0.45);
          g.lineTo(ax, ay + sz * 0.45);
          g.lineTo(ax + sz, ay - sz * 0.45);
          g.strokePath();
        }
      }
    }
  }
}

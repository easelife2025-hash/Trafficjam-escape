import Phaser from 'phaser';
import { CardinalDir, VehicleRule, VehicleStyle } from '../types';

function adjustHexColor(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (num & 255) + delta));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}



function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function ensureSharedTextures(scene: Phaser.Scene): void {
  // Subtle speckled asphalt tile texture
  if (!scene.textures.exists('asphalt-tile')) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#363e47';
    ctx.fillRect(0, 0, size, size);

    // Deterministic mineral grain
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 650; i++) {
      const px = Math.floor(rand() * size);
      const py = Math.floor(rand() * size);
      const bright = rand() > 0.45;
      ctx.fillStyle = bright
        ? `rgba(255, 255, 255, ${(rand() * 0.045).toFixed(3)})`
        : `rgba(12, 16, 20, ${(rand() * 0.14).toFixed(3)})`;
      ctx.fillRect(px, py, rand() > 0.8 ? 2 : 1, 1);
    }
    scene.textures.addCanvas('asphalt-tile', canvas);
  }

  // Crisp square particle texture
  if (!scene.textures.exists('particle-rect')) {
    const canvas = document.createElement('canvas');
    canvas.width = 12;
    canvas.height = 12;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    roundRectPath(ctx, 1, 1, 10, 10, 3);
    ctx.fill();
    scene.textures.addCanvas('particle-rect', canvas);
  }

  // Soft circle dust puff
  if (!scene.textures.exists('particle-puff')) {
    const canvas = document.createElement('canvas');
    canvas.width = 24;
    canvas.height = 24;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(12, 12, 2, 12, 12, 11);
    grad.addColorStop(0, 'rgba(244, 240, 232, 0.9)');
    grad.addColorStop(1, 'rgba(244, 240, 232, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 24, 24);
    scene.textures.addCanvas('particle-puff', canvas);
  }

  // Subtle translucent warm exhaust puff for idling vehicles
  if (!scene.textures.exists('exhaust-puff')) {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(10, 10, 1, 10, 10, 9.5);
    grad.addColorStop(0, 'rgba(236, 240, 243, 0.74)');
    grad.addColorStop(0.55, 'rgba(216, 222, 226, 0.34)');
    grad.addColorStop(1, 'rgba(216, 222, 226, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 20, 20);
    scene.textures.addCanvas('exhaust-puff', canvas);
  }

  // Architectural courtyard shrub/tree cluster
  if (!scene.textures.exists('shrub-cluster')) {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const ctx = canvas.getContext('2d')!;
    // Ground shadow
    ctx.fillStyle = 'rgba(25, 34, 29, 0.20)';
    ctx.beginPath();
    ctx.ellipse(53, 56, 31, 28, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Base canopy
    const puffs = [
      { x: 46, y: 48, r: 24, c: '#3f624c' },
      { x: 34, y: 39, r: 17, c: '#4f785d' },
      { x: 58, y: 41, r: 16, c: '#487056' },
      { x: 43, y: 57, r: 16, c: '#3d5e48' },
      { x: 46, y: 36, r: 13, c: '#659071' },
      { x: 36, y: 34, r: 9, c: '#7ca787' },
    ];
    for (const p of puffs) {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    scene.textures.addCanvas('shrub-cluster', canvas);
  }

  // Crisp tutorial pointer hand texture (fingertip around x=24, y=14)
  if (!scene.textures.exists('tutorial-hand')) {
    const canvas = document.createElement('canvas');
    canvas.width = 88;
    canvas.height = 88;
    const ctx = canvas.getContext('2d')!;

    ctx.save();
    ctx.translate(4, 2);

    // Subtle ground shadow
    ctx.save();
    ctx.translate(3, 5);
    ctx.fillStyle = 'rgba(15, 22, 28, 0.34)';
    drawHandPath(ctx);
    ctx.fill();
    ctx.restore();

    // Soft ivory hand body with dark slate contour
    const handGrad = ctx.createLinearGradient(14, 8, 56, 72);
    handGrad.addColorStop(0, '#ffffff');
    handGrad.addColorStop(0.65, '#f6f3e8');
    handGrad.addColorStop(1, '#e1ddd0');
    ctx.fillStyle = handGrad;
    drawHandPath(ctx);
    ctx.fill();

    ctx.strokeStyle = '#1f272e';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Subtle finger crease accents
    ctx.strokeStyle = 'rgba(31, 39, 46, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(35, 36);
    ctx.lineTo(35, 48);
    ctx.moveTo(45, 39);
    ctx.lineTo(45, 49);
    ctx.moveTo(55, 43);
    ctx.lineTo(54, 52);
    ctx.stroke();

    ctx.restore();
    scene.textures.addCanvas('tutorial-hand', canvas);
  }
}

function drawHandPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  // Index finger pointing up-left
  ctx.moveTo(19, 12);
  ctx.quadraticCurveTo(23, 5, 28, 11);
  ctx.lineTo(32, 33);
  // Middle knuckle
  ctx.quadraticCurveTo(36, 29, 41, 34);
  ctx.lineTo(42, 37);
  // Ring knuckle
  ctx.quadraticCurveTo(46, 32, 51, 37);
  ctx.lineTo(52, 41);
  // Pinky knuckle
  ctx.quadraticCurveTo(56, 36, 61, 41);
  ctx.lineTo(61, 56);
  // Palm right & wrist bottom
  ctx.quadraticCurveTo(60, 71, 45, 74);
  ctx.lineTo(28, 74);
  ctx.quadraticCurveTo(20, 71, 17, 58);
  // Thumb tucking out left
  ctx.lineTo(10, 48);
  ctx.quadraticCurveTo(7, 42, 13, 39);
  ctx.quadraticCurveTo(18, 38, 21, 44);
  ctx.lineTo(19, 12);
  ctx.closePath();
}

export function getOrCreateVehicleTexture(
  scene: Phaser.Scene,
  style: VehicleStyle,
  length: 2 | 3 | 4,
  dir: CardinalDir,
  color: string,
  accentColor?: string,
  rule: VehicleRule = 'normal',
  includeStaticShadowAndWheels = true
): string {
  const key = `veh_${style}_${length}_${dir}_${color}_${accentColor ?? ''}_${rule}_${includeStaticShadowAndWheels ? 's1' : 's0'}`;
  if (scene.textures.exists(key)) return key;

  // Draw horizontally at generous high DPI, then rotate canvas if vertical
  const unit = 104;
  const pad = 16;
  const bodyW = unit * length - 14;
  const bodyH = unit - 24;
  const canvasW = unit * length + pad * 2;
  const canvasH = unit + pad * 2;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = canvasW;
  hCanvas.height = canvasH;
  const ctx = hCanvas.getContext('2d')!;

  const ox = (canvasW - bodyW) / 2;
  const oy = (canvasH - bodyH) / 2;

  if (includeStaticShadowAndWheels) {
    // 1. Directional afternoon drop shadow (sun from top-left)
    ctx.fillStyle = 'rgba(13, 18, 24, 0.36)';
    roundRectPath(ctx, ox + 5, oy + 7, bodyW, bodyH, style === 'bus' ? 14 : 20);
    ctx.fill();

    // 2. Recessed tires protruding slightly on top/bottom edges
    ctx.fillStyle = '#1b2025';
    const wheelW = length >= 3 ? 34 : 28;
    const wheelH = 9;
    const wheelPositions =
      length === 4
        ? [ox + 34, ox + bodyW * 0.44 - 16, ox + bodyW - 68]
        : length === 3
        ? [ox + 34, ox + bodyW - 68]
        : [ox + 26, ox + bodyW - 54];
    for (const wx of wheelPositions) {
      roundRectPath(ctx, wx, oy - 3.5, wheelW, wheelH, 3);
      ctx.fill();
      roundRectPath(ctx, wx, oy + bodyH - 5.5, wheelW, wheelH, 3);
      ctx.fill();
    }
  }

  // Subtle metallic rear tailpipe tip (bottom-left of horizontal body = rear-left of driver)
  ctx.fillStyle = '#3c434a';
  roundRectPath(ctx, ox - 4, oy + 18, 6, 5, 2);
  ctx.fill();

  // 3. Side mirrors
  ctx.fillStyle = adjustHexColor(color, -24);
  const mirrorX = style === 'bus' ? ox + bodyW - 30 : ox + bodyW - 56;
  roundRectPath(ctx, mirrorX, oy - 8, 12, 9, 4);
  ctx.fill();
  roundRectPath(ctx, mirrorX, oy + bodyH - 1, 12, 9, 4);
  ctx.fill();

  // 4. Outer chassis silhouette & metallic bevel
  const bodyGrad = ctx.createLinearGradient(0, oy, 0, oy + bodyH);
  bodyGrad.addColorStop(0, adjustHexColor(color, 26));
  bodyGrad.addColorStop(0.28, color);
  bodyGrad.addColorStop(0.82, adjustHexColor(color, -18));
  bodyGrad.addColorStop(1, adjustHexColor(color, -38));

  const bodyRadius = style === 'bus' ? 13 : style === 'van' ? 15 : 21;
  ctx.fillStyle = bodyGrad;
  roundRectPath(ctx, ox, oy, bodyW, bodyH, bodyRadius);
  ctx.fill();

  // Subtle dark crisp contour
  ctx.strokeStyle = 'rgba(15, 22, 28, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner top sheen edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, ox + 2, oy + 2, bodyW - 4, bodyH - 4, bodyRadius - 2);
  ctx.stroke();

  // 5. Vehicle-specific hood/roof/glass architecture (front faces RIGHT)
  const frontX = ox + bodyW;

  if (style === 'bus') {
    // Large panoramic front windshield
    ctx.fillStyle = '#202b36';
    roundRectPath(ctx, frontX - 28, oy + 9, 17, bodyH - 18, 5);
    ctx.fill();
    // Windshield glare
    ctx.fillStyle = 'rgba(220, 238, 252, 0.28)';
    roundRectPath(ctx, frontX - 25, oy + 12, 5, bodyH - 28, 2);
    ctx.fill();

    // Rear window
    ctx.fillStyle = '#202b36';
    roundRectPath(ctx, ox + 9, oy + 12, 10, bodyH - 24, 4);
    ctx.fill();

    // Roof panel with subtle ribs & AC pods
    ctx.fillStyle = adjustHexColor(color, 18);
    roundRectPath(ctx, ox + 24, oy + 8, bodyW - 58, bodyH - 16, 8);
    ctx.fill();
    ctx.strokeStyle = adjustHexColor(color, -26);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Twin AC units (triple on 4-cell articulated coach + accordion bellows joint)
    if (length === 4) {
      const jointX = ox + bodyW * 0.48 - 10;
      ctx.fillStyle = '#252c33';
      ctx.fillRect(jointX, oy + 1, 20, bodyH - 2);
      ctx.fillStyle = '#3b444e';
      ctx.fillRect(jointX + 4, oy + 2, 4, bodyH - 4);
      ctx.fillRect(jointX + 12, oy + 2, 4, bodyH - 4);
    }

    ctx.fillStyle = '#eceee9';
    const acPositions =
      length === 4
        ? [ox + 48, ox + bodyW * 0.56, ox + bodyW - 96]
        : [ox + 58, ox + bodyW - 110];
    for (const ax of acPositions) {
      roundRectPath(ctx, ax, oy + 17, 46, bodyH - 34, 6);
      ctx.fill();
      ctx.fillStyle = '#cfd4d0';
      roundRectPath(ctx, ax + 6, oy + 23, 34, bodyH - 46, 4);
      ctx.fill();
      ctx.fillStyle = '#eceee9';
    }
  } else if (style === 'van') {
    // Front windshield
    ctx.fillStyle = '#202b36';
    roundRectPath(ctx, frontX - 54, oy + 10, 24, bodyH - 20, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 238, 252, 0.3)';
    roundRectPath(ctx, frontX - 49, oy + 13, 6, bodyH - 32, 2);
    ctx.fill();

    // Cargo roof
    ctx.fillStyle = adjustHexColor(color, 16);
    roundRectPath(ctx, ox + 12, oy + 9, bodyW - 72, bodyH - 18, 8);
    ctx.fill();
    // Subtle cargo seam ribs
    ctx.fillStyle = adjustHexColor(color, -18);
    for (let rx = ox + 32; rx < frontX - 72; rx += 22) {
      ctx.fillRect(rx, oy + 14, 3, bodyH - 28);
    }
  } else {
    // Coupe / Sedan / Hero / Taxi / SUV
    const wsFrontX = frontX - (style === 'hero' ? 66 : 60);
    const roofX = ox + (style === 'suv' ? 22 : 34);
    const roofW = wsFrontX - roofX - 4;

    // Hero racing stripe over hood & roof
    if (style === 'hero' && accentColor) {
      ctx.fillStyle = accentColor;
      ctx.fillRect(ox + 6, oy + bodyH / 2 - 7, bodyW - 12, 14);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(ox + 6, oy + bodyH / 2 - 1, bodyW - 12, 2);
    }

    // Windshield glass
    ctx.fillStyle = '#1f2b37';
    roundRectPath(ctx, wsFrontX, oy + 10, 26, bodyH - 20, 7);
    ctx.fill();
    // Diagonal sunlit specular gleam
    ctx.fillStyle = 'rgba(230, 244, 255, 0.32)';
    ctx.beginPath();
    ctx.moveTo(wsFrontX + 4, oy + 13);
    ctx.lineTo(wsFrontX + 14, oy + 13);
    ctx.lineTo(wsFrontX + 8, oy + bodyH - 18);
    ctx.lineTo(wsFrontX + 2, oy + bodyH - 18);
    ctx.closePath();
    ctx.fill();

    // Rear glass
    ctx.fillStyle = '#1f2b37';
    roundRectPath(ctx, roofX - 18, oy + 12, 18, bodyH - 24, 6);
    ctx.fill();

    // Side windows strip
    ctx.fillStyle = '#1d2730';
    ctx.fillRect(roofX + 2, oy + 7, roofW - 4, 5);
    ctx.fillRect(roofX + 2, oy + bodyH - 12, roofW - 4, 5);

    // Roof cap
    const roofGrad = ctx.createLinearGradient(0, oy + 10, 0, oy + bodyH - 10);
    roofGrad.addColorStop(0, adjustHexColor(color, 34));
    roofGrad.addColorStop(1, adjustHexColor(color, -6));
    ctx.fillStyle = roofGrad;
    roundRectPath(ctx, roofX, oy + 11, roofW, bodyH - 22, 10);
    ctx.fill();

    if (style === 'hero' && accentColor) {
      // Carry crisp ivory racing stripe across the roof (no arrow icon)
      ctx.fillStyle = accentColor;
      ctx.fillRect(roofX + 2, oy + bodyH / 2 - 6, roofW - 4, 12);
    }

    if (style === 'taxi') {
      // Checker accent stripe on hood + roof sign
      ctx.fillStyle = '#23282e';
      for (let i = 0; i < 6; i++) {
        if (i % 2 === 0) {
          ctx.fillRect(frontX - 22, oy + 14 + i * 8, 6, 8);
        } else {
          ctx.fillRect(frontX - 16, oy + 14 + i * 8, 6, 8);
        }
      }
      ctx.fillStyle = '#fff9e6';
      roundRectPath(ctx, roofX + 5, oy + bodyH / 2 - 12, 11, 24, 3);
      ctx.fill();
      ctx.strokeStyle = '#23282e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (style === 'suv') {
      // Dark roof rack rails
      ctx.fillStyle = '#2b323a';
      roundRectPath(ctx, roofX + 8, oy + 14, roofW - 16, 4, 2);
      ctx.fill();
      roundRectPath(ctx, roofX + 8, oy + bodyH - 18, roofW - 16, 4, 2);
      ctx.fill();
    }

    // Subtle hood crease lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wsFrontX + 28, oy + 18);
    ctx.lineTo(frontX - 12, oy + 20);
    ctx.moveTo(wsFrontX + 28, oy + bodyH - 18);
    ctx.lineTo(frontX - 12, oy + bodyH - 20);
    ctx.stroke();
  }

  // 6. Headlights (right edge) & Taillights (left edge)
  ctx.fillStyle = style === 'hero' ? '#fff4d4' : '#fdf7e3';
  roundRectPath(ctx, frontX - 5, oy + 11, 5, 14, 2);
  ctx.fill();
  roundRectPath(ctx, frontX - 5, oy + bodyH - 25, 5, 14, 2);
  ctx.fill();

  ctx.fillStyle = style === 'hero' ? '#8f1b10' : '#c93a2b';
  roundRectPath(ctx, ox, oy + 12, 4, 13, 2);
  ctx.fill();
  roundRectPath(ctx, ox, oy + bodyH - 25, 4, 13, 2);
  ctx.fill();

  if (dir === 'right') {
    scene.textures.addCanvas(key, hCanvas);
  } else if (dir === 'left') {
    const lCanvas = document.createElement('canvas');
    lCanvas.width = canvasW;
    lCanvas.height = canvasH;
    const lCtx = lCanvas.getContext('2d')!;
    lCtx.translate(lCanvas.width / 2, lCanvas.height / 2);
    lCtx.rotate(Math.PI);
    lCtx.drawImage(hCanvas, -canvasW / 2, -canvasH / 2);
    scene.textures.addCanvas(key, lCanvas);
  } else {
    // Rotate +90deg for DOWN, -90deg for UP
    const vCanvas = document.createElement('canvas');
    vCanvas.width = canvasH;
    vCanvas.height = canvasW;
    const vCtx = vCanvas.getContext('2d')!;
    vCtx.translate(vCanvas.width / 2, vCanvas.height / 2);
    vCtx.rotate(dir === 'down' ? Math.PI / 2 : -Math.PI / 2);
    vCtx.drawImage(hCanvas, -canvasW / 2, -canvasH / 2);
    scene.textures.addCanvas(key, vCanvas);
  }

  return key;
}

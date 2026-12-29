import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { getEngineSoundProfile } from '../game/logic/audioProfiles';
import {
  INTRO_TOTAL_DURATION_MS,
  IntroDriverExpression,
  sampleIntroTimeline,
} from '../game/logic/introTimeline';

interface OpeningIntroSceneProps {
  onComplete: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
}

function roundRect(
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

function drawTopVehicle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  opts?: {
    isHero?: boolean;
    isBus?: boolean;
    braking?: boolean;
    dir?: 'right' | 'left' | 'up' | 'down';
    exhaustPhase?: number;
  }
): void {
  const dir = opts?.dir ?? 'right';
  ctx.save();
  ctx.translate(x, y);
  const angle =
    dir === 'right' ? 0 : dir === 'left' ? Math.PI : dir === 'down' ? Math.PI / 2 : -Math.PI / 2;
  ctx.rotate(angle);

  // Drop shadow
  ctx.fillStyle = 'rgba(13, 18, 24, 0.36)';
  roundRect(ctx, -w / 2 + 4, -h / 2 + 6, w, h, opts?.isBus ? 10 : 14);
  ctx.fill();

  // Tires
  ctx.fillStyle = '#181d22';
  const tirePositions = opts?.isBus ? [-w * 0.33, w * 0.33] : [-w * 0.28, w * 0.28];
  for (const tx of tirePositions) {
    roundRect(ctx, tx - 11, -h / 2 - 3, 22, 6, 2);
    ctx.fill();
    roundRect(ctx, tx - 11, h / 2 - 3, 22, 6, 2);
    ctx.fill();
  }

  // Body
  ctx.fillStyle = color;
  roundRect(ctx, -w / 2, -h / 2, w, h, opts?.isBus ? 9 : 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 22, 28, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (opts?.isHero) {
    // Ivory racing stripe
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(-w / 2 + 5, -4, w - 10, 8);
  }

  // Windshield & cabin roof
  ctx.fillStyle = '#1e2a36';
  const wsX = opts?.isBus ? w / 2 - 22 : w * 0.14;
  roundRect(ctx, wsX, -h / 2 + 7, opts?.isBus ? 14 : 18, h - 14, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(225, 242, 255, 0.28)';
  ctx.fillRect(wsX + 3, -h / 2 + 9, 4, h - 20);

  if (!opts?.isBus) {
    ctx.fillStyle = 'rgba(12, 18, 24, 0.16)';
    roundRect(ctx, -w * 0.22, -h / 2 + 8, w * 0.32, h - 16, 6);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e8ece6';
    roundRect(ctx, -w * 0.24, -h / 2 + 11, 28, h - 22, 4);
    ctx.fill();
    roundRect(ctx, w * 0.04, -h / 2 + 11, 28, h - 22, 4);
    ctx.fill();
  }

  // Headlights
  ctx.fillStyle = '#fff5d6';
  roundRect(ctx, w / 2 - 4, -h / 2 + 7, 4, 10, 2);
  ctx.fill();
  roundRect(ctx, w / 2 - 4, h / 2 - 17, 4, 10, 2);
  ctx.fill();

  // Taillights & optional active brake glow
  ctx.fillStyle = opts?.braking ? '#ff4634' : '#9c281d';
  roundRect(ctx, -w / 2, -h / 2 + 8, 4, 10, 2);
  ctx.fill();
  roundRect(ctx, -w / 2, h / 2 - 18, 4, 10, 2);
  ctx.fill();
  if (opts?.braking) {
    ctx.fillStyle = 'rgba(255, 66, 48, 0.32)';
    ctx.beginPath();
    ctx.arc(-w / 2 - 4, -h / 2 + 13, 10, 0, Math.PI * 2);
    ctx.arc(-w / 2 - 4, h / 2 - 13, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle idling exhaust wisp
  if (opts?.exhaustPhase !== undefined) {
    const ep = opts.exhaustPhase % 1;
    ctx.fillStyle = `rgba(232, 236, 240, ${(1 - ep) * 0.28})`;
    ctx.beginPath();
    ctx.arc(-w / 2 - 8 - ep * 16, -h * 0.22 - ep * 6, 4 + ep * 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPedestrian(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  coatColor: string,
  hairColor: string,
  skinColor: string,
  phase: number,
  pose: 'watch' | 'gesture' | 'point'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(18, 24, 30, 0.24)';
  ctx.beginPath();
  ctx.ellipse(3, 28, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const bounce = Math.abs(Math.sin(phase * 1.6)) * 1.8;
  const tapFoot = pose === 'watch' ? Math.sin(phase * 3.8) * 2.5 : 0;

  // Legs
  ctx.strokeStyle = '#25303a';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 10);
  ctx.lineTo(-6, 26);
  ctx.moveTo(5, 10);
  ctx.lineTo(7 + tapFoot * 0.4, 26 - Math.max(0, tapFoot));
  ctx.stroke();

  // Torso / Jacket
  ctx.fillStyle = coatColor;
  roundRect(ctx, -12, -12 - bounce * 0.4, 24, 24, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 26, 32, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Arms by pose
  ctx.strokeStyle = coatColor;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (pose === 'watch') {
    const raise = 0.65 + 0.35 * Math.sin(phase * 1.3);
    // Left arm raising wrist watch
    ctx.beginPath();
    ctx.moveTo(-10, -7 - bounce * 0.4);
    ctx.lineTo(-17, 1);
    ctx.lineTo(-5 - raise * 4, -8 - raise * 7);
    ctx.stroke();
    // Watch dial glint
    ctx.fillStyle = '#f8f5ec';
    ctx.beginPath();
    ctx.arc(-6 - raise * 3, -8 - raise * 6.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f272e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Right hand on hip
    ctx.strokeStyle = coatColor;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(10, -7 - bounce * 0.4);
    ctx.lineTo(15, 2);
    ctx.lineTo(10, 8);
    ctx.stroke();
  } else if (pose === 'gesture') {
    const wave = Math.sin(phase * 2.2);
    ctx.beginPath();
    ctx.moveTo(-10, -7 - bounce * 0.4);
    ctx.lineTo(-19, -11 - wave * 5);
    ctx.moveTo(10, -7 - bounce * 0.4);
    ctx.lineTo(20, -13 + wave * 4);
    ctx.stroke();
  } else {
    const jab = Math.sin(phase * 2.6) * 4;
    ctx.beginPath();
    ctx.moveTo(-10, -7 - bounce * 0.4);
    ctx.lineTo(-15, 5);
    ctx.moveTo(10, -7 - bounce * 0.4);
    ctx.lineTo(22 + jab, -9);
    ctx.stroke();
  }

  // Head
  const headTilt = pose === 'watch' ? -0.14 : Math.sin(phase * 1.4) * 0.1;
  ctx.save();
  ctx.translate(0, -22 - bounce * 0.5);
  ctx.rotate(headTilt);

  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = hairColor;
  ctx.beginPath();
  ctx.arc(0, -2.5, 10.2, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Furrowed impatient brow + tiny mouth
  ctx.strokeStyle = '#1f272e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-5, -2.5);
  ctx.lineTo(-1.5, -1);
  ctx.moveTo(5, -2.5);
  ctx.lineTo(1.5, -1);
  ctx.moveTo(-2.5, 4.8);
  ctx.quadraticCurveTo(0, 3.2, 2.5, 4.8);
  ctx.stroke();

  // Subtle impatience motion ticks above head
  const tickAlpha = 0.35 + 0.45 * Math.abs(Math.sin(phase * 2));
  ctx.strokeStyle = `rgba(224, 70, 50, ${tickAlpha})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(11, -11);
  ctx.lineTo(15, -16);
  ctx.moveTo(14, -7);
  ctx.lineTo(19, -9);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawDriverPortrait(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  driver: IntroDriverExpression,
  crowdPhase: number,
  focusAlpha: number
): void {
  if (focusAlpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = focusAlpha;
  ctx.translate(cx, cy);
  const popScale = 0.92 + 0.08 * focusAlpha;
  ctx.scale(popScale, popScale);

  // Outer cabin frame shadow
  ctx.fillStyle = 'rgba(13, 18, 24, 0.42)';
  roundRect(ctx, -width / 2 + 6, -height / 2 + 10, width, height, 24);
  ctx.fill();

  // Crimson coupe roof/pillar bezel framing the windshield close-up
  ctx.fillStyle = '#e04632';
  roundRect(ctx, -width / 2, -height / 2, width, height, 24);
  ctx.fill();
  ctx.strokeStyle = '#1f272e';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner windshield glass bay
  const pad = 14;
  const gx = -width / 2 + pad;
  const gy = -height / 2 + pad;
  const gw = width - pad * 2;
  const gh = height - pad * 2;

  ctx.save();
  roundRect(ctx, gx, gy, gw, gh, 16);
  ctx.clip();

  // Cabin & rear-window traffic sky backdrop
  const bgGrad = ctx.createLinearGradient(0, gy, 0, gy + gh);
  bgGrad.addColorStop(0, '#c7d3cc');
  bgGrad.addColorStop(0.45, '#99a8a2');
  bgGrad.addColorStop(0.5, '#3b444d');
  bgGrad.addColorStop(1, '#232a31');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(gx, gy, gw, gh);

  // Blocked cars visible outside the rear & side windows!
  const brakePulse = 0.65 + 0.35 * Math.sin(crowdPhase * 2.2);
  // Left & right jammed cars peeking in
  ctx.fillStyle = '#4e6f8c';
  roundRect(ctx, gx - 24, gy + gh * 0.28, 72, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#d99e2b';
  roundRect(ctx, gx + gw - 48, gy + gh * 0.24, 76, 60, 10);
  ctx.fill();
  // Taillights glowing outside
  ctx.fillStyle = `rgba(255, 66, 48, ${brakePulse})`;
  ctx.beginPath();
  ctx.arc(gx + 34, gy + gh * 0.42, 7, 0, Math.PI * 2);
  ctx.arc(gx + gw - 36, gy + gh * 0.4, 7, 0, Math.PI * 2);
  ctx.fill();

  // Driver shoulders & shirt
  ctx.save();
  ctx.translate(0, gy + gh * 0.86);
  ctx.fillStyle = '#2d4b5a';
  roundRect(ctx, -width * 0.3, -44, width * 0.6, 84, 34);
  ctx.fill();
  // White collar V
  ctx.fillStyle = '#f2efe6';
  ctx.beginPath();
  ctx.moveTo(-18, -42);
  ctx.lineTo(0, -18);
  ctx.lineTo(18, -42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Expressive Head & Face
  const headScale = Math.min(width, height) / 270;
  ctx.save();
  ctx.translate(driver.lookX * 4, gy + gh * 0.49);
  ctx.scale(headScale, headScale);
  ctx.rotate(driver.headTurnRad);

  // Neck
  ctx.fillStyle = '#dfaa84';
  roundRect(ctx, -14, 36, 28, 30, 10);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#e7b692';
  ctx.beginPath();
  ctx.ellipse(-48, 4, 8, 12, -0.1, 0, Math.PI * 2);
  ctx.ellipse(48, 4, 8, 12, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Face contour
  ctx.fillStyle = '#f2c5a2';
  roundRect(ctx, -46, -54, 92, 104, 42);
  ctx.fill();
  ctx.strokeStyle = '#362721';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Warm cheek flush from stress
  ctx.fillStyle = 'rgba(224, 70, 50, 0.16)';
  ctx.beginPath();
  ctx.ellipse(-26, 15, 11, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(26, 15, 11, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stylized dark tousled hair
  ctx.fillStyle = '#252c34';
  ctx.beginPath();
  ctx.moveTo(-48, -14);
  ctx.quadraticCurveTo(-50, -64, 0, -66);
  ctx.quadraticCurveTo(50, -64, 48, -14);
  ctx.quadraticCurveTo(36, -34, 18, -32);
  ctx.quadraticCurveTo(2, -45, -18, -30);
  ctx.quadraticCurveTo(-36, -34, -48, -14);
  ctx.closePath();
  ctx.fill();

  // Eyes (glancing anxiously toward blocked cars, clean closed crease on blink)
  const eyeY = -4;
  for (const side of [-1, 1]) {
    const ex = side * 19;
    if (driver.eyeOpen < 0.35) {
      ctx.strokeStyle = '#23282e';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 11, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + 5, ex + 11, eyeY + 1);
      ctx.stroke();
    } else {
      const eyeH = 12 * driver.eyeOpen;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 11, eyeH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#23282e';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const pupilX = ex + driver.lookX * 4.6;
      const pupilY = eyeY + driver.lookY * 2.4;
      ctx.fillStyle = '#24303a';
      ctx.beginPath();
      ctx.arc(pupilX, pupilY, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pupilX - 1.6, pupilY - 1.8, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Expressive tense/worried eyebrows
  const furrowDrop = driver.browFurrow * 5.5;
  ctx.strokeStyle = '#21272d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-31, -18 - furrowDrop * 0.45);
  ctx.quadraticCurveTo(-19, -24 + furrowDrop * 0.2, -9, -18 + furrowDrop);
  ctx.moveTo(31, -18 - furrowDrop * 0.45);
  ctx.quadraticCurveTo(19, -24 + furrowDrop * 0.2, 9, -18 + furrowDrop);
  ctx.stroke();

  // Subtle nose
  ctx.strokeStyle = '#ba8563';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(1, -2);
  ctx.quadraticCurveTo(5, 8, -1, 11);
  ctx.stroke();

  // Tense / worried mouth
  const grimace = driver.mouthTension * 4.5;
  ctx.strokeStyle = '#3b241e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, 27 + grimace * 0.3);
  ctx.quadraticCurveTo(-5, 22 - grimace * 0.4, 0, 24);
  ctx.quadraticCurveTo(5, 22 - grimace * 0.4, 14, 27 + grimace * 0.3);
  ctx.stroke();

  // Temple sweat drop
  if (driver.sweatProgress > 0.05) {
    const sy = -24 + driver.sweatProgress * 18;
    const sa = Math.sin(Math.min(1, driver.sweatProgress) * Math.PI);
    ctx.fillStyle = `rgba(128, 212, 245, ${0.85 * sa})`;
    ctx.beginPath();
    ctx.moveTo(37, sy - 6);
    ctx.quadraticCurveTo(43, sy + 2, 37, sy + 5);
    ctx.quadraticCurveTo(31, sy + 2, 37, sy - 6);
    ctx.fill();
  }

  ctx.restore();

  // Steering wheel rim & tapping hands at bottom of cabin
  ctx.save();
  ctx.translate(0, gy + gh * 0.97);
  ctx.strokeStyle = '#1b2026';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 14, width * 0.25, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // Left & right hands gripping & tapping impatiently
  const tapR = driver.wheelTap * 2.5;
  ctx.fillStyle = '#f2c5a2';
  ctx.strokeStyle = '#362721';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-width * 0.16, -26, 13, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(width * 0.16, -26 + tapR, 13, 9, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Subtle rear-view mirror & diagonal glass glare
  ctx.fillStyle = '#20262c';
  roundRect(ctx, -28, gy + 6, 56, 13, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(gx + 14, gy);
  ctx.lineTo(gx + 54, gy);
  ctx.lineTo(gx + 10, gy + gh);
  ctx.lineTo(gx - 20, gy + gh);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

export function OpeningIntroScene({
  onComplete,
  muted = false,
  onToggleMute,
}: OpeningIntroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [caption, setCaption] = useState(
    'Morning gridlock — impatient commuters check their watches.'
  );
  const [progress, setProgress] = useState(0);
  const [overlayOpacity, setOverlayOpacity] = useState(1);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    gameAudio.playButtonClick();
    onCompleteRef.current();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTs = performance.now();
    let lastCaption = '';
    const triggeredBeats = new Set<string>();
    gameAudio.setContextMode('intro');

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(320, window.innerHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      return { w, h, dpr };
    };

    const drawFrame = (now: number) => {
      const { w, h, dpr } = resizeCanvas();
      const elapsed = now - startTs;
      const sample = sampleIntroTimeline(elapsed, reducedMotion);

      if (elapsed > 350 && !triggeredBeats.has('crowd1')) {
        triggeredBeats.add('crowd1');
        gameAudio.playCrowdReaction(0.75);
      }
      if (elapsed > 1450 && !triggeredBeats.has('horn1')) {
        triggeredBeats.add('horn1');
        gameAudio.playBlockedHorn(getEngineSoundProfile('bus', 3));
      }
      if (elapsed > 2600 && !triggeredBeats.has('crowd2')) {
        triggeredBeats.add('crowd2');
        gameAudio.playCrowdReaction(0.9);
      }
      if (elapsed > 3650 && !triggeredBeats.has('exhaust1')) {
        triggeredBeats.add('exhaust1');
        gameAudio.playExhaustPuff(getEngineSoundProfile('hero', 2));
      }
      if (elapsed > 4400 && !triggeredBeats.has('horn2')) {
        triggeredBeats.add('horn2');
        gameAudio.playBlockedHorn(getEngineSoundProfile('sedan', 2));
      }

      if (sample.caption !== lastCaption) {
        lastCaption = sample.caption;
        setCaption(sample.caption);
      }
      setProgress(sample.progress);
      setOverlayOpacity(sample.overlayOpacity);

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Limestone plaza background
      ctx.fillStyle = '#dfe4df';
      ctx.fillRect(0, 0, w, h);

      // Subtle limestone tile lines
      ctx.strokeStyle = 'rgba(182, 192, 184, 0.55)';
      ctx.lineWidth = 1;
      const tile = 54;
      for (let tx = 0; tx < w; tx += tile) {
        ctx.beginPath();
        ctx.moveTo(tx, 0);
        ctx.lineTo(tx, h);
        ctx.stroke();
      }
      for (let ty = 0; ty < h; ty += tile) {
        ctx.beginPath();
        ctx.moveTo(0, ty);
        ctx.lineTo(w, ty);
        ctx.stroke();
      }

      // 2. Camera transform over crowded parking lot
      const minDim = Math.min(w, h);
      const lotSize = Math.min(minDim * 0.78, 520);
      const cell = lotSize / 6;
      const camZoom = sample.camera.zoom;
      const camOffsetX = (0.5 - sample.camera.focusX) * w * 0.35;
      const camOffsetY = (0.5 - sample.camera.focusY) * h * 0.25;

      ctx.save();
      ctx.translate(w / 2 + camOffsetX, h / 2 + camOffsetY);
      ctx.rotate(sample.camera.tiltRad);
      ctx.scale(camZoom, camZoom);

      const lx = -lotSize / 2;
      const ly = -lotSize / 2;
      const curb = Math.max(14, cell * 0.28);

      // Sidewalk & shadow
      ctx.fillStyle = 'rgba(28, 36, 44, 0.16)';
      roundRect(ctx, lx - curb + 8, ly - curb + 10, lotSize + curb * 2, lotSize + curb * 2, 20);
      ctx.fill();

      ctx.fillStyle = '#f2f3ee';
      roundRect(ctx, lx - curb, ly - curb, lotSize + curb * 2, lotSize + curb * 2, 18);
      ctx.fill();
      ctx.strokeStyle = '#c1c8c2';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Asphalt surface
      ctx.fillStyle = '#363e47';
      ctx.fillRect(lx, ly, lotSize, lotSize);

      // Single east exit driveway
      const exitY = ly + 2 * cell;
      ctx.fillStyle = '#363e47';
      ctx.fillRect(lx + lotSize - 2, exitY, w, cell);

      // Grid lines
      ctx.strokeStyle = 'rgba(232, 228, 216, 0.16)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(lx + i * cell, ly + 8);
        ctx.lineTo(lx + i * cell, ly + lotSize - 8);
        ctx.moveTo(lx + 8, ly + i * cell);
        ctx.lineTo(lx + lotSize - 8, ly + i * cell);
        ctx.stroke();
      }

      // Red hero lane guide
      ctx.fillStyle = 'rgba(224, 70, 50, 0.1)';
      ctx.fillRect(lx, exitY + 2, lotSize, cell - 4);

      // Tightly packed traffic blocking the trapped red coupe
      const cx = (gx: number, wCells: number) => lx + (gx + wCells / 2) * cell;
      const cy = (gy: number, hCells: number) => ly + (gy + hCells / 2) * cell;
      const carW = (len: number) => cell * len - 12;
      const carH = cell - 16;
      const brakeBlink = Math.sin(sample.crowdPhase * 1.4) > 0;
      const exhaustT = sample.elapsedMs / 1300;

      // Top 3-cell bus & sedans
      drawTopVehicle(ctx, cx(1, 3), cy(0, 1), carW(3), carH, '#f1ede1', {
        isBus: true,
        dir: 'left',
        exhaustPhase: exhaustT + 0.1,
      });
      drawTopVehicle(ctx, cx(4, 2), cy(1, 1), carW(2), carH, '#363d44', {
        dir: 'left',
        braking: brakeBlink,
      });
      // Vertical blockers directly trapping the hero coupe
      drawTopVehicle(ctx, cx(2, 1), cy(1, 2), carW(2), carH, '#4f7390', {
        dir: 'up',
        braking: true,
        exhaustPhase: exhaustT + 0.4,
      });
      drawTopVehicle(ctx, cx(4, 1), cy(2, 2), carW(2), carH, '#4c8076', {
        dir: 'up',
        braking: brakeBlink,
      });
      // Yellow bus & lower jam
      drawTopVehicle(ctx, cx(1, 3), cy(3, 1), carW(3), carH, '#e5b132', {
        isBus: true,
        dir: 'right',
        braking: true,
        exhaustPhase: exhaustT + 0.6,
      });
      drawTopVehicle(ctx, cx(3, 2), cy(4, 1), carW(2), carH, '#88677a', { dir: 'left' });
      drawTopVehicle(ctx, cx(5, 1), cy(4, 2), carW(2), carH, '#d8704a', { dir: 'up' });
      drawTopVehicle(ctx, cx(2, 2), cy(5, 1), carW(2), carH, '#677a5e', { dir: 'right' });

      // Trapped Player Hero Coupe at (0, 2)
      drawTopVehicle(ctx, cx(0, 2), cy(2, 1), carW(2), carH, '#e04632', {
        isHero: true,
        dir: 'right',
        braking: true,
        exhaustPhase: exhaustT,
      });

      // Closed striped exit barrier gate
      ctx.fillStyle = '#f8f5ec';
      ctx.fillRect(lx + lotSize + 5, exitY, 6, cell);
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = s % 2 === 0 ? '#e04632' : '#f8f5ec';
        ctx.fillRect(lx + lotSize + 5, exitY + s * (cell / 5), 6, cell / 5);
      }

      // Frustrated pedestrians standing around the crowded lot curbs
      const pedScale = Math.max(0.68, Math.min(1.05, lotSize / 480));
      drawPedestrian(
        ctx,
        lx - curb - 26 * pedScale,
        ly + lotSize * 0.25,
        pedScale,
        '#3a5368',
        '#2c221e',
        '#f2c5a2',
        sample.crowdPhase,
        'watch'
      );
      drawPedestrian(
        ctx,
        lx + lotSize + curb + 28 * pedScale,
        ly + lotSize * 0.22,
        pedScale,
        '#4c8076',
        '#4d3224',
        '#e0ab84',
        sample.crowdPhase + 1.1,
        'gesture'
      );
      drawPedestrian(
        ctx,
        lx - curb - 24 * pedScale,
        ly + lotSize * 0.78,
        pedScale,
        '#c78c28',
        '#1f2429',
        '#d99f77',
        sample.crowdPhase + 2.3,
        'point'
      );
      drawPedestrian(
        ctx,
        lx + lotSize + curb + 26 * pedScale,
        ly + lotSize * 0.77,
        pedScale,
        '#7e5b73',
        '#33241c',
        '#f1c4a3',
        sample.crowdPhase + 0.6,
        'watch'
      );
      drawPedestrian(
        ctx,
        lx + lotSize * 0.34,
        ly - curb - 24 * pedScale,
        pedScale,
        '#4c6d5c',
        '#2b221e',
        '#e8b58f',
        sample.crowdPhase + 1.8,
        'watch'
      );
      drawPedestrian(
        ctx,
        lx + lotSize * 0.72,
        ly - curb - 24 * pedScale,
        pedScale,
        '#b85842',
        '#1f2429',
        '#f0c29e',
        sample.crowdPhase + 2.9,
        'gesture'
      );

      ctx.restore();

      // 3. Soft cinematic vignette scrim behind close-up driver portrait
      if (sample.portraitDim > 0.01) {
        ctx.fillStyle = `rgba(22, 28, 34, ${sample.portraitDim})`;
        ctx.fillRect(0, 0, w, h);
      }

      // 4. Close-up expressive driver face inside the red coupe cockpit
      const isNarrow = w < 640;
      const cardW = isNarrow ? Math.min(w - 40, 268) : Math.min(340, w * 0.29);
      const cardH = Math.round(cardW * 0.84);
      const cardX = w / 2;
      const cardY = isNarrow ? h * 0.44 : h * 0.46;

      drawDriverPortrait(
        ctx,
        cardX,
        cardY,
        cardW,
        cardH,
        sample.driver,
        sample.crowdPhase,
        sample.portraitFocus
      );

      ctx.restore();

      if (sample.done || elapsed >= INTRO_TOTAL_DURATION_MS) {
        finishIntro();
        return;
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      data-testid="opening-intro-scene"
      className="fixed inset-0 z-30 overflow-hidden transition-opacity duration-200"
      style={{ opacity: overlayOpacity }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Top bar: Audio unlock/mute toggle + Skip button with >= 44px touch targets */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between p-4 sm:p-6">
        {onToggleMute ? (
          <button
            type="button"
            onClick={() => {
              gameAudio.unlock();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute intro audio' : 'Mute intro audio'}
            className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#c7cec7] bg-[#f7f8f4] px-3 py-2 text-[#1f272e] shadow-md transition-colors duration-150 hover:bg-[#ebeee7] active:scale-[0.98]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={finishIntro}
          aria-label="Skip opening scene"
          className="pointer-events-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[#c7cec7] bg-[#f7f8f4] px-4 py-2 text-sm font-semibold text-[#1f272e] shadow-md transition-colors duration-150 hover:bg-[#ebeee7] active:scale-[0.98]"
        >
          <span>Skip</span>
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M4.5 4.2a.75.75 0 0 1 .78.05l6.5 4.75a.75.75 0 0 1 0 1.2l-6.5 4.75A.75.75 0 0 1 4 14.35V4.85a.75.75 0 0 1 .5-.65Zm9 0a.75.75 0 0 1 .75.75v9.3a.75.75 0 0 1-1.5 0v-9.3a.75.75 0 0 1 .75-.75Z" />
          </svg>
        </button>
      </div>

      {/* Bottom caption + subtle progress bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 sm:bottom-7">
        <div
          className="w-full max-w-md rounded-xl border border-[#44505b] px-4 py-3 text-center"
          style={{
            backgroundColor: 'rgba(26, 33, 39, 0.92)',
            boxShadow: '0 14px 32px rgba(10, 14, 18, 0.35)',
          }}
        >
          <p className="text-sm font-medium text-[#f4f5f0] sm:text-[15px]">{caption}</p>
          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[#36414b]">
            <div
              className="h-full w-full origin-left bg-[#e04632]"
              style={{
                transform: `scaleX(${progress})`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

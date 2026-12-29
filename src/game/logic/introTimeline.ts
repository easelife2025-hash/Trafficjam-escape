export interface IntroCameraState {
  /** World-space focus point X in normalized [0..1] scene coordinates. */
  focusX: number;
  /** World-space focus point Y in normalized [0..1] scene coordinates. */
  focusY: number;
  /** Camera zoom factor (1.0 = wide lot establish, ~1.75 = driver close-up). */
  zoom: number;
  /** Subtle handheld/cinematic tilt in radians. */
  tiltRad: number;
}

export interface IntroDriverExpression {
  /** 0..1 eyebrow furrow intensity (higher = more worried/tense). */
  browFurrow: number;
  /** Horizontal eye glance [-1..1] looking left/right at blocked cars. */
  lookX: number;
  /** Vertical eye glance [-1..1]. */
  lookY: number;
  /** Eye openness [0..1] (0 = blink). */
  eyeOpen: number;
  /** Mouth tension [0..1] (tense grimace / worried curve). */
  mouthTension: number;
  /** Steering wheel tap oscillation [-1..1]. */
  wheelTap: number;
  /** Sweat drop progress [0..1]. */
  sweatProgress: number;
  /** Subtle head shake / glance angle in radians. */
  headTurnRad: number;
}

export interface IntroTimelineSample {
  elapsedMs: number;
  totalDurationMs: number;
  progress: number;
  /** Current beat: 'establish' | 'closeup' | 'exit_scan' | 'dissolve' */
  beat: 'establish' | 'closeup' | 'exit_scan' | 'dissolve';
  /** Opacity [0..1] of the intro overlay (fades cleanly to 0 during dissolve). */
  overlayOpacity: number;
  /** Depth-of-field / vignette dim factor [0..1] behind driver portrait cutout. */
  portraitDim: number;
  /** Portrait card/inset visibility [0..1] showing close-up of trapped driver's face. */
  portraitFocus: number;
  camera: IntroCameraState;
  driver: IntroDriverExpression;
  /** Pedestrian watch-check / gesture cycle phase in radians. */
  crowdPhase: number;
  caption: string;
  done: boolean;
}

export const INTRO_TOTAL_DURATION_MS = 6800;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function shouldPlayOpeningIntro(
  introSeen: boolean | undefined,
  autostart: boolean,
  targetLevelId: number
): boolean {
  return !introSeen && !autostart && targetLevelId === 1;
}

export function sampleIntroTimeline(
  rawElapsedMs: number,
  reducedMotion = false
): IntroTimelineSample {
  const totalDurationMs = reducedMotion ? 2600 : INTRO_TOTAL_DURATION_MS;
  const elapsedMs = Math.max(0, Math.min(totalDurationMs, rawElapsedMs));
  const progress = clamp01(elapsedMs / totalDurationMs);

  if (reducedMotion) {
    const fadeOut = progress > 0.78 ? 1 - (progress - 0.78) / 0.22 : 1;
    return {
      elapsedMs,
      totalDurationMs,
      progress,
      beat: progress > 0.78 ? 'dissolve' : 'closeup',
      overlayOpacity: clamp01(fadeOut),
      portraitDim: 0.35,
      portraitFocus: 1,
      camera: { focusX: 0.5, focusY: 0.5, zoom: 1.05, tiltRad: 0 },
      driver: {
        browFurrow: 0.85,
        lookX: 0.15,
        lookY: -0.05,
        eyeOpen: 1,
        mouthTension: 0.8,
        wheelTap: 0,
        sweatProgress: 0.65,
        headTurnRad: 0,
      },
      crowdPhase: 0.5,
      caption: 'Boxed in from every lane — clear a path to the exit.',
      done: elapsedMs >= totalDurationMs,
    };
  }

  let beat: IntroTimelineSample['beat'] = 'establish';
  let focusX = 0.5;
  let focusY = 0.5;
  let zoom = 1;
  let tiltRad = 0;
  let portraitFocus = 0;
  let portraitDim = 0.18;
  let overlayOpacity = 1;
  let caption = 'Morning gridlock — every lane is boxed in tight.';

  if (elapsedMs < 2100) {
    // Beat 1: Wide pan over jammed parking lot & impatient pedestrians
    beat = 'establish';
    const t = easeInOutCubic(elapsedMs / 2100);
    focusX = lerp(0.42, 0.52, t);
    focusY = lerp(0.46, 0.52, t);
    zoom = lerp(1.0, 1.18, t);
    tiltRad = lerp(-0.014, 0.008, t);
    portraitFocus = elapsedMs > 1450 ? easeOutCubic((elapsedMs - 1450) / 650) * 0.45 : 0;
    portraitDim = lerp(0.14, 0.32, t);
    caption = 'Morning gridlock — impatient commuters check their watches.';
  } else if (elapsedMs < 4700) {
    // Beat 2: Tight dolly-in onto trapped driver's tense, worried expression
    beat = 'closeup';
    const t = easeInOutCubic((elapsedMs - 2100) / 2600);
    focusX = lerp(0.52, 0.43, Math.sin(t * Math.PI * 0.65));
    focusY = lerp(0.52, 0.5, t);
    zoom = lerp(1.18, 1.46, Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5));
    tiltRad = lerp(0.008, -0.01, t);
    portraitFocus = elapsedMs < 2500 ? lerp(0.45, 1, (elapsedMs - 2100) / 400) : 1;
    portraitDim = lerp(0.32, 0.54, Math.min(1, t * 1.4));
    caption = 'Trapped behind bumper-to-bumper cars with nowhere to pull out.';
  } else if (elapsedMs < 6150) {
    // Beat 3: Pan right toward blocked exit barrier & pull up toward overhead board view
    beat = 'exit_scan';
    const t = easeInOutCubic((elapsedMs - 4700) / 1450);
    focusX = lerp(0.43, 0.53, t);
    focusY = lerp(0.5, 0.5, t);
    zoom = lerp(1.46, 1.02, t);
    tiltRad = lerp(-0.01, 0, t);
    portraitFocus = clamp01(1 - easeInOutCubic((elapsedMs - 4700) / 850));
    portraitDim = lerp(0.54, 0.16, t);
    caption = 'One exit ahead — slide the lot clear to break free.';
  } else {
    // Beat 4: Seamless dissolve straight into playable Lot 1 underneath
    beat = 'dissolve';
    const t = easeInOutCubic((elapsedMs - 6150) / 650);
    focusX = 0.5;
    focusY = 0.5;
    zoom = lerp(1.02, 1.0, t);
    tiltRad = 0;
    portraitFocus = 0;
    portraitDim = lerp(0.16, 0, t);
    overlayOpacity = clamp01(1 - t);
    caption = 'One exit ahead — slide the lot clear to break free.';
  }

  // Expressive driver animation across beats
  const sec = elapsedMs / 1000;
  // Glance left -> right -> forward -> right (scanning blocked vehicles)
  const lookX =
    sec < 2.6
      ? Math.sin(sec * 2.1) * 0.65
      : sec < 4.3
      ? Math.sin((sec - 2.6) * 3.4) * 0.9
      : lerp(0.7, 0.85, clamp01((sec - 4.3) / 1.2));
  const lookY = sec < 4.0 ? Math.sin(sec * 1.7) * 0.22 - 0.08 : -0.05;

  // Natural double-blink around 2.4s & 4.1s
  const blink1 = Math.abs(sec - 2.45) < 0.085 ? Math.abs(sec - 2.45) / 0.085 : 1;
  const blink2 = Math.abs(sec - 4.15) < 0.085 ? Math.abs(sec - 4.15) / 0.085 : 1;
  const eyeOpen = clamp01(Math.min(blink1, blink2));

  const browFurrow = clamp01(0.68 + 0.25 * Math.sin(sec * 3.2) + (beat === 'closeup' ? 0.14 : 0));
  const mouthTension = clamp01(0.65 + 0.28 * Math.sin(sec * 2.4 + 0.8));
  const wheelTap = Math.sin(sec * 13.5);
  const sweatProgress = clamp01((sec - 2.2) / 2.2);
  const headTurnRad = lookX * 0.07;

  return {
    elapsedMs,
    totalDurationMs,
    progress,
    beat,
    overlayOpacity,
    portraitDim,
    portraitFocus,
    camera: { focusX, focusY, zoom, tiltRad },
    driver: {
      browFurrow,
      lookX,
      lookY,
      eyeOpen,
      mouthTension,
      wheelTap,
      sweatProgress,
      headTurnRad,
    },
    crowdPhase: sec * 3.4,
    caption,
    done: elapsedMs >= totalDurationMs,
  };
}

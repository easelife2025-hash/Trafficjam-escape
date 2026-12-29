import { CardinalDir, VehicleRule, VehicleStyle } from '../types';

export interface VehicleMotionProfile {
  baseSpeedCellsPerSec: number;
  minDurationMs: number;
  maxDurationMs: number;
  accelFraction: number;
  brakeFraction: number;
  suspensionSquat: number;
  bodyPitchPx: number;
  steerMaxRad: number;
  wheelScale: number;
  hasExhaust: boolean;
}

export interface MotionEnvelopeSample {
  posT: number;
  velocityNorm: number;
  /** Positive during braking (nose dive forward), negative during launch (rear squat). */
  pitchNorm: number;
  isBraking: boolean;
  brakeIntensity: number;
  /** Normalized suspension spring scale offset (slight squash/stretch). */
  squatNorm: number;
}

export interface WheelAnchor {
  x: number;
  y: number;
  isFront: boolean;
  baseAngle: number;
  lengthPx: number;
  widthPx: number;
}

export interface LocalPoint {
  x: number;
  y: number;
}

const PROFILES: Record<VehicleStyle, VehicleMotionProfile> = {
  hero: {
    baseSpeedCellsPerSec: 8.6,
    minDurationMs: 120,
    maxDurationMs: 360,
    accelFraction: 0.24,
    brakeFraction: 0.42,
    suspensionSquat: 0.042,
    bodyPitchPx: 2.5,
    steerMaxRad: 0.29,
    wheelScale: 1.0,
    hasExhaust: true,
  },
  coupe: {
    baseSpeedCellsPerSec: 8.2,
    minDurationMs: 125,
    maxDurationMs: 375,
    accelFraction: 0.25,
    brakeFraction: 0.42,
    suspensionSquat: 0.04,
    bodyPitchPx: 2.3,
    steerMaxRad: 0.28,
    wheelScale: 1.0,
    hasExhaust: true,
  },
  sedan: {
    baseSpeedCellsPerSec: 7.0,
    minDurationMs: 145,
    maxDurationMs: 430,
    accelFraction: 0.27,
    brakeFraction: 0.43,
    suspensionSquat: 0.036,
    bodyPitchPx: 2.0,
    steerMaxRad: 0.25,
    wheelScale: 1.0,
    hasExhaust: true,
  },
  taxi: {
    baseSpeedCellsPerSec: 7.2,
    minDurationMs: 140,
    maxDurationMs: 420,
    accelFraction: 0.26,
    brakeFraction: 0.43,
    suspensionSquat: 0.037,
    bodyPitchPx: 2.1,
    steerMaxRad: 0.25,
    wheelScale: 1.0,
    hasExhaust: true,
  },
  suv: {
    baseSpeedCellsPerSec: 5.8,
    minDurationMs: 165,
    maxDurationMs: 490,
    accelFraction: 0.30,
    brakeFraction: 0.44,
    suspensionSquat: 0.045,
    bodyPitchPx: 2.4,
    steerMaxRad: 0.22,
    wheelScale: 1.08,
    hasExhaust: true,
  },
  van: {
    baseSpeedCellsPerSec: 5.3,
    minDurationMs: 175,
    maxDurationMs: 520,
    accelFraction: 0.31,
    brakeFraction: 0.45,
    suspensionSquat: 0.042,
    bodyPitchPx: 2.2,
    steerMaxRad: 0.21,
    wheelScale: 1.1,
    hasExhaust: true,
  },
  bus: {
    baseSpeedCellsPerSec: 4.3,
    minDurationMs: 205,
    maxDurationMs: 640,
    accelFraction: 0.34,
    brakeFraction: 0.45,
    suspensionSquat: 0.032,
    bodyPitchPx: 1.9,
    steerMaxRad: 0.18,
    wheelScale: 1.16,
    hasExhaust: true,
  },
};

export function getVehicleMotionProfile(
  style: VehicleStyle,
  length: 2 | 3 | 4,
  rule: VehicleRule = 'normal'
): VehicleMotionProfile {
  const base = PROFILES[style] ?? PROFILES.sedan;
  let profile = base;
  if (style === 'bus' && length === 4) {
    profile = {
      ...base,
      baseSpeedCellsPerSec: 3.9,
      minDurationMs: 225,
      maxDurationMs: 680,
      steerMaxRad: 0.16,
    };
  } else if (length === 3 && style !== 'bus' && style !== 'van') {
    profile = {
      ...base,
      baseSpeedCellsPerSec: base.baseSpeedCellsPerSec * 0.9,
      minDurationMs: Math.round(base.minDurationMs * 1.1),
      maxDurationMs: Math.round(base.maxDurationMs * 1.1),
    };
  }
  return profile;
}

export function computeSlideDurationMs(
  cellsMoved: number,
  profile: VehicleMotionProfile
): number {
  const cells = Math.max(0.5, Math.abs(cellsMoved));
  const rawMs = (cells / profile.baseSpeedCellsPerSec) * 1000 + 68;
  return Math.round(
    Math.max(profile.minDurationMs, Math.min(profile.maxDurationMs, rawMs))
  );
}

/**
 * Closed-form C2 velocity / C1 acceleration motion curve for realistic vehicle launch, cruise, and braking.
 */
export function sampleMotionEnvelope(
  rawT: number,
  profile: VehicleMotionProfile
): MotionEnvelopeSample {
  const t = Math.max(0, Math.min(1, rawT));
  const a = Math.max(0.08, Math.min(0.44, profile.accelFraction));
  const b = Math.max(0.15, Math.min(0.54, profile.brakeFraction));
  const totalArea = 1 - 0.5 * (a + b);

  let area = 0;
  let velocityNorm = 0;
  let pitchNorm = 0;
  let isBraking = false;
  let brakeIntensity = 0;

  if (t < a) {
    const s = t / a;
    const phase = Math.PI * s;
    velocityNorm = 0.5 - 0.5 * Math.cos(phase);
    area = 0.5 * t - (a / (2 * Math.PI)) * Math.sin(phase);
    pitchNorm = -Math.sin(phase); // rear suspension squat on acceleration
  } else if (t <= 1 - b) {
    velocityNorm = 1;
    area = 0.5 * a + (t - a);
    pitchNorm = 0;
  } else {
    const s = (t - (1 - b)) / b;
    const phase = Math.PI * s;
    velocityNorm = 0.5 + 0.5 * Math.cos(phase);
    area =
      0.5 * a +
      (1 - a - b) +
      b * (0.5 * s + (1 / (2 * Math.PI)) * Math.sin(phase));
    const decelSine = Math.sin(phase);
    pitchNorm = decelSine; // nose dive under braking
    isBraking = t < 0.995;
    brakeIntensity = Math.min(1, Math.pow(decelSine, 0.7) * 1.05);
  }

  // Subtle suspension spring compression during launch & brake settle
  const settleWave =
    t > 0.85 ? Math.sin(((t - 0.85) / 0.15) * Math.PI) * 0.45 : 0;
  const squatNorm = Math.abs(pitchNorm) * 0.75 + settleWave;

  return {
    posT: Math.max(0, Math.min(1, area / totalArea)),
    velocityNorm,
    pitchNorm,
    isBraking,
    brakeIntensity,
    squatNorm,
  };
}

function rotateForwardPoint(
  forwardOffset: number,
  sideOffset: number,
  dir: CardinalDir
): LocalPoint {
  // Forward = +forwardOffset along dir; Right-of-driver = +sideOffset
  switch (dir) {
    case 'right':
      return { x: forwardOffset, y: sideOffset };
    case 'left':
      return { x: -forwardOffset, y: -sideOffset };
    case 'down':
      return { x: -sideOffset, y: forwardOffset };
    case 'up':
      return { x: sideOffset, y: -forwardOffset };
  }
}

export function getWheelLocalAnchors(
  dir: CardinalDir,
  length: 2 | 3 | 4,
  cellSize: number
): WheelAnchor[] {
  const halfBodyW = ((104 * length - 14) / 104) * cellSize * 0.5;
  const sideOffset = ((104 - 24) / 104) * cellSize * 0.5 - 0.01 * cellSize;
  const wheelLen = ((length >= 3 ? 34 : 28) / 104) * cellSize;
  const wheelWidth = (9 / 104) * cellSize;

  const frontAxle = halfBodyW - ((length >= 3 ? 51 : 40) / 104) * cellSize;
  const rearAxle = -halfBodyW + ((length >= 3 ? 51 : 40) / 104) * cellSize;

  const axles: { offset: number; isFront: boolean }[] =
    length === 4
      ? [
          { offset: frontAxle, isFront: true },
          { offset: -halfBodyW * 0.12, isFront: false },
          { offset: rearAxle, isFront: false },
        ]
      : [
          { offset: frontAxle, isFront: true },
          { offset: rearAxle, isFront: false },
        ];

  const baseAngle =
    dir === 'right'
      ? 0
      : dir === 'left'
      ? Math.PI
      : dir === 'down'
      ? Math.PI / 2
      : -Math.PI / 2;

  const out: WheelAnchor[] = [];
  for (const axle of axles) {
    for (const side of [-1, 1]) {
      const pt = rotateForwardPoint(axle.offset, side * sideOffset, dir);
      out.push({
        x: pt.x,
        y: pt.y,
        isFront: axle.isFront,
        baseAngle,
        lengthPx: wheelLen,
        widthPx: wheelWidth,
      });
    }
  }
  return out;
}

export function getTailpipeLocalOffset(
  dir: CardinalDir,
  length: 2 | 3 | 4,
  cellSize: number
): LocalPoint {
  const halfBodyLen = ((104 * length - 14) / 104) * cellSize * 0.5;
  return rotateForwardPoint(-halfBodyLen - 2, -cellSize * 0.19, dir);
}

export function getIndicatorLocalAnchors(
  dir: CardinalDir,
  length: 2 | 3 | 4,
  cellSize: number,
  side: 'left' | 'right'
): [LocalPoint, LocalPoint] {
  const halfBodyLen = ((104 * length - 14) / 104) * cellSize * 0.5;
  const sideDist = ((104 - 24) / 104) * cellSize * 0.5 - 2;
  const sideSign = side === 'right' ? 1 : -1;
  return [
    rotateForwardPoint(halfBodyLen - 4, sideSign * sideDist, dir),
    rotateForwardPoint(-halfBodyLen + 4, sideSign * sideDist, dir),
  ];
}

import { VehicleRule, VehicleStyle } from '../types';

export type EngineClass = 'hero' | 'compact' | 'sedan' | 'van' | 'bus' | 'heavy';

export type AudioContextMode = 'title' | 'intro' | 'playing' | 'paused' | 'gameover';

export interface EngineSoundProfile {
  engineClass: EngineClass;
  idleHz: number;
  maxHz: number;
  subMix: number;
  harmonicRatio: number;
  filterCutoffHz: number;
  roughness: number;
  exhaustToneHz: number;
  hornFreqs: [number, number];
  hornFilterHz: number;
  brakeFreqHz: number;
  screechScale: number;
  idleGain: number;
  driveGain: number;
}

export interface AudioSettings {
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
}

export interface ComputedBusGains {
  master: number;
  music: number;
  sfx: number;
  ambient: number;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  muted: false,
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.45,
  sfxVolume: 0.78,
};

export function clampVolume(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

export function normalizeAudioSettings(partial?: Partial<AudioSettings>): AudioSettings {
  return {
    muted: Boolean(partial?.muted ?? DEFAULT_AUDIO_SETTINGS.muted),
    musicEnabled:
      typeof partial?.musicEnabled === 'boolean'
        ? partial.musicEnabled
        : DEFAULT_AUDIO_SETTINGS.musicEnabled,
    sfxEnabled:
      typeof partial?.sfxEnabled === 'boolean'
        ? partial.sfxEnabled
        : DEFAULT_AUDIO_SETTINGS.sfxEnabled,
    musicVolume: clampVolume(partial?.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume),
    sfxVolume: clampVolume(partial?.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
  };
}

/**
 * Computes normalized Web Audio bus gains from user controls and game context.
 * Uses gentle curve shaping so low-volume settings remain crisp and never clip.
 */
export function computeBusGains(
  settings: AudioSettings,
  mode: AudioContextMode = 'playing'
): ComputedBusGains {
  if (settings.muted) {
    return { master: 0, music: 0, sfx: 0, ambient: 0 };
  }

  const modeMusicScale =
    mode === 'title' ? 0.72 : mode === 'intro' ? 0.42 : mode === 'paused' ? 0.34 : mode === 'gameover' ? 0.48 : 1.0;
  const modeAmbientScale =
    mode === 'intro' ? 0.95 : mode === 'playing' ? 0.78 : mode === 'title' ? 0.42 : mode === 'paused' ? 0.25 : 0.32;

  const musicVol = clampVolume(settings.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume);
  const sfxVol = clampVolume(settings.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume);

  // Subtle perceptual curve keeps music sitting peacefully under SFX.
  const curvedMusic = Math.pow(musicVol, 1.35);
  const curvedSfx = Math.pow(sfxVol, 1.15);

  return {
    master: 0.92,
    music: settings.musicEnabled ? Number((curvedMusic * 0.19 * modeMusicScale).toFixed(4)) : 0,
    sfx: settings.sfxEnabled ? Number((curvedSfx * 0.95).toFixed(4)) : 0,
    ambient: settings.sfxEnabled ? Number((curvedSfx * 0.048 * modeAmbientScale).toFixed(4)) : 0,
  };
}

export function resolveEngineClass(
  style: VehicleStyle,
  length: number,
  rule?: VehicleRule
): EngineClass {
  if (rule === 'heavy') return 'heavy';
  if (style === 'hero') return 'hero';
  if (style === 'bus' || length >= 4) return 'bus';
  if (style === 'van' || style === 'suv') return 'van';
  if (style === 'coupe') return 'compact';
  return 'sedan';
}

const ENGINE_PROFILES: Record<EngineClass, EngineSoundProfile> = {
  hero: {
    engineClass: 'hero',
    idleHz: 78,
    maxHz: 215,
    subMix: 0.32,
    harmonicRatio: 2.0,
    filterCutoffHz: 540,
    roughness: 0.22,
    exhaustToneHz: 112,
    hornFreqs: [440, 554.37],
    hornFilterHz: 1250,
    brakeFreqHz: 1650,
    screechScale: 1.0,
    idleGain: 0.022,
    driveGain: 0.068,
  },
  compact: {
    engineClass: 'compact',
    idleHz: 72,
    maxHz: 185,
    subMix: 0.28,
    harmonicRatio: 2.0,
    filterCutoffHz: 460,
    roughness: 0.18,
    exhaustToneHz: 102,
    hornFreqs: [415.3, 523.25],
    hornFilterHz: 1160,
    brakeFreqHz: 1520,
    screechScale: 0.9,
    idleGain: 0.018,
    driveGain: 0.056,
  },
  sedan: {
    engineClass: 'sedan',
    idleHz: 62,
    maxHz: 156,
    subMix: 0.36,
    harmonicRatio: 2.0,
    filterCutoffHz: 390,
    roughness: 0.16,
    exhaustToneHz: 90,
    hornFreqs: [392.0, 493.88],
    hornFilterHz: 1080,
    brakeFreqHz: 1380,
    screechScale: 0.82,
    idleGain: 0.018,
    driveGain: 0.056,
  },
  van: {
    engineClass: 'van',
    idleHz: 52,
    maxHz: 130,
    subMix: 0.44,
    harmonicRatio: 1.5,
    filterCutoffHz: 330,
    roughness: 0.26,
    exhaustToneHz: 74,
    hornFreqs: [329.63, 415.3],
    hornFilterHz: 920,
    brakeFreqHz: 1180,
    screechScale: 0.65,
    idleGain: 0.021,
    driveGain: 0.062,
  },
  bus: {
    engineClass: 'bus',
    idleHz: 40,
    maxHz: 98,
    subMix: 0.56,
    harmonicRatio: 1.5,
    filterCutoffHz: 255,
    roughness: 0.38,
    exhaustToneHz: 56,
    hornFreqs: [246.94, 311.13],
    hornFilterHz: 760,
    brakeFreqHz: 920,
    screechScale: 0.42,
    idleGain: 0.025,
    driveGain: 0.072,
  },
  heavy: {
    engineClass: 'heavy',
    idleHz: 35,
    maxHz: 82,
    subMix: 0.62,
    harmonicRatio: 1.5,
    filterCutoffHz: 220,
    roughness: 0.46,
    exhaustToneHz: 48,
    hornFreqs: [207.65, 261.63],
    hornFilterHz: 680,
    brakeFreqHz: 780,
    screechScale: 0.32,
    idleGain: 0.027,
    driveGain: 0.076,
  },
};

export function getEngineSoundProfile(
  style: VehicleStyle = 'sedan',
  length: number = 2,
  rule?: VehicleRule
): EngineSoundProfile {
  return ENGINE_PROFILES[resolveEngineClass(style, length, rule)];
}

/**
 * Tracks per-channel cooldowns so repeated events (horns, bumps, exhaust puffs,
 * clicks, screeches) stay crisp and never become fatiguing.
 */
export class SoundCooldownTracker {
  private lastPlayed = new Map<string, number>();

  public canPlay(key: string, nowMs: number, cooldownMs: number): boolean {
    const prev = this.lastPlayed.get(key);
    if (prev !== undefined && nowMs - prev < cooldownMs) {
      return false;
    }
    this.lastPlayed.set(key, nowMs);
    return true;
  }

  public reset(key?: string): void {
    if (key) {
      this.lastPlayed.delete(key);
    } else {
      this.lastPlayed.clear();
    }
  }
}

export const SOUND_COOLDOWNS_MS = {
  buttonClick: 55,
  select: 80,
  engineStart: 1200,
  bump: 210,
  horn: 1850,
  brake: 320,
  indicator: 240,
  screech: 1150,
  exhaust: 1450,
  crowd: 1900,
  exit: 240,
  queue: 220,
} as const;

export interface MusicBarChord {
  bassHz: number;
  chordHz: number[];
  bellHz: number;
}

/**
 * Subtle warm sunlit parking-plaza chord loop (Fmaj9 -> Em7 -> Dm9 -> Cmaj9),
 * voiced softly around middle octave so it feels relaxed and non-repetitive.
 */
export const PLAZA_MUSIC_BPM = 82;
export const PLAZA_MUSIC_BARS: MusicBarChord[] = [
  { bassHz: 87.31, chordHz: [220.0, 261.63, 329.63, 392.0], bellHz: 523.25 }, // Fmaj9
  { bassHz: 82.41, chordHz: [196.0, 246.94, 293.66, 392.0], bellHz: 493.88 }, // Em7
  { bassHz: 73.42, chordHz: [220.0, 261.63, 329.63, 349.23], bellHz: 440.0 }, // Dm9
  { bassHz: 65.41, chordHz: [196.0, 246.94, 293.66, 329.63], bellHz: 392.0 }, // Cmaj9
];

export function varyPitch(base: number, spread = 0.055, rng: () => number = Math.random): number {
  const factor = 1 + (rng() * 2 - 1) * spread;
  return base * factor;
}

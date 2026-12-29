import { VehicleRule, VehicleStyle } from '../types';
import {
  AudioContextMode,
  AudioSettings,
  computeBusGains,
  DEFAULT_AUDIO_SETTINGS,
  EngineSoundProfile,
  getEngineSoundProfile,
  normalizeAudioSettings,
  PLAZA_MUSIC_BARS,
  PLAZA_MUSIC_BPM,
  SOUND_COOLDOWNS_MS,
  SoundCooldownTracker,
  varyPitch,
} from './audioProfiles';

/**
 * Procedural Web Audio synthesizer and mixer for synchronized vehicle,
 * crowd, ambience, UI, and subtle background music.
 * Zero external audio assets needed — loads instantaneously and works offline.
 */
class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambientBus: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  private whiteNoiseBuffer: AudioBuffer | null = null;
  private warmNoiseBuffer: AudioBuffer | null = null;

  private settings: AudioSettings = { ...DEFAULT_AUDIO_SETTINGS };
  private mode: AudioContextMode = 'title';
  private isTabHidden = false;
  private isAdMuted = false;
  private listenersAttached = false;
  private unlockedOnce = false;
  private duckFactor = 1;
  private duckTimer: number | null = null;

  private readonly cooldowns = new SoundCooldownTracker();

  // Continuous ambient bed
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;

  // Continuous idle engine loop
  private idleOscA: OscillatorNode | null = null;
  private idleOscB: OscillatorNode | null = null;
  private idleLfo: OscillatorNode | null = null;
  private idleLfoGain: GainNode | null = null;
  private idleFilter: BiquadFilterNode | null = null;
  private idleGain: GainNode | null = null;
  private currentIdleProfile: EngineSoundProfile = getEngineSoundProfile('hero', 2);

  // Continuous drag tire-roll loop
  private rollSource: AudioBufferSourceNode | null = null;
  private rollFilter: BiquadFilterNode | null = null;
  private rollGain: GainNode | null = null;

  // Subtle background music scheduler
  private musicTimer: number | null = null;
  private musicStep = 0;

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public isMuted(): boolean {
    return this.settings.muted;
  }

  public applySettings(partial: Partial<AudioSettings>): void {
    this.settings = normalizeAudioSettings({ ...this.settings, ...partial });
    this.syncBusGains(0.08);
    if (this.settings.muted || !this.settings.sfxEnabled) {
      this.stopDragRoll();
    }
    this.updateMusicScheduler();
  }

  public setMuted(muted: boolean): void {
    this.applySettings({ muted });
  }

  public setMusicEnabled(musicEnabled: boolean): void {
    this.applySettings({ musicEnabled });
  }

  public setSfxEnabled(sfxEnabled: boolean): void {
    this.applySettings({ sfxEnabled });
  }

  public setMusicVolume(musicVolume: number): void {
    this.applySettings({ musicVolume });
  }

  public setSfxVolume(sfxVolume: number): void {
    this.applySettings({ sfxVolume });
  }

  public setAdMuted(muted: boolean): void {
    if (this.isAdMuted === muted) return;
    this.isAdMuted = muted;
    if (muted) {
      this.stopDragRoll();
    }
    this.syncBusGains(0.04);
    this.syncIdleGain(0.06);
    this.updateMusicScheduler();
  }

  public setContextMode(mode: AudioContextMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode !== 'playing') {
      this.stopDragRoll();
    }
    this.syncBusGains(0.24);
    this.syncIdleGain(0.18);
    this.updateMusicScheduler();
  }

  public attachAutoUnlock(): void {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const handleGesture = () => {
      this.unlock();
    };

    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });

    document.addEventListener('visibilitychange', () => {
      this.isTabHidden = document.hidden;
      if (document.hidden) {
        this.stopDragRoll();
        this.syncBusGains(0.1);
        this.syncIdleGain(0.1);
      } else if (this.ctx && this.ctx.state === 'suspended' && this.unlockedOnce) {
        void this.ctx.resume().then(() => {
          this.syncBusGains(0.15);
          this.syncIdleGain(0.15);
          this.updateMusicScheduler();
        });
      } else {
        this.syncBusGains(0.15);
        this.syncIdleGain(0.15);
      }
    });
  }

  /**
   * Safe to call even while muted so iOS/mobile browsers unlock the AudioContext
   * on the very first gesture and respond instantaneously if unmuted later.
   */
  public unlock(): void {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.buildAudioGraph(this.ctx);
      }

      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          this.unlockedOnce = true;
          this.ensureContinuousBeds();
          this.syncBusGains(0.15);
          this.syncIdleGain(0.2);
          this.updateMusicScheduler();
        });
      } else if (this.ctx.state === 'running') {
        this.unlockedOnce = true;
        this.ensureContinuousBeds();
        this.syncBusGains(0.1);
        this.syncIdleGain(0.15);
        this.updateMusicScheduler();
      }

      // Silent 1-sample buffer kick for strict iOS Safari gesture unlock.
      if (!this.unlockedOnce) {
        const kick = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = kick;
        src.connect(this.ctx.destination);
        src.start(0);
      }
    } catch {
      // Audio unavailable in this environment
    }
  }

  private buildAudioGraph(ctx: AudioContext): void {
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.14;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0;

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0;

    const ambientBus = ctx.createGain();
    ambientBus.gain.value = 0;

    musicBus.connect(masterGain);
    sfxBus.connect(masterGain);
    ambientBus.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    this.compressor = compressor;
    this.masterGain = masterGain;
    this.musicBus = musicBus;
    this.sfxBus = sfxBus;
    this.ambientBus = ambientBus;

    this.whiteNoiseBuffer = this.createNoiseBuffer(ctx, 2.0, false);
    this.warmNoiseBuffer = this.createNoiseBuffer(ctx, 3.0, true);
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, brown: boolean): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        lastOut = (lastOut + 0.03 * white) / 1.03;
        data[i] = Math.max(-1, Math.min(1, lastOut * 2.8));
      } else {
        data[i] = white;
      }
    }
    return buffer;
  }

  private getSfxTarget(): { ctx: AudioContext; out: GainNode } | null {
    if (this.settings.muted || !this.settings.sfxEnabled || this.isTabHidden || this.isAdMuted) return null;
    if (!this.ctx || !this.sfxBus || this.ctx.state !== 'running') return null;
    return { ctx: this.ctx, out: this.sfxBus };
  }

  private getAmbientTarget(): { ctx: AudioContext; out: GainNode } | null {
    if (this.settings.muted || !this.settings.sfxEnabled || this.isTabHidden || this.isAdMuted) return null;
    if (!this.ctx || !this.ambientBus || this.ctx.state !== 'running') return null;
    return { ctx: this.ctx, out: this.ambientBus };
  }

  private syncBusGains(rampSec = 0.12): void {
    if (!this.ctx || !this.masterGain || !this.musicBus || !this.sfxBus || !this.ambientBus) {
      return;
    }
    const now = this.ctx.currentTime;
    const gains = computeBusGains(this.settings, this.mode);
    const hiddenScale = this.isTabHidden || this.isAdMuted ? 0 : 1;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(gains.master * hiddenScale, now, Math.max(0.02, rampSec * 0.45));

    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(
      gains.music * this.duckFactor * hiddenScale,
      now,
      Math.max(0.03, rampSec * 0.5)
    );

    this.sfxBus.gain.cancelScheduledValues(now);
    this.sfxBus.gain.setTargetAtTime(gains.sfx * hiddenScale, now, Math.max(0.02, rampSec * 0.4));

    this.ambientBus.gain.cancelScheduledValues(now);
    this.ambientBus.gain.setTargetAtTime(
      gains.ambient * hiddenScale,
      now,
      Math.max(0.04, rampSec * 0.6)
    );
  }

  private duckMusic(factor: number, holdMs: number): void {
    this.duckFactor = Math.max(0.2, Math.min(1, factor));
    this.syncBusGains(0.08);
    if (this.duckTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.duckTimer);
    }
    if (typeof window !== 'undefined') {
      this.duckTimer = window.setTimeout(() => {
        this.duckFactor = 1;
        this.syncBusGains(0.35);
      }, holdMs);
    }
  }

  private ensureContinuousBeds(): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!this.ambientSource && this.warmNoiseBuffer && this.ambientBus) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.warmNoiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.7;

      const trim = this.ctx.createGain();
      trim.gain.value = 0.75;

      src.connect(filter);
      filter.connect(trim);
      trim.connect(this.ambientBus);
      src.start();

      this.ambientSource = src;
      this.ambientFilter = filter;
    }

    if (!this.idleOscA && this.sfxBus) {
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      oscA.type = 'sawtooth';
      oscB.type = 'triangle';
      lfo.type = 'sine';
      lfo.frequency.value = 9;
      lfoGain.gain.value = 1.6;

      filter.type = 'lowpass';
      filter.frequency.value = this.currentIdleProfile.filterCutoffHz;
      filter.Q.value = 1.2;

      gain.gain.value = 0;

      const mixA = this.ctx.createGain();
      const mixB = this.ctx.createGain();
      mixA.gain.value = 0.45;
      mixB.gain.value = 0.55;

      oscA.frequency.value = this.currentIdleProfile.idleHz;
      oscB.frequency.value = this.currentIdleProfile.idleHz * 0.5;

      lfo.connect(lfoGain);
      lfoGain.connect(oscA.frequency);
      oscA.connect(mixA);
      oscB.connect(mixB);
      mixA.connect(filter);
      mixB.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);

      oscA.start();
      oscB.start();
      lfo.start();

      this.idleOscA = oscA;
      this.idleOscB = oscB;
      this.idleLfo = lfo;
      this.idleLfoGain = lfoGain;
      this.idleFilter = filter;
      this.idleGain = gain;
      this.syncIdleGain(0.25);
    }

    if (!this.rollSource && this.warmNoiseBuffer && this.sfxBus) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.warmNoiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 380;
      filter.Q.value = 0.9;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxBus);
      src.start();

      this.rollSource = src;
      this.rollFilter = filter;
      this.rollGain = gain;
    }
  }

  private syncIdleGain(rampSec = 0.2): void {
    if (!this.ctx || !this.idleGain) return;
    const now = this.ctx.currentTime;
    const shouldIdle =
      !this.settings.muted &&
      this.settings.sfxEnabled &&
      !this.isTabHidden &&
      !this.isAdMuted &&
      (this.mode === 'playing' || this.mode === 'intro');
    const modeFactor = this.mode === 'intro' ? 0.65 : 1.0;
    const target = shouldIdle ? this.currentIdleProfile.idleGain * modeFactor : 0;
    this.idleGain.gain.cancelScheduledValues(now);
    this.idleGain.gain.setTargetAtTime(target, now, Math.max(0.03, rampSec * 0.45));
  }

  public setIdleVehicleProfile(style: VehicleStyle = 'hero', length = 2, rule?: VehicleRule): void {
    this.currentIdleProfile = getEngineSoundProfile(style, length, rule);
    if (!this.ctx || !this.idleOscA || !this.idleOscB || !this.idleFilter || !this.idleLfo) {
      return;
    }
    const now = this.ctx.currentTime;
    const p = this.currentIdleProfile;
    this.idleOscA.frequency.setTargetAtTime(p.idleHz, now, 0.08);
    this.idleOscB.frequency.setTargetAtTime(p.idleHz * 0.5, now, 0.08);
    this.idleFilter.frequency.setTargetAtTime(p.filterCutoffHz * 0.72, now, 0.1);
    this.idleLfo.frequency.setTargetAtTime(6 + p.roughness * 10, now, 0.12);
    if (this.idleLfoGain) {
      this.idleLfoGain.gain.setTargetAtTime(1.1 + p.roughness * 2.2, now, 0.1);
    }
    this.syncIdleGain(0.15);
  }

  public setIdleEngineMuted(paused: boolean): void {
    if (!this.ctx || !this.idleGain) return;
    if (paused) {
      this.idleGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    } else {
      this.syncIdleGain(0.18);
    }
  }

  /** Smoothly adjusts subtle tire rolling hum while dragging a vehicle. */
  public updateDragRoll(speedNorm: number, profile?: EngineSoundProfile): void {
    if (!this.ctx || !this.rollGain || !this.rollFilter) return;
    if (
      this.settings.muted ||
      !this.settings.sfxEnabled ||
      this.isTabHidden ||
      this.isAdMuted ||
      this.mode !== 'playing'
    ) {
      this.stopDragRoll();
      return;
    }
    const clamped = Math.max(0, Math.min(1, speedNorm));
    const p = profile ?? this.currentIdleProfile;
    const now = this.ctx.currentTime;
    const targetFreq = 210 + clamped * 440 + (p.engineClass === 'bus' || p.engineClass === 'heavy' ? -45 : 20);
    const targetGain = clamped > 0.05 ? clamped * 0.042 : 0;

    this.rollFilter.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.rollGain.gain.setTargetAtTime(targetGain, now, 0.045);

    if (this.idleOscA && this.idleOscB) {
      const rev = p.idleHz + clamped * (p.maxHz - p.idleHz) * 0.45;
      this.idleOscA.frequency.setTargetAtTime(rev, now, 0.05);
      this.idleOscB.frequency.setTargetAtTime(rev * 0.5, now, 0.05);
    }
  }

  public stopDragRoll(): void {
    if (!this.ctx || !this.rollGain) return;
    const now = this.ctx.currentTime;
    this.rollGain.gain.setTargetAtTime(0, now, 0.06);
    if (this.idleOscA && this.idleOscB) {
      this.idleOscA.frequency.setTargetAtTime(this.currentIdleProfile.idleHz, now, 0.08);
      this.idleOscB.frequency.setTargetAtTime(this.currentIdleProfile.idleHz * 0.5, now, 0.08);
    }
  }

  private updateMusicScheduler(): void {
    if (typeof window === 'undefined') return;
    const shouldPlay =
      this.ctx !== null &&
      this.ctx.state === 'running' &&
      !this.settings.muted &&
      this.settings.musicEnabled &&
      this.settings.musicVolume > 0.01 &&
      !this.isTabHidden &&
      !this.isAdMuted;

    if (!shouldPlay) {
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      return;
    }

    if (this.musicTimer !== null) return;
    const beatMs = Math.round((60 / PLAZA_MUSIC_BPM) * 1000);
    this.scheduleMusicBeat();
    this.musicTimer = window.setInterval(() => {
      if (this.isTabHidden || !this.ctx || this.ctx.state !== 'running') return;
      this.scheduleMusicBeat();
    }, beatMs);
  }

  private scheduleMusicBeat(): void {
    if (!this.ctx || !this.musicBus || this.settings.muted || !this.settings.musicEnabled) return;
    const now = this.ctx.currentTime;
    const beatSec = 60 / PLAZA_MUSIC_BPM;
    const step = this.musicStep % 16; // 4 bars x 4 beats
    const barIndex = Math.floor(step / 4);
    const beatInBar = step % 4;
    const bar = PLAZA_MUSIC_BARS[barIndex];

    // Beat 0: warm electric-piano chord pad + gentle bass root
    if (beatInBar === 0) {
      bar.chordHz.forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const filter = this.ctx!.createBiquadFilter();
        const gain = this.ctx!.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.018);

        filter.type = 'lowpass';
        filter.frequency.value = 920;

        const peak = 0.075 / Math.sqrt(bar.chordHz.length);
        gain.gain.setValueAtTime(0.0001, now + i * 0.018);
        gain.gain.linearRampToValueAtTime(peak, now + i * 0.018 + 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 3.85);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicBus!);
        osc.start(now + i * 0.018);
        osc.stop(now + beatSec * 3.92);
      });

      const bass = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(bar.bassHz, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.14, now + 0.05);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 2.8);
      bass.connect(bassGain);
      bassGain.connect(this.musicBus);
      bass.start(now);
      bass.stop(now + beatSec * 2.9);
    }

    // Subtle secondary bass pluck on beat 2
    if (beatInBar === 2) {
      const bass = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(bar.bassHz * 1.5, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(0.055, now + 0.03);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 1.35);
      bass.connect(bassGain);
      bassGain.connect(this.musicBus);
      bass.start(now);
      bass.stop(now + beatSec * 1.4);
    }

    // Soft off-beat Rhodes bell sparkle (subtle, alternates by bar so it never grates)
    if (beatInBar === (barIndex % 2 === 0 ? 1 : 3)) {
      const bell = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bell.type = 'sine';
      const note = barIndex === 3 && beatInBar === 3 ? bar.bellHz * 1.25 : bar.bellHz;
      bell.frequency.setValueAtTime(note, now + beatSec * 0.5);
      bellGain.gain.setValueAtTime(0.0001, now + beatSec * 0.5);
      bellGain.gain.linearRampToValueAtTime(0.028, now + beatSec * 0.5 + 0.015);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + beatSec * 0.5 + 0.9);
      bell.connect(bellGain);
      bellGain.connect(this.musicBus);
      bell.start(now + beatSec * 0.5);
      bell.stop(now + beatSec * 0.5 + 0.95);
    }

    // Ultra-soft brushed shaker on beats 1 and 3
    if (this.whiteNoiseBuffer && (beatInBar === 1 || beatInBar === 3)) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteNoiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 5200;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.016, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      src.start(now);
      src.stop(now + 0.1);
    }

    this.musicStep += 1;
  }

  public playButtonClick(): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('buttonClick', nowMs, SOUND_COOLDOWNS_MS.buttonClick)) return;
    this.unlock();
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(varyPitch(640, 0.04), now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.032);
    gain.gain.setValueAtTime(0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playSelect(profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('select', nowMs, SOUND_COOLDOWNS_MS.select)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    const base = profile ? 220 + profile.idleHz * 2.2 : 330;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(varyPitch(base, 0.04), now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Soft starter crank + engine catch calibrated to vehicle class. */
  public playEngineStart(profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('engineStart', nowMs, SOUND_COOLDOWNS_MS.engineStart)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const p = profile ?? this.currentIdleProfile;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    sub.type = 'triangle';
    osc.frequency.setValueAtTime(p.idleHz * 0.55, now);
    osc.frequency.exponentialRampToValueAtTime(p.idleHz * 1.85, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(p.idleHz * 1.08, now + 0.34);

    sub.frequency.setValueAtTime(p.idleHz * 0.28, now);
    sub.frequency.exponentialRampToValueAtTime(p.idleHz * 0.9, now + 0.15);
    sub.frequency.exponentialRampToValueAtTime(p.idleHz * 0.54, now + 0.34);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(p.filterCutoffHz * 0.8, now);
    filter.frequency.exponentialRampToValueAtTime(p.filterCutoffHz * 1.35, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(p.filterCutoffHz * 0.75, now + 0.36);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(p.driveGain * 0.82, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.4);
    sub.stop(now + 0.4);
  }

  public playSlide(cellsMoved: number, profile?: EngineSoundProfile, isReverse = false): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const p = profile ?? this.currentIdleProfile;
    const now = ctx.currentTime;
    const dist = Math.max(1, Math.min(5, cellsMoved));
    const dur = Math.min(0.32, 0.11 + dist * 0.038);

    // Distinct engine acceleration sweep
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    sub.type = 'sine';

    const startHz = varyPitch(p.idleHz * (isReverse ? 0.92 : 1.05), 0.04);
    const peakHz = startHz + (p.maxHz - p.idleHz) * (0.28 + dist * 0.11);

    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(peakHz, now + dur * 0.55);
    osc.frequency.exponentialRampToValueAtTime(p.idleHz * 1.02, now + dur);

    sub.frequency.setValueAtTime(startHz * 0.5, now);
    sub.frequency.exponentialRampToValueAtTime(peakHz * 0.5, now + dur * 0.55);
    sub.frequency.exponentialRampToValueAtTime(p.idleHz * 0.5, now + dur);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(p.filterCutoffHz * 0.9, now);
    filter.frequency.exponentialRampToValueAtTime(p.filterCutoffHz * 1.45, now + dur * 0.5);
    filter.frequency.exponentialRampToValueAtTime(p.filterCutoffHz * 0.75, now + dur);

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(p.driveGain, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.03);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    sub.start(now);
    osc.stop(now + dur + 0.04);
    sub.stop(now + dur + 0.04);

    // Subtle rolling tire rush underneath
    if (this.warmNoiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.warmNoiseBuffer;
      const nf = ctx.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.setValueAtTime(320, now);
      nf.frequency.linearRampToValueAtTime(490 + dist * 35, now + dur * 0.5);
      nf.frequency.linearRampToValueAtTime(240, now + dur);
      nf.Q.value = 0.85;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0008, now);
      ng.gain.linearRampToValueAtTime(0.045, now + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.02);
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(out);
      noise.start(now);
      noise.stop(now + dur + 0.03);
    }

    // Gentle tire brake settle on arrival
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        this.playTireBrake(p, Math.min(0.85, 0.35 + dist * 0.14));
      }, Math.round(dur * 680));
    }
  }

  public playTireBrake(profile?: EngineSoundProfile, intensity = 0.6): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('brake', nowMs, SOUND_COOLDOWNS_MS.brake)) return;
    const target = this.getSfxTarget();
    if (!target || !this.whiteNoiseBuffer) return;
    const { ctx, out } = target;
    const p = profile ?? this.currentIdleProfile;
    const now = ctx.currentTime;
    const amt = Math.max(0.2, Math.min(1, intensity));

    // Soft tire grip scrub + low air release for buses/heavy vehicles
    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(varyPitch(p.brakeFreqHz, 0.06), now);
    filter.frequency.exponentialRampToValueAtTime(p.brakeFreqHz * 0.62, now + 0.11);
    filter.Q.value = 2.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.022 * amt, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + 0.14);

    if (p.engineClass === 'bus' || p.engineClass === 'heavy') {
      const air = ctx.createBufferSource();
      air.buffer = this.whiteNoiseBuffer;
      const af = ctx.createBiquadFilter();
      af.type = 'highpass';
      af.frequency.value = 2100;
      const ag = ctx.createGain();
      ag.gain.setValueAtTime(0.0008, now);
      ag.gain.linearRampToValueAtTime(0.018 * amt, now + 0.012);
      ag.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
      air.connect(af);
      af.connect(ag);
      ag.connect(out);
      air.start(now);
      air.stop(now + 0.1);
    }
  }

  public playIndicatorTick(isOn = true): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('indicator', nowMs, SOUND_COOLDOWNS_MS.indicator)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const f = isOn ? 1180 : 940;
    osc.frequency.setValueAtTime(varyPitch(f, 0.025), now);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.014, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.6;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  public playBump(profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('bump', nowMs, SOUND_COOLDOWNS_MS.bump)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    const heavyScale = profile && (profile.engineClass === 'bus' || profile.engineClass === 'heavy') ? 0.78 : 1.0;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(varyPitch(118 * heavyScale, 0.05), now);
    osc.frequency.exponentialRampToValueAtTime(48 * heavyScale, now + 0.09);
    gain.gain.setValueAtTime(0.095, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.1);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playBlockedHorn(profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('horn', nowMs, SOUND_COOLDOWNS_MS.horn)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const p = profile ?? this.currentIdleProfile;
    const now = ctx.currentTime;
    this.duckMusic(0.72, 340);

    p.hornFreqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      filter.type = 'lowpass';
      filter.frequency.value = p.hornFilterHz;

      osc.frequency.setValueAtTime(varyPitch(freq, 0.025), now);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.022, now + 0.018);
      gain.gain.setValueAtTime(0.022, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.22);
    });
  }

  public playHorn(): void {
    this.playBlockedHorn();
  }

  public playTireScreech(intensity = 0.6, profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('screech', nowMs, SOUND_COOLDOWNS_MS.screech)) return;
    const target = this.getSfxTarget();
    if (!target || !this.whiteNoiseBuffer) return;
    const { ctx, out } = target;
    const p = profile ?? this.currentIdleProfile;
    const now = ctx.currentTime;
    const amt = Math.max(0.15, Math.min(1, intensity)) * p.screechScale;
    const dur = 0.18 + amt * 0.14;

    const src = ctx.createBufferSource();
    src.buffer = this.whiteNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = varyPitch(2150, 0.06);
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + dur * 0.45);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, now + dur);
    filter.Q.value = 9.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.024 * amt, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  public playExhaustPuff(profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('exhaust', nowMs, SOUND_COOLDOWNS_MS.exhaust)) return;
    const target = this.getAmbientTarget();
    if (!target || !this.warmNoiseBuffer) return;
    const { ctx, out } = target;
    const p = profile ?? this.currentIdleProfile;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.warmNoiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(varyPitch(p.exhaustToneHz * 2.1, 0.08), now);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + 0.24);
  }

  /**
   * Subtle stylized crowd murmur / frustrated sigh / watch-tap reaction
   * used during the opening cinematic.
   */
  public playCrowdReaction(intensity = 0.7): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('crowd', nowMs, SOUND_COOLDOWNS_MS.crowd)) return;
    const target = this.getSfxTarget();
    if (!target || !this.warmNoiseBuffer) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    const amt = Math.max(0.25, Math.min(1, intensity));

    // Formant-filtered murmur / exasperated sigh sweep
    const src = ctx.createBufferSource();
    src.buffer = this.warmNoiseBuffer;
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(varyPitch(560, 0.12), now);
    f1.frequency.exponentialRampToValueAtTime(340, now + 0.42);
    f1.Q.value = 3.2;

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0008, now);
    g1.gain.linearRampToValueAtTime(0.075 * amt, now + 0.09);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

    src.connect(f1);
    f1.connect(g1);
    g1.connect(out);
    src.start(now);
    src.stop(now + 0.5);

    // Subtle vocalized "hmph" / sigh tone
    const voice = ctx.createOscillator();
    const vg = ctx.createGain();
    const vf = ctx.createBiquadFilter();
    voice.type = 'triangle';
    const basePitch = varyPitch(215, 0.18);
    voice.frequency.setValueAtTime(basePitch, now + 0.04);
    voice.frequency.exponentialRampToValueAtTime(basePitch * 0.72, now + 0.34);
    vf.type = 'lowpass';
    vf.frequency.value = 540;
    vg.gain.setValueAtTime(0.0008, now + 0.04);
    vg.gain.linearRampToValueAtTime(0.022 * amt, now + 0.1);
    vg.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);

    voice.connect(vf);
    vf.connect(vg);
    vg.connect(out);
    voice.start(now + 0.04);
    voice.stop(now + 0.38);
  }

  public playUndo(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Boom barrier lift click + engine pass-by acceleration sweep. */
  public playVehicleExit(profile?: EngineSoundProfile, isHero = false): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('exit', nowMs, SOUND_COOLDOWNS_MS.exit)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const p = profile ?? getEngineSoundProfile(isHero ? 'hero' : 'sedan', 2);
    const now = ctx.currentTime;

    // Gate latch click
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(520, now);
    click.frequency.exponentialRampToValueAtTime(780, now + 0.05);
    cg.gain.setValueAtTime(0.04, now);
    cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
    click.connect(cg);
    cg.connect(out);
    click.start(now);
    click.stop(now + 0.07);

    // Doppler-like accelerating engine pass-by
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(p.idleHz * 1.15, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(p.maxHz * (isHero ? 1.25 : 1.05), now + 0.34);
    osc.frequency.exponentialRampToValueAtTime(p.maxHz * 0.72, now + 0.62);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(p.filterCutoffHz, now + 0.04);
    filter.frequency.exponentialRampToValueAtTime(p.filterCutoffHz * 1.9, now + 0.32);
    filter.frequency.exponentialRampToValueAtTime(p.filterCutoffHz * 0.7, now + 0.64);

    gain.gain.setValueAtTime(0.0008, now + 0.04);
    gain.gain.linearRampToValueAtTime(isHero ? 0.08 : 0.056, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now + 0.04);
    osc.stop(now + 0.68);
  }

  public playExitClear(): void {
    this.playLevelComplete();
  }

  public playLevelComplete(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    this.duckMusic(0.35, 1100);

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(0.082, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.44);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public playQueueArrive(profile?: EngineSoundProfile): void {
    const nowMs = performance.now();
    if (!this.cooldowns.canPlay('queue', nowMs, SOUND_COOLDOWNS_MS.queue)) return;
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const p = profile ?? getEngineSoundProfile('sedan', 2);
    const now = ctx.currentTime;

    const notes = [260 + p.idleHz * 0.6, 330 + p.idleHz * 0.75];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.068;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, t + 0.09);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(0.048, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.12);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  public playTimeout(): void {
    const target = this.getSfxTarget();
    if (!target) return;
    const { ctx, out } = target;
    const now = ctx.currentTime;
    this.duckMusic(0.32, 950);

    const notes = [392, 311.13, 233.08];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, t + 0.18);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(0.088, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.25);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }
}

export const gameAudio = new GameAudio();

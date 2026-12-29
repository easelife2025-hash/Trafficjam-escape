import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeBusGains,
  DEFAULT_AUDIO_SETTINGS,
  getEngineSoundProfile,
  normalizeAudioSettings,
  PLAZA_MUSIC_BARS,
  resolveEngineClass,
  SoundCooldownTracker,
  varyPitch,
} from './audioProfiles';

test('resolveEngineClass distinguishes vehicle types and heavy rule', () => {
  assert.equal(resolveEngineClass('hero', 2), 'hero');
  assert.equal(resolveEngineClass('coupe', 2), 'compact');
  assert.equal(resolveEngineClass('sedan', 2), 'sedan');
  assert.equal(resolveEngineClass('taxi', 2), 'sedan');
  assert.equal(resolveEngineClass('van', 3), 'van');
  assert.equal(resolveEngineClass('suv', 3), 'van');
  assert.equal(resolveEngineClass('bus', 4), 'bus');
  assert.equal(resolveEngineClass('sedan', 4), 'bus');
  assert.equal(resolveEngineClass('van', 3, 'heavy'), 'heavy');
});

test('getEngineSoundProfile lowers idle pitch and horn frequencies for larger vehicles', () => {
  const hero = getEngineSoundProfile('hero', 2);
  const sedan = getEngineSoundProfile('sedan', 2);
  const van = getEngineSoundProfile('van', 3);
  const bus = getEngineSoundProfile('bus', 4);
  const heavy = getEngineSoundProfile('bus', 4, 'heavy');

  assert.ok(hero.idleHz > sedan.idleHz);
  assert.ok(sedan.idleHz > van.idleHz);
  assert.ok(van.idleHz > bus.idleHz);
  assert.ok(bus.idleHz > heavy.idleHz);

  assert.ok(hero.hornFreqs[0] > bus.hornFreqs[0]);
  assert.ok(bus.hornFreqs[0] > heavy.hornFreqs[0]);
  assert.ok(hero.screechScale > bus.screechScale);
});

test('computeBusGains respects mute, independent music/SFX toggles, and volume clamping', () => {
  const muted = computeBusGains({
    ...DEFAULT_AUDIO_SETTINGS,
    muted: true,
    musicEnabled: true,
    sfxEnabled: true,
  });
  assert.deepEqual(muted, { master: 0, music: 0, sfx: 0, ambient: 0 });

  const musicOnly = computeBusGains({
    muted: false,
    musicEnabled: true,
    sfxEnabled: false,
    musicVolume: 0.8,
    sfxVolume: 0.9,
  });
  assert.ok(musicOnly.music > 0);
  assert.equal(musicOnly.sfx, 0);
  assert.equal(musicOnly.ambient, 0);

  const sfxOnly = computeBusGains({
    muted: false,
    musicEnabled: false,
    sfxEnabled: true,
    musicVolume: 0.8,
    sfxVolume: 0.7,
  });
  assert.equal(sfxOnly.music, 0);
  assert.ok(sfxOnly.sfx > 0);
  assert.ok(sfxOnly.ambient > 0);

  const paused = computeBusGains(DEFAULT_AUDIO_SETTINGS, 'paused');
  const playing = computeBusGains(DEFAULT_AUDIO_SETTINGS, 'playing');
  assert.ok(paused.music < playing.music);
  assert.ok(paused.ambient < playing.ambient);
});

test('normalizeAudioSettings hydrates partial/legacy saves safely', () => {
  const legacy = normalizeAudioSettings({ muted: true });
  assert.equal(legacy.muted, true);
  assert.equal(legacy.musicEnabled, true);
  assert.equal(legacy.sfxEnabled, true);
  assert.equal(legacy.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume);
  assert.equal(legacy.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume);

  const clamped = normalizeAudioSettings({ musicVolume: 2.5, sfxVolume: -0.5 });
  assert.equal(clamped.musicVolume, 1);
  assert.equal(clamped.sfxVolume, 0);
});

test('SoundCooldownTracker prevents rapid duplicate sounds and allows replay after cooldown', () => {
  const tracker = new SoundCooldownTracker();
  assert.equal(tracker.canPlay('horn', 1000, 1800), true);
  assert.equal(tracker.canPlay('horn', 1500, 1800), false);
  assert.equal(tracker.canPlay('horn', 2799, 1800), false);
  assert.equal(tracker.canPlay('horn', 2800, 1800), true);
  assert.equal(tracker.canPlay('bump', 1200, 200), true);
  tracker.reset('horn');
  assert.equal(tracker.canPlay('horn', 2810, 1800), true);
});

test('music loop and pitch variance stay within expected bounds', () => {
  assert.equal(PLAZA_MUSIC_BARS.length, 4);
  for (const bar of PLAZA_MUSIC_BARS) {
    assert.ok(bar.bassHz > 50 && bar.bassHz < 120);
    assert.ok(bar.chordHz.length >= 3);
    assert.ok(bar.bellHz > 300 && bar.bellHz < 600);
  }
  assert.equal(varyPitch(200, 0.05, () => 0), 190);
  assert.equal(varyPitch(200, 0.05, () => 1), 210);
});

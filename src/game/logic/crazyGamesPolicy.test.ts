import assert from 'node:assert/strict';
import test from 'node:test';
import { SaveData } from '../types';
import {
  createGameplayEventTracker,
  formatAdNotice,
  mergeSaveData,
  MIDGAME_AD_COOLDOWN_MS,
  shouldShowMidgameAd,
} from './crazyGamesPolicy';

test('shouldShowMidgameAd skips Lot 1, busy states, daily mode, and unavailable environments', () => {
  const base = {
    completedLevelId: 3,
    lastAdAtMs: 0,
    nowMs: 200_000,
    adBusy: false,
    environment: 'crazygames' as const,
    isDailyMode: false,
  };

  assert.equal(shouldShowMidgameAd(base), true);
  assert.equal(shouldShowMidgameAd({ ...base, completedLevelId: 1 }), false);
  assert.equal(shouldShowMidgameAd({ ...base, adBusy: true }), false);
  assert.equal(shouldShowMidgameAd({ ...base, isDailyMode: true }), false);
  assert.equal(shouldShowMidgameAd({ ...base, environment: 'disabled' }), false);
  assert.equal(shouldShowMidgameAd({ ...base, environment: 'unavailable' }), false);
  assert.equal(shouldShowMidgameAd({ ...base, environment: 'local' }), true);
});

test('shouldShowMidgameAd enforces cooldown window between ads', () => {
  const t0 = 500_000;
  assert.equal(
    shouldShowMidgameAd({
      completedLevelId: 5,
      lastAdAtMs: t0,
      nowMs: t0 + MIDGAME_AD_COOLDOWN_MS - 1,
      adBusy: false,
      environment: 'crazygames',
    }),
    false
  );
  assert.equal(
    shouldShowMidgameAd({
      completedLevelId: 5,
      lastAdAtMs: t0,
      nowMs: t0 + MIDGAME_AD_COOLDOWN_MS,
      adBusy: false,
      environment: 'crazygames',
    }),
    true
  );
});

test('createGameplayEventTracker emits strictly paired start and stop transitions', () => {
  const tracker = createGameplayEventTracker();
  assert.equal(tracker.isActive(), false);
  assert.equal(tracker.setActive(false), null);
  assert.equal(tracker.setActive(true), 'start');
  assert.equal(tracker.setActive(true), null);
  assert.equal(tracker.isActive(), true);
  assert.equal(tracker.setActive(false), 'stop');
  assert.equal(tracker.setActive(false), null);
  assert.equal(tracker.isActive(), false);
});

test('mergeSaveData unions level progress, daily completions, and keeps best stats', () => {
  const local: SaveData = {
    unlockedLevelId: 4,
    levels: {
      1: { bestMoves: 5, stars: 3, bestTimeMs: 12_000 },
      2: { bestMoves: 8, stars: 2, bestTimeMs: 25_000 },
    },
    muted: true,
    musicEnabled: false,
    sfxEnabled: true,
    musicVolume: 0.2,
    sfxVolume: 0.8,
    timerEnabled: false,
    selectedSkinId: 'cobalt-gt',
    dailyCompletions: {
      '2026-12-28': { dateKey: '2026-12-28', levelId: 14, moves: 22, timeMs: 61_000, stars: 2 },
    },
    tutorialCompleted: true,
    introSeen: true,
  };

  const cloud: SaveData = {
    unlockedLevelId: 9,
    levels: {
      2: { bestMoves: 6, stars: 3, bestTimeMs: 20_000 },
      7: { bestMoves: 10, stars: 2, bestTimeMs: 40_000 },
    },
    muted: false,
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.7,
    sfxVolume: 0.7,
    timerEnabled: true,
    selectedSkinId: 'classic-red',
    dailyCompletions: {
      '2026-12-28': { dateKey: '2026-12-28', levelId: 14, moves: 19, timeMs: 55_000, stars: 3 },
      '2026-12-27': { dateKey: '2026-12-27', levelId: 12, moves: 21, timeMs: 58_000, stars: 2 },
    },
    tutorialCompleted: false,
    introSeen: false,
  };

  const merged = mergeSaveData(local, cloud);
  assert.equal(merged.unlockedLevelId, 9);
  assert.deepEqual(merged.levels[1], { bestMoves: 5, stars: 3, bestTimeMs: 12_000 });
  assert.deepEqual(merged.levels[2], { bestMoves: 6, stars: 3, bestTimeMs: 20_000 });
  assert.deepEqual(merged.levels[7], { bestMoves: 10, stars: 2, bestTimeMs: 40_000 });
  assert.equal(merged.dailyCompletions?.['2026-12-28']?.moves, 19);
  assert.equal(merged.dailyCompletions?.['2026-12-28']?.stars, 3);
  assert.equal(merged.dailyCompletions?.['2026-12-27']?.levelId, 12);
  // Local user settings remain authoritative when local progress exists
  assert.equal(merged.muted, true);
  assert.equal(merged.timerEnabled, false);
  assert.equal(merged.selectedSkinId, 'cobalt-gt');
});

test('mergeSaveData adopts cloud preferences on a fresh device with no local progress', () => {
  const freshLocal: SaveData = {
    unlockedLevelId: 1,
    levels: {},
    muted: false,
    timerEnabled: true,
    selectedSkinId: 'classic-red',
    dailyCompletions: {},
  };
  const cloud: SaveData = {
    unlockedLevelId: 15,
    levels: { 1: { bestMoves: 5, stars: 3, bestTimeMs: 10_000 } },
    muted: true,
    timerEnabled: false,
    selectedSkinId: 'emerald-coupe',
    dailyCompletions: {},
    tutorialCompleted: true,
    introSeen: true,
  };
  const merged = mergeSaveData(freshLocal, cloud);
  assert.equal(merged.unlockedLevelId, 15);
  assert.equal(merged.muted, true);
  assert.equal(merged.timerEnabled, false);
  assert.equal(merged.selectedSkinId, 'emerald-coupe');
  assert.equal(merged.tutorialCompleted, true);
  assert.equal(merged.introSeen, true);
});

test('formatAdNotice returns helpful message for rewarded errors and null for midgame', () => {
  assert.equal(formatAdNotice('midgame', 'unfilled'), null);
  assert.match(formatAdNotice('rewarded', 'adblock') ?? '', /unlocked/i);
  assert.match(formatAdNotice('rewarded', 'unfilled') ?? '', /available/i);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../data/levels';
import {
  calculateMoveStars,
  CAR_SKINS,
  computeDailyStreaks,
  computePlayerStats,
  getDailyPuzzleLevelId,
  getHeroSkin,
  getNewlyUnlockedSkins,
  getUnlockedSkinIds,
} from './progression';

test('daily puzzle level id is deterministic per date and stays inside curated pool', () => {
  const a1 = getDailyPuzzleLevelId('2026-12-29', LEVELS.length);
  const a2 = getDailyPuzzleLevelId('2026-12-29', LEVELS.length);
  const b = getDailyPuzzleLevelId('2026-12-30', LEVELS.length);
  assert.equal(a1, a2);
  assert.ok(a1 >= 12 && a1 <= 75);
  assert.ok(b >= 12 && b <= 75);
  assert.notEqual(a1, b);
});

test('computeDailyStreaks calculates current and best streaks accurately', () => {
  const streaks = computeDailyStreaks(
    {
      '2026-12-24': { dateKey: '2026-12-24', levelId: 15, moves: 16, timeMs: 32000, stars: 3 },
      '2026-12-25': { dateKey: '2026-12-25', levelId: 22, moves: 20, timeMs: 41000, stars: 2 },
      '2026-12-26': { dateKey: '2026-12-26', levelId: 33, moves: 25, timeMs: 52000, stars: 3 },
      '2026-12-28': { dateKey: '2026-12-28', levelId: 40, moves: 29, timeMs: 60000, stars: 2 },
      '2026-12-29': { dateKey: '2026-12-29', levelId: 50, moves: 31, timeMs: 64000, stars: 3 },
    },
    '2026-12-29'
  );
  assert.equal(streaks.currentStreak, 2);
  assert.equal(streaks.bestStreak, 3);
});

test('computePlayerStats aggregates cleared count, stars, bests, and difficulty buckets', () => {
  const stats = computePlayerStats(
    {
      levels: {
        1: { bestMoves: 5, stars: 3, bestTimeMs: 9000 },
        2: { bestMoves: 6, stars: 2, bestTimeMs: 14000 },
        3: { bestMoves: 5, stars: 3, bestTimeMs: 11000 },
      },
      dailyCompletions: {
        '2026-12-29': { dateKey: '2026-12-29', levelId: 25, moves: 20, timeMs: 40000, stars: 3 },
      },
    },
    LEVELS,
    '2026-12-29'
  );
  assert.equal(stats.clearedCount, 3);
  assert.equal(stats.totalLevels, 100);
  assert.equal(stats.totalStars, 8);
  assert.equal(stats.totalBestMoves, 16);
  assert.equal(stats.fastestTimeMs, 9000);
  assert.equal(stats.bestMovesSingle, 5);
  assert.equal(stats.dailyCompletedCount, 1);
  assert.equal(stats.dailyStreak, 1);
  assert.equal(stats.byDifficulty.length, 5);
});

test('unlockable car skins unlock by cleared lots, stars, and daily puzzles', () => {
  const fresh = computePlayerStats({ levels: {}, dailyCompletions: {} }, LEVELS, '2026-12-29');
  assert.deepEqual(getUnlockedSkinIds(fresh), ['classic_red']);
  assert.equal(getHeroSkin('nonexistent').id, 'classic_red');

  const after3 = computePlayerStats(
    {
      levels: {
        1: { bestMoves: 5, stars: 3, bestTimeMs: 9000 },
        2: { bestMoves: 6, stars: 3, bestTimeMs: 10000 },
        3: { bestMoves: 5, stars: 3, bestTimeMs: 8000 },
      },
      dailyCompletions: {
        '2026-12-29': { dateKey: '2026-12-29', levelId: 20, moves: 18, timeMs: 36000, stars: 3 },
      },
    },
    LEVELS,
    '2026-12-29'
  );
  const newly = getNewlyUnlockedSkins(fresh, after3).map((s) => s.id);
  assert.ok(newly.includes('midnight_slate'));
  assert.ok(newly.includes('emerald_gt'));
  assert.equal(CAR_SKINS.length, 6);
});

test('calculateMoveStars rewards par efficiency cleanly', () => {
  assert.equal(calculateMoveStars(5, 5), 3);
  assert.equal(calculateMoveStars(4, 5), 3);
  assert.equal(calculateMoveStars(9, 5), 2);
  assert.equal(calculateMoveStars(15, 5), 1);
});

import { LevelDefinition, LevelProgress, SaveData } from '../types';

export interface CarSkin {
  id: string;
  name: string;
  color: string;
  accentColor: string;
  unlockLabel: string;
  requirement:
    | { kind: 'default' }
    | { kind: 'cleared'; count: number }
    | { kind: 'stars'; count: number }
    | { kind: 'daily'; count: number }
    | { kind: 'streak'; count: number };
}

export const CAR_SKINS: CarSkin[] = [
  {
    id: 'classic_red',
    name: 'Vermilion GT',
    color: '#e04632',
    accentColor: '#f8f5ec',
    unlockLabel: 'Starter',
    requirement: { kind: 'default' },
  },
  {
    id: 'midnight_slate',
    name: 'Midnight Slate',
    color: '#2c3d4f',
    accentColor: '#d9e3ec',
    unlockLabel: 'Clear 3 lots',
    requirement: { kind: 'cleared', count: 3 },
  },
  {
    id: 'sunburst_gold',
    name: 'Sunburst Rally',
    color: '#e2a729',
    accentColor: '#23282e',
    unlockLabel: 'Clear 10 lots',
    requirement: { kind: 'cleared', count: 10 },
  },
  {
    id: 'coastal_teal',
    name: 'Coastal Teal',
    color: '#226c78',
    accentColor: '#f7f3e8',
    unlockLabel: 'Earn 30 stars',
    requirement: { kind: 'stars', count: 30 },
  },
  {
    id: 'emerald_gt',
    name: 'British Emerald',
    color: '#2f6d52',
    accentColor: '#f2e4bd',
    unlockLabel: 'Complete 1 Daily',
    requirement: { kind: 'daily', count: 1 },
  },
  {
    id: 'obsidian_gold',
    name: 'Obsidian Gold',
    color: '#1e242b',
    accentColor: '#e9bd4e',
    unlockLabel: 'Clear 40 lots',
    requirement: { kind: 'cleared', count: 40 },
  },
];

export const DEFAULT_CAR_SKIN_ID = 'classic_red';

export interface DailyCompletionRecord {
  dateKey: string;
  levelId: number;
  moves: number;
  timeMs: number;
  stars: 1 | 2 | 3;
}

export interface DifficultyBucketStats {
  difficulty: LevelDefinition['difficulty'];
  total: number;
  cleared: number;
  bestMovesSum: number;
  avgBestMoves: number | null;
  fastestMs: number | null;
}

export interface PlayerStatsSummary {
  totalLevels: number;
  clearedCount: number;
  totalStars: number;
  maxStars: number;
  totalBestMoves: number;
  avgBestMoves: number | null;
  fastestTimeMs: number | null;
  bestMovesSingle: number | null;
  dailyCompletedCount: number;
  dailyStreak: number;
  dailyBestStreak: number;
  byDifficulty: DifficultyBucketStats[];
}

export function getHeroSkin(skinId?: string | null): CarSkin {
  return CAR_SKINS.find((s) => s.id === skinId) ?? CAR_SKINS[0];
}

export function isSkinUnlocked(skin: CarSkin, stats: PlayerStatsSummary): boolean {
  switch (skin.requirement.kind) {
    case 'default':
      return true;
    case 'cleared':
      return stats.clearedCount >= skin.requirement.count;
    case 'stars':
      return stats.totalStars >= skin.requirement.count;
    case 'daily':
      return stats.dailyCompletedCount >= skin.requirement.count;
    case 'streak':
      return stats.dailyBestStreak >= skin.requirement.count;
  }
}

export function getUnlockedSkinIds(stats: PlayerStatsSummary): string[] {
  return CAR_SKINS.filter((s) => isSkinUnlocked(s, stats)).map((s) => s.id);
}

export function getNewlyUnlockedSkins(
  prevStats: PlayerStatsSummary,
  nextStats: PlayerStatsSummary
): CarSkin[] {
  const prevSet = new Set(getUnlockedSkinIds(prevStats));
  return CAR_SKINS.filter((s) => !prevSet.has(s.id) && isSkinUnlocked(s, nextStats));
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministically picks a verified, engaging daily traffic puzzle
 * from the curated pool (Lots 12–75) for the given local calendar date.
 */
export function getDailyPuzzleLevelId(dateKey: string, totalLevels = 100): number {
  const minId = Math.min(12, totalLevels);
  const maxId = Math.min(75, totalLevels);
  const span = Math.max(1, maxId - minId + 1);
  return minId + (hashDateKey(`daily_lot_${dateKey}`) % span);
}

export function getDailyPuzzleLabel(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return 'Daily Traffic Puzzle';
  }
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function prevDateKeyOf(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

export function computeDailyStreaks(
  dailyCompletions: Record<string, DailyCompletionRecord>,
  todayKey: string = getLocalDateKey()
): { currentStreak: number; bestStreak: number } {
  const keys = Object.keys(dailyCompletions).sort();
  if (keys.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  let bestStreak = 1;
  let run = 1;
  for (let i = 1; i < keys.length; i++) {
    if (prevDateKeyOf(keys[i]) === keys[i - 1]) {
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else if (keys[i] !== keys[i - 1]) {
      run = 1;
    }
  }

  let currentStreak = 0;
  let cursor = dailyCompletions[todayKey] ? todayKey : prevDateKeyOf(todayKey);
  while (dailyCompletions[cursor]) {
    currentStreak += 1;
    cursor = prevDateKeyOf(cursor);
  }

  return { currentStreak, bestStreak };
}

export function computePlayerStats(
  save: Pick<SaveData, 'levels' | 'dailyCompletions'>,
  levels: LevelDefinition[],
  todayKey: string = getLocalDateKey()
): PlayerStatsSummary {
  const levelMap: Record<number, LevelProgress> = save.levels ?? {};
  const dailies = save.dailyCompletions ?? {};
  const entries = Object.entries(levelMap);

  let totalStars = 0;
  let totalBestMoves = 0;
  let fastestTimeMs: number | null = null;
  let bestMovesSingle: number | null = null;

  for (const [, prog] of entries) {
    totalStars += prog.stars;
    totalBestMoves += prog.bestMoves;
    if (fastestTimeMs === null || prog.bestTimeMs < fastestTimeMs) {
      fastestTimeMs = prog.bestTimeMs;
    }
    if (bestMovesSingle === null || prog.bestMoves < bestMovesSingle) {
      bestMovesSingle = prog.bestMoves;
    }
  }

  const order: LevelDefinition['difficulty'][] = [
    'Easy',
    'Medium',
    'Hard',
    'Very Hard',
    'Extreme',
  ];
  const byDifficulty: DifficultyBucketStats[] = order.map((difficulty) => {
    const group = levels.filter((l) => l.difficulty === difficulty);
    let cleared = 0;
    let bestMovesSum = 0;
    let fastestMs: number | null = null;
    for (const lvl of group) {
      const p = levelMap[lvl.id];
      if (!p) continue;
      cleared += 1;
      bestMovesSum += p.bestMoves;
      if (fastestMs === null || p.bestTimeMs < fastestMs) {
        fastestMs = p.bestTimeMs;
      }
    }
    return {
      difficulty,
      total: group.length,
      cleared,
      bestMovesSum,
      avgBestMoves: cleared > 0 ? Math.round((bestMovesSum / cleared) * 10) / 10 : null,
      fastestMs,
    };
  });

  const { currentStreak, bestStreak } = computeDailyStreaks(dailies, todayKey);
  const clearedCount = entries.length;

  return {
    totalLevels: levels.length,
    clearedCount,
    totalStars,
    maxStars: levels.length * 3,
    totalBestMoves,
    avgBestMoves: clearedCount > 0 ? Math.round((totalBestMoves / clearedCount) * 10) / 10 : null,
    fastestTimeMs,
    bestMovesSingle,
    dailyCompletedCount: Object.keys(dailies).length,
    dailyStreak: currentStreak,
    dailyBestStreak: bestStreak,
    byDifficulty,
  };
}

export function calculateMoveStars(moves: number, par: number): 1 | 2 | 3 {
  if (moves <= par) return 3;
  const twoStarBuffer = Math.max(4, Math.ceil(par * 0.3));
  if (moves <= par + twoStarBuffer) return 2;
  return 1;
}

import { LevelDefinition } from '../types';

export interface DifficultyTier {
  id: 'easy' | 'medium' | 'hard' | 'very-hard' | 'extreme';
  rangeLabel: string;
  shortLabel: string;
  title: LevelDefinition['difficulty'];
  minId: number;
  maxId: number;
}

export const DIFFICULTY_TIERS: readonly DifficultyTier[] = [
  { id: 'easy', rangeLabel: '1–10', shortLabel: 'Easy', title: 'Easy', minId: 1, maxId: 10 },
  { id: 'medium', rangeLabel: '11–25', shortLabel: 'Medium', title: 'Medium', minId: 11, maxId: 25 },
  { id: 'hard', rangeLabel: '26–45', shortLabel: 'Hard', title: 'Hard', minId: 26, maxId: 45 },
  { id: 'very-hard', rangeLabel: '46–70', shortLabel: 'V.Hard', title: 'Very Hard', minId: 46, maxId: 70 },
  { id: 'extreme', rangeLabel: '71+', shortLabel: 'Extreme', title: 'Extreme', minId: 71, maxId: Infinity },
] as const;

export function getTierForLevelId(levelId: number): DifficultyTier {
  return (
    DIFFICULTY_TIERS.find((t) => levelId >= t.minId && levelId <= t.maxId) ??
    DIFFICULTY_TIERS[DIFFICULTY_TIERS.length - 1]
  );
}

export function getDifficultyForLevelId(levelId: number): LevelDefinition['difficulty'] {
  return getTierForLevelId(levelId).title;
}

export interface LevelComplexityMetrics {
  score: number;
  par: number;
  distinctMoved: number;
  vehicleCount: number;
  longVehicles: number;
  occupiedCells: number;
  density: number;
  mechanicWeight: number;
}

/**
 * Deterministic multi-factor difficulty score used to organize consecutive levels
 * and verify smooth progression as vehicle count, sizes, blocking chains, and
 * puzzle mechanics escalate.
 */
export function computeLevelComplexity(
  level: LevelDefinition,
  distinctMoved?: number
): LevelComplexityMetrics {
  const vehicleCount = level.vehicles.length;
  const longVehicles = level.vehicles.filter((v) => v.length >= 3).length;
  const obstacleCells = level.obstacles?.length ?? 0;
  const zoneCells = level.restrictedZones?.length ?? 0;
  const queuedCars = (level.entrances ?? []).reduce((sum, e) => sum + e.queue.length, 0);
  const entranceCount = level.entrances?.length ?? 0;
  const signalWeight = level.exits.some((e) => e.signal) ? 1.5 : 0;

  const occupiedCells =
    level.vehicles.reduce((sum, v) => sum + v.length, 0) + obstacleCells;
  const totalCells = Math.max(1, level.cols * level.rows);
  const density = occupiedCells / totalCells;

  const mechanicWeight =
    obstacleCells * 0.8 +
    zoneCells * 0.7 +
    queuedCars * 1.4 +
    (entranceCount > 1 ? 1.5 : 0) +
    signalWeight;

  const chainDepth = distinctMoved ?? Math.min(vehicleCount, Math.max(2, level.par - 1));

  // Weighted composite score prioritizing chain reactions (par + dependent moves)
  // over simply stuffing more static cars onto the lot.
  const score =
    level.par * 4.5 +
    chainDepth * 2.8 +
    vehicleCount * 0.65 +
    longVehicles * 1.15 +
    density * 6.5 +
    mechanicWeight * 1.4;

  return {
    score: Math.round(score * 100) / 100,
    par: level.par,
    distinctMoved: chainDepth,
    vehicleCount,
    longVehicles,
    occupiedCells,
    density: Math.round(density * 1000) / 1000,
    mechanicWeight: Math.round(mechanicWeight * 100) / 100,
  };
}

/**
 * Pure helper returning a canonical structural signature for duplicate-layout detection.
 */
export function getLevelLayoutSignature(level: LevelDefinition): string {
  const vehiclesSig = level.vehicles
    .map((v) => `${v.isTarget ? 'H' : 'V'}:${v.x},${v.y},${v.length},${v.orientation}`)
    .sort()
    .join(';');
  const obsSig = (level.obstacles ?? [])
    .map((o) => `${o.x},${o.y}`)
    .sort()
    .join(',');
  return `${level.cols}x${level.rows}|${vehiclesSig}${obsSig ? `|O:${obsSig}` : ''}`;
}

/**
 * Sorts a batch of levels by increasing difficulty score (tie-breaking on par,
 * vehicle count, and original id) and optionally re-numbers them consecutively.
 */
export function sortLevelsByDifficulty(
  levels: LevelDefinition[],
  options?: { renumberFrom?: number; lockFirstIds?: number[] }
): LevelDefinition[] {
  const lockedSet = new Set(options?.lockFirstIds ?? []);
  const locked = levels.filter((l) => lockedSet.has(l.id));
  const sortable = levels.filter((l) => !lockedSet.has(l.id));

  sortable.sort((a, b) => {
    const ca = computeLevelComplexity(a);
    const cb = computeLevelComplexity(b);
    if (ca.score !== cb.score) return ca.score - cb.score;
    if (a.par !== b.par) return a.par - b.par;
    if (a.vehicles.length !== b.vehicles.length) return a.vehicles.length - b.vehicles.length;
    return a.id - b.id;
  });

  const ordered = [...locked, ...sortable];
  if (typeof options?.renumberFrom !== 'number') {
    return ordered;
  }

  let nextId = options.renumberFrom;
  return ordered.map((lvl) => {
    const id = nextId++;
    return {
      ...lvl,
      id,
      difficulty: getDifficultyForLevelId(id),
    };
  });
}

export interface TierProgressionSummary {
  tierId: DifficultyTier['id'];
  title: DifficultyTier['title'];
  count: number;
  minPar: number;
  maxPar: number;
  avgPar: number;
  avgVehicles: number;
  avgLongVehicles: number;
  avgScore: number;
}

export function getTierProgressionSummaries(
  levels: LevelDefinition[]
): TierProgressionSummary[] {
  const avg = (vals: number[]): number =>
    vals.length === 0 ? 0 : Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100;

  return DIFFICULTY_TIERS.map((tier) => {
    const group = levels.filter((l) => l.id >= tier.minId && l.id <= tier.maxId);
    const pars = group.map((l) => l.par);
    const vehs = group.map((l) => l.vehicles.length);
    const longs = group.map((l) => l.vehicles.filter((v) => v.length >= 3).length);
    const scores = group.map((l) => computeLevelComplexity(l).score);
    return {
      tierId: tier.id,
      title: tier.title,
      count: group.length,
      minPar: pars.length ? Math.min(...pars) : 0,
      maxPar: pars.length ? Math.max(...pars) : 0,
      avgPar: avg(pars),
      avgVehicles: avg(vehs),
      avgLongVehicles: avg(longs),
      avgScore: avg(scores),
    };
  }).filter((s) => s.count > 0);
}

/**
 * Returns the time budget per optimal PAR move in seconds.
 * Smoothly decreases from 6.0s/move at level 11 down to 3.0s/move at level 100.
 */
export function getSecondsPerMove(levelId: number): number {
  const id = Math.max(1, Math.floor(levelId));
  if (id <= 11) return 6;
  if (id >= 100) return 3;
  return 6 - ((id - 11) / 89) * 3;
}

/**
 * Returns the countdown time limit in milliseconds: PAR × seconds per move.
 */
export function getLevelTimeLimitMs(levelId: number, par = 5): number {
  const safePar = Math.max(1, Math.round(par));
  const seconds = Math.round(safePar * getSecondsPerMove(levelId));
  return Math.max(10, seconds) * 1000;
}

/**
 * Awards 1–3 stars based on remaining countdown time ratio.
 */
export function calculateTimeStars(remainingMs: number, timeLimitMs: number): 1 | 2 | 3 {
  if (timeLimitMs <= 0) return 1;
  const ratio = Math.max(0, remainingMs) / timeLimitMs;
  if (ratio >= 0.45) return 3;
  if (ratio >= 0.18) return 2;
  return 1;
}


import fs from 'fs';
import {
  solveLevelMinMoves,
  validateLevel,
} from '../src/game/logic/board';
import {
  computeLevelComplexity,
  getDifficultyForLevelId,
  getLevelLayoutSignature,
} from '../src/game/logic/difficulty';
import {
  CardinalDir,
  LevelDefinition,
  Orientation,
  VehicleState,
  VehicleStyle,
} from '../src/game/types';

const LEVELS_PATH = 'src/game/data/levels.json';
const levels: LevelDefinition[] = JSON.parse(fs.readFileSync(LEVELS_PATH, 'utf8'));

// Deterministic PRNG
let seed = 20261228;
function rand(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function randInt(min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1));
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

const COLORS = [
  '#4f708d', '#4c8076', '#d4a043', '#6c5f7b', '#4a5159',
  '#c96f55', '#6b7b66', '#e2ded2', '#3e5d7a', '#e2b53e',
];

function styleForLength(len: 2 | 3 | 4, idx: number): VehicleStyle {
  if (len >= 3) return 'bus';
  const list: VehicleStyle[] = ['sedan', 'coupe', 'van', 'suv', 'taxi'];
  return list[idx % list.length];
}

function cloneLevel(lvl: LevelDefinition): LevelDefinition {
  return JSON.parse(JSON.stringify(lvl));
}

function targetForId(id: number): {
  minPar: number;
  targetPar: number;
  maxPar: number;
  maxVehicles: number;
  maxExplored: number;
  attempts: number;
} {
  const isTeaching = [11, 21, 31, 41, 51, 61, 71, 81, 91].includes(id);
  if (id === 1) return { minPar: 5, targetPar: 5, maxPar: 5, maxVehicles: 9, maxExplored: 10000, attempts: 0 };
  if (id <= 10) return { minPar: 4, targetPar: 5, maxPar: 6, maxVehicles: 9, maxExplored: 8000, attempts: 0 };
  if (id <= 25) {
    return {
      minPar: isTeaching ? 5 : 6,
      targetPar: isTeaching ? 6 : 7,
      maxPar: isTeaching ? 7 : 8,
      maxVehicles: 15,
      maxExplored: 7500,
      attempts: 55,
    };
  }
  if (id <= 45) {
    return {
      minPar: isTeaching ? 6 : 7,
      targetPar: isTeaching ? 7 : 8,
      maxPar: isTeaching ? 8 : 9,
      maxVehicles: 20,
      maxExplored: 9000,
      attempts: 60,
    };
  }
  if (id <= 70) {
    return {
      minPar: isTeaching ? 7 : 8,
      targetPar: isTeaching ? 8 : 10,
      maxPar: isTeaching ? 9 : 11,
      maxVehicles: 22,
      maxExplored: 11000,
      attempts: 65,
    };
  }
  return {
    minPar: isTeaching ? 7 : 9,
    targetPar: isTeaching ? 9 : id <= 85 ? 11 : 12,
    maxPar: isTeaching ? 10 : 14,
    maxVehicles: 25,
    maxExplored: 13000,
    attempts: 75,
  };
}

function isHeroExitCell(x: number, y: number, hero: VehicleState): boolean {
  if (hero.dir === 'right') return y === hero.y && x >= hero.x;
  if (hero.dir === 'left') return y === hero.y && x <= hero.x + hero.length - 1;
  if (hero.dir === 'down') return x === hero.x && y >= hero.y;
  return x === hero.x && y <= hero.y + hero.length - 1;
}

function getEmptyGrid(lvl: LevelDefinition): boolean[][] {
  const g = Array.from({ length: lvl.rows }, () => Array(lvl.cols).fill(false));
  for (const o of lvl.obstacles ?? []) {
    if (o.y >= 0 && o.y < lvl.rows && o.x >= 0 && o.x < lvl.cols) g[o.y][o.x] = true;
  }
  for (const v of lvl.vehicles) {
    for (let i = 0; i < v.length; i++) {
      const cx = v.orientation === 'h' ? v.x + i : v.x;
      const cy = v.orientation === 'v' ? v.y + i : v.y;
      if (cy >= 0 && cy < lvl.rows && cx >= 0 && cx < lvl.cols) g[cy][cx] = true;
    }
  }
  return g;
}

function tryMutate(lvl: LevelDefinition, maxVehicles: number, hero: VehicleState): LevelDefinition | null {
  const cand = cloneLevel(lvl);
  const nonHero = cand.vehicles.filter((v) => !v.isTarget);
  if (nonHero.length === 0) return null;

  const roll = rand();

  if (roll < 0.34) {
    // Shift a non-hero vehicle 1 cell along its axis to tighten chains / block a shortcut
    const v = pick(nonHero);
    const delta = rand() < 0.5 ? 1 : -1;
    if (v.orientation === 'h') v.x += delta;
    else v.y += delta;
    if (v.x < 0 || v.y < 0 || (v.orientation === 'h' ? v.x + v.length > cand.cols : v.y + v.length > cand.rows)) {
      return null;
    }
  } else if (roll < 0.62) {
    // Extend a car length (2->3 or 3->4 on larger lots) to close escape lanes
    const extendable = nonHero.filter((v) =>
      cand.id >= 11 ? v.length < 3 || (cand.cols >= 8 && v.length < 4 && rand() < 0.35) : v.length < 3
    );
    if (extendable.length === 0) return null;
    const v = pick(extendable);
    const growBack = rand() < 0.5;
    if (growBack) {
      if (v.orientation === 'h') v.x -= 1;
      else v.y -= 1;
    }
    const newLen = (v.length + 1) as 2 | 3 | 4;
    // Never place an inline vehicle on the hero's exit corridor (single-exit constraint!)
    if (v.orientation === hero.orientation) {
      for (let i = 0; i < newLen; i++) {
        const cx = v.orientation === 'h' ? v.x + i : v.x;
        const cy = v.orientation === 'v' ? v.y + i : v.y;
        if (isHeroExitCell(cx, cy, hero)) return null;
      }
    }
    v.length = newLen;
    if (newLen >= 3) v.style = 'bus';
  } else if (roll < 0.88 && cand.vehicles.length < maxVehicles) {
    // Add a new perpendicular blocker near the hero lane or existing blockers
    const occ = getEmptyGrid(cand);
    const orient: Orientation = rand() < 0.65
      ? (hero.orientation === 'h' ? 'v' : 'h')
      : hero.orientation;
    const dir: CardinalDir = orient === 'h'
      ? (rand() < 0.5 ? 'right' : 'left')
      : (rand() < 0.5 ? 'down' : 'up');
    const len: 2 | 3 = cand.id >= 26 && rand() < 0.38 ? 3 : 2;
    const x = randInt(0, orient === 'h' ? cand.cols - len : cand.cols - 1);
    const y = randInt(0, orient === 'v' ? cand.rows - len : cand.rows - 1);
    for (let i = 0; i < len; i++) {
      const cx = orient === 'h' ? x + i : x;
      const cy = orient === 'v' ? y + i : y;
      if (occ[cy][cx]) return null;
      if (orient === hero.orientation && isHeroExitCell(cx, cy, hero)) return null;
    }
    const nextIdx = cand.vehicles.length + 1;
    const newId = `m${nextIdx}_${randInt(10, 99)}`;
    cand.vehicles.push({
      id: newId,
      x,
      y,
      length: len,
      orientation: orient,
      dir,
      color: COLORS[nextIdx % COLORS.length],
      style: styleForLength(len, nextIdx),
    });
  } else {
    // Pull hero back 1 cell away from its exit if possible to deepen the blocker corridor
    const candHero = cand.vehicles.find((v) => v.isTarget);
    if (!candHero) return null;
    if (candHero.dir === 'right') candHero.x -= 1;
    else if (candHero.dir === 'left') candHero.x += 1;
    else if (candHero.dir === 'down') candHero.y -= 1;
    else candHero.y += 1;
    if (
      candHero.x < 0 ||
      candHero.y < 0 ||
      (candHero.orientation === 'h' ? candHero.x + candHero.length > cand.cols : candHero.y + candHero.length > cand.rows)
    ) {
      return null;
    }
  }

  return cand;
}

const usedSigs = new Set<string>(levels.map(getLevelLayoutSignature));
let upgradedCount = 0;

for (let i = 0; i < levels.length; i++) {
  const original = levels[i];
  const cfg = targetForId(original.id);
  const hero0 = original.vehicles.find((v) => v.isTarget)!;
  const origSolved = solveLevelMinMoves(original, 40000);
  if (origSolved.solvable && original.par >= cfg.targetPar) {
    continue;
  }
  if (cfg.attempts === 0) continue;

  let best = cloneLevel(original);
  let bestPar = origSolved.solvable ? origSolved.minMoves : original.par;
  let bestDist = origSolved.solvable ? origSolved.distinctVehiclesMoved : 2;
  let bestSig = getLevelLayoutSignature(best);

  for (let attempt = 0; attempt < cfg.attempts; attempt++) {
    // Mix exploring from current best (hill-climbing) with occasional restart from original
    const base = attempt % 35 === 34 ? original : best;
    const baseHero = base.vehicles.find((v) => v.isTarget) ?? hero0;
    const cand = tryMutate(base, cfg.maxVehicles, baseHero);
    if (!cand) continue;

    // Preserve lot-specific teaching requirement on Lot 11 (must have length-4 bus)
    if (original.id === 11 && !cand.vehicles.some((v) => v.length === 4)) continue;

    const val = validateLevel(cand);
    if (!val.valid) continue;

    const sig = getLevelLayoutSignature(cand);
    if (sig !== bestSig && usedSigs.has(sig)) continue;

    const solved = solveLevelMinMoves(cand, cfg.maxExplored);
    if (!solved.solvable || solved.exitedOtherIds.length > 0) continue;
    if (solved.minMoves > cfg.maxPar) continue;

    const isStrictlyHarder =
      solved.minMoves > bestPar ||
      (solved.minMoves === bestPar && solved.distinctVehiclesMoved > bestDist);

    if (isStrictlyHarder) {
      usedSigs.delete(bestSig);
      usedSigs.add(sig);
      best = cand;
      best.par = solved.minMoves;
      bestPar = solved.minMoves;
      bestDist = solved.distinctVehiclesMoved;
      bestSig = sig;
      if (bestPar >= cfg.targetPar && bestDist >= Math.min(bestPar - 1, 8)) {
        break;
      }
    }
  }

  if (bestPar > original.par || (bestPar === original.par && bestDist > origSolved.distinctVehiclesMoved)) {
    levels[i] = best;
    upgradedCount++;
    console.log(
      `Lot ${best.id} (${best.name}): par ${original.par}->${bestPar}, distinct ${origSolved.distinctVehiclesMoved}->${bestDist}, veh ${original.vehicles.length}->${best.vehicles.length}`
    );
  }
}

// Smoothly organize non-teaching levels within each mechanic band by increasing complexity score
// so every band and every tier climbs steadily without displacing teaching milestones or moving queues into Lots 1-30!
const BANDS: [number, number][] = [
  [2, 10],
  [12, 20],
  [22, 25],
  [26, 30],
  [32, 40],
  [42, 45],
  [46, 50],
  [52, 60],
  [62, 70],
  [72, 80],
  [82, 90],
  [92, 100],
];

for (const [minId, maxId] of BANDS) {
  const slice = levels.filter((l) => l.id >= minId && l.id <= maxId);
  const scored = slice.map((l) => {
    const s = solveLevelMinMoves(l, 60000);
    return {
      lvl: l,
      score: computeLevelComplexity(l, s.distinctVehiclesMoved).score,
      par: s.minMoves,
      veh: l.vehicles.length,
    };
  });
  scored.sort((a, b) => {
    if (a.par !== b.par) return a.par - b.par;
    if (a.score !== b.score) return a.score - b.score;
    return a.veh - b.veh;
  });

  // Preserve consecutive IDs & original level names slot-by-slot so ordering feels seamless
  const ids = slice.map((l) => l.id).sort((a, b) => a - b);
  for (let k = 0; k < scored.length; k++) {
    const targetId = ids[k];
    const updated: LevelDefinition = {
      ...scored[k].lvl,
      id: targetId,
      difficulty: getDifficultyForLevelId(targetId),
      par: scored[k].par,
    };
    const idx = levels.findIndex((x) => x.id === targetId);
    if (idx !== -1) levels[idx] = updated;
  }
}

levels.sort((a, b) => a.id - b.id);
fs.writeFileSync(LEVELS_PATH, JSON.stringify(levels, null, 2) + '\n', 'utf8');
console.log(`Done! Upgraded ${upgradedCount} levels and smoothly re-ordered all mechanic bands.`);

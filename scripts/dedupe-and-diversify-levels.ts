import fs from 'fs';
import {
  applyMove,
  cloneVehicles,
  getMoveBounds,
  getVehicleLaneIndex,
  solveLevelMinMoves,
  validateLevel,
} from '../src/game/logic/board';
import {
  computeLevelComplexity,
  getDifficultyForLevelId,
  getTierProgressionSummaries,
} from '../src/game/logic/difficulty';
import {
  getCanonicalLayoutOnlySignature,
  getCanonicalPatternSignature,
  getMaxShapeOverlap,
  transformVehiclesD4,
} from '../src/game/logic/symmetry';
import {
  BoundaryExit,
  CardinalDir,
  FixedObstacle,
  LevelDefinition,
  ParkingEntrance,
  RestrictedZone,
  VehicleState,
  VehicleStyle,
} from '../src/game/types';

const LEVELS_PATH = 'src/game/data/levels.json';
const rawLevels: LevelDefinition[] = JSON.parse(fs.readFileSync(LEVELS_PATH, 'utf8'));

let seed = 20261231;
function rand(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function randInt(min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1));
}
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

const COLORS = [
  '#4f7390',
  '#4c8076',
  '#cf9a36',
  '#6c5a74',
  '#555e68',
  '#bf6c5a',
  '#6e7c6d',
  '#dedad0',
  '#3f5975',
  '#e5b132',
];
const CAR_STYLES: VehicleStyle[] = ['sedan', 'coupe', 'van', 'suv', 'taxi'];

function bandForId(id: number): {
  minPar: number;
  maxPar: number;
  minVehicles: number;
  maxVehicles: number;
  minLong: number;
  maxLong: number;
} {
  if (id <= 20) return { minPar: 15, maxPar: 20, minVehicles: 11, maxVehicles: 15, minLong: 2, maxLong: 5 };
  if (id <= 25) return { minPar: 19, maxPar: 24, minVehicles: 12, maxVehicles: 15, minLong: 3, maxLong: 5 };
  if (id <= 30) return { minPar: 19, maxPar: 24, minVehicles: 15, maxVehicles: 18, minLong: 3, maxLong: 6 };
  if (id <= 45) return { minPar: 19, maxPar: 28, minVehicles: 15, maxVehicles: 20, minLong: 4, maxLong: 6 };
  if (id <= 70) return { minPar: 21, maxPar: 32, minVehicles: 18, maxVehicles: 22, minLong: 5, maxLong: 7 };
  return { minPar: 21, maxPar: 38, minVehicles: 19, maxVehicles: 25, minLong: 5, maxLong: 9 };
}

function getHeroEndingKey(lvl: LevelDefinition): string {
  const hero = lvl.vehicles.find((v) => v.isTarget)!;
  const lane = getVehicleLaneIndex(hero);
  const exitDist =
    hero.dir === 'right'
      ? lvl.cols - (hero.x + hero.length)
      : hero.dir === 'left'
      ? hero.x
      : hero.dir === 'down'
      ? lvl.rows - (hero.y + hero.length)
      : hero.y;
  return `${lvl.cols}x${lvl.rows}|${hero.dir}|l${lane}|d${exitDist}`;
}

function recolorVehicles(vs: VehicleState[], offset: number): VehicleState[] {
  return vs.map((v, idx) => {
    if (v.isTarget) return { ...v, color: '#e04632', accentColor: '#f8f5ec', style: 'hero' };
    return {
      ...v,
      color: COLORS[(idx + offset) % COLORS.length],
      style: v.length >= 4 ? 'bus' : v.length === 3 ? (idx % 3 === 0 ? 'van' : 'bus') : CAR_STYLES[(idx + offset) % CAR_STYLES.length],
    };
  });
}

function canPlaceRect(
  vs: VehicleState[],
  obstacles: FixedObstacle[] | undefined,
  cols: number,
  rows: number,
  x: number,
  y: number,
  len: number,
  orient: 'h' | 'v'
): boolean {
  const occ = new Set<string>();
  for (const v of vs) {
    for (let k = 0; k < v.length; k++) {
      const cx = v.orientation === 'h' ? v.x + k : v.x;
      const cy = v.orientation === 'v' ? v.y + k : v.y;
      occ.add(`${cx},${cy}`);
    }
  }
  for (const o of obstacles ?? []) occ.add(`${o.x},${o.y}`);
  for (let k = 0; k < len; k++) {
    const cx = orient === 'h' ? x + k : x;
    const cy = orient === 'v' ? y + k : y;
    if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) return false;
    if (occ.has(`${cx},${cy}`)) return false;
  }
  return true;
}

function buildDistinctVariant(
  template: LevelDefinition,
  seedLvl: LevelDefinition,
  attempt: number,
  preferredDir: CardinalDir
): LevelDefinition | null {
  const band = bandForId(template.id);

  // Transform seed with a random D4 orientation so hero exits from diverse angles (POVs)
  let rot = (attempt % 4) as 0 | 1 | 2 | 3;
  let flip = Math.floor(attempt / 4) % 2 === 1;
  const origDir = seedLvl.vehicles.find((v) => v.isTarget)!.dir;
  for (let r = 0; r < 4; r++) {
    for (const f of [false, true]) {
      const t = transformVehiclesD4(seedLvl.vehicles, seedLvl.cols, seedLvl.rows, r as 0 | 1 | 2 | 3, f);
      if (t.heroDir === preferredDir && rand() < 0.7) {
        rot = r as 0 | 1 | 2 | 3;
        flip = f;
      }
    }
  }

  let cols = seedLvl.cols;
  let rows = seedLvl.rows;
  let vs: VehicleState[] = cloneVehicles(seedLvl.vehicles).map((v) => {
    delete v.rule;
    return v;
  });

  // Apply D4 transform cleanly to vehicles
  const transformPt = (x: number, y: number, w: number, h: number, c0: number, r0: number) => {
    let nx = x, ny = y, nw = w, nh = h, cc = c0, rr = r0;
    if (flip) nx = cc - (nx + nw);
    for (let k = 0; k < rot; k++) {
      const tx = rr - (ny + nh);
      const ty = nx;
      nx = tx; ny = ty;
      [nw, nh] = [nh, nw];
      [cc, rr] = [rr, cc];
    }
    return { x: nx, y: ny, w: nw, h: nh, cols: cc, rows: rr };
  };
  const transformDir = (d: CardinalDir): CardinalDir => {
    let nd: CardinalDir = d;
    if (flip) nd = nd === 'left' ? 'right' : nd === 'right' ? 'left' : nd;
    for (let k = 0; k < rot; k++) {
      nd = nd === 'right' ? 'down' : nd === 'down' ? 'left' : nd === 'left' ? 'up' : 'right';
    }
    return nd;
  };

  let nextCols = cols, nextRows = rows;
  vs = vs.map((v) => {
    const w = v.orientation === 'h' ? v.length : 1;
    const h = v.orientation === 'v' ? v.length : 1;
    const t = transformPt(v.x, v.y, w, h, cols, rows);
    nextCols = t.cols;
    nextRows = t.rows;
    return {
      ...v,
      x: t.x,
      y: t.y,
      orientation: t.w > t.h ? 'h' : 'v',
      dir: transformDir(v.dir),
    };
  });
  cols = nextCols;
  rows = nextRows;

  // Diversify board dimensions & shift offset so layout geometry is genuinely different!
  const maxDim = template.id >= 99 ? 10 : 9;
  const addC = cols < maxDim && rand() < 0.7 ? 1 : 0;
  const addR = rows < maxDim && (addC === 0 || rand() < (template.id > 70 ? 0.6 : 0.45)) ? 1 : 0;
  const shiftX = addC ? randInt(0, addC) : 0;
  const shiftY = addR ? randInt(0, addR) : 0;
  cols += addC;
  rows += addR;
  vs = vs.map((v) => ({ ...v, x: v.x + shiftX, y: v.y + shiftY }));

  const hero = vs.find((v) => v.isTarget)!;
  const isHeroH = hero.orientation === 'h';
  const heroLane = getVehicleLaneIndex(hero);

  // Add/adjust vehicles to match tier count & create genuinely new interlocking patterns
  const targetMin = band.minVehicles;
  const targetMax = band.maxVehicles;

  // Place 1-3 fresh extra vehicles in newly opened pockets (avoiding hero lane parallel)
  let addTries = 0;
  while (vs.length < targetMax && addTries < 65) {
    addTries++;
    const wantAdd = vs.length < targetMin || (template.id > 45 && rand() < 0.6);
    if (!wantAdd) break;
    const orient: 'h' | 'v' = rand() < 0.5 ? 'h' : 'v';
    const curLong = vs.filter((x) => x.length >= 3).length;
    const len: 2 | 3 | 4 = curLong < band.minLong ? (rand() < 0.3 && Math.max(cols, rows) >= 8 ? 4 : 3) : rand() < 0.35 && curLong < band.maxLong ? 3 : 2;
    const maxX = cols - (orient === 'h' ? len : 1);
    const maxY = rows - (orient === 'v' ? len : 1);
    if (maxX < 0 || maxY < 0) continue;
    const vx = randInt(0, maxX);
    const vy = randInt(0, maxY);
    if (orient === hero.orientation && (isHeroH ? vy === heroLane : vx === heroLane)) continue;
    if (!canPlaceRect(vs, undefined, cols, rows, vx, vy, len, orient)) continue;
    vs.push({
      id: `vx_${vs.length}`,
      x: vx,
      y: vy,
      length: len,
      orientation: orient,
      dir: orient === 'h' ? (rand() < 0.5 ? 'right' : 'left') : rand() < 0.5 ? 'down' : 'up',
      color: pick(COLORS),
      style: len >= 3 ? 'bus' : pick(CAR_STYLES),
    });
  }

  // Randomly replace up to 2 short cars with a new placement or split/extend to break template similarity!
  const nonHero = vs.filter((v) => !v.isTarget);
  if (nonHero.length >= 6 && rand() < 0.7) {
    const swaps = randInt(1, 2);
    for (let s = 0; s < swaps; s++) {
      const idx = randInt(0, vs.length - 1);
      if (vs[idx].isTarget) continue;
      const removed = vs[idx];
      const others = vs.filter((_, i) => i !== idx);
      const orient: 'h' | 'v' = rand() < 0.5 ? 'h' : 'v';
      const len: 2 | 3 = rand() < 0.35 ? 3 : 2;
      for (let t = 0; t < 20; t++) {
        const vx = randInt(0, cols - (orient === 'h' ? len : 1));
        const vy = randInt(0, rows - (orient === 'v' ? len : 1));
        if (vx === removed.x && vy === removed.y) continue;
        if (orient === hero.orientation && (isHeroH ? vy === heroLane : vx === heroLane)) continue;
        if (!canPlaceRect(others, undefined, cols, rows, vx, vy, len, orient)) continue;
        vs[idx] = {
          ...removed,
          x: vx,
          y: vy,
          length: len,
          orientation: orient,
          dir: orient === 'h' ? (rand() < 0.5 ? 'right' : 'left') : rand() < 0.5 ? 'down' : 'up',
          style: len === 3 ? 'bus' : pick(CAR_STYLES),
        };
        break;
      }
    }
  }

  // Preserve obstacles/zones gently off hero exit lane
  const obstacles: FixedObstacle[] = [];
  const restrictedZones: RestrictedZone[] = [];
  if ((template.obstacles?.length ?? 0) > 0 || template.id === 41) {
    for (let t = 0; t < 20 && obstacles.length < 1; t++) {
      const ox = randInt(0, cols - 1);
      const oy = randInt(0, rows - 1);
      if (isHeroH ? oy === heroLane : ox === heroLane) continue;
      if (!canPlaceRect(vs, undefined, cols, rows, ox, oy, 1, 'h')) continue;
      obstacles.push({ x: ox, y: oy, kind: rand() < 0.5 ? 'pillar' : 'barrier' });
    }
  }
  if ((template.restrictedZones?.length ?? 0) > 0) {
    for (let t = 0; t < 20 && restrictedZones.length < 1; t++) {
      const zx = randInt(0, cols - 1);
      const zy = randInt(0, rows - 1);
      if (isHeroH ? zy === heroLane : zx === heroLane) continue;
      if (!canPlaceRect(vs, obstacles, cols, rows, zx, zy, 1, 'h')) continue;
      restrictedZones.push({ x: zx, y: zy, allow: 'non-bus' });
    }
  }

  // Legal random scramble (28–55 moves) so cars sit in a completely fresh configuration!
  const ctx = { obstacles, restrictedZones };
  let lastId = '';
  const scrambleSteps = randInt(28, 55);
  for (let step = 0; step < scrambleSteps; step++) {
    const moves: { id: string; x: number; y: number }[] = [];
    for (const v of vs) {
      if (v.id === lastId) continue;
      if (v.isTarget && step < scrambleSteps - 8) continue;
      const b = getMoveBounds(vs, v.id, cols, rows, [], ctx);
      if (b.maxSteps > 0) {
        const dx = v.dir === 'right' ? 1 : v.dir === 'left' ? -1 : 0;
        const dy = v.dir === 'down' ? 1 : v.dir === 'up' ? -1 : 0;
        const k = randInt(1, b.maxSteps);
        moves.push({ id: v.id, x: v.x + dx * k, y: v.y + dy * k });
      }
      if (b.maxBackSteps > 0) {
        const dx = v.dir === 'right' ? -1 : v.dir === 'left' ? 1 : 0;
        const dy = v.dir === 'down' ? -1 : v.dir === 'up' ? 1 : 0;
        const k = randInt(1, b.maxBackSteps);
        moves.push({ id: v.id, x: v.x + dx * k, y: v.y + dy * k });
      }
    }
    if (moves.length === 0) break;
    const m = pick(moves);
    const res = applyMove(vs, m.id, m.x, m.y, cols, rows, [], { ctx });
    if (res.record) {
      vs = res.vehicles;
      lastId = m.id;
    }
  }

  const finalHero = vs.find((v) => v.isTarget)!;
  const exitDef: BoundaryExit = {
    dir: finalHero.dir,
    index: getVehicleLaneIndex(finalHero),
  };
  if (template.exits[0]?.signal) {
    exitDef.signal = {
      period: template.exits[0].signal.period,
      openSteps: template.exits[0].signal.openSteps,
      offset: randInt(0, template.exits[0].signal.period - 1),
    };
  }

  // Keep parking entrances (and multi-car FIFO queue counts) on valid off-hero edges
  const entrances: ParkingEntrance[] = [];
  const wantedEntrances = Math.min(template.entrances?.length ?? 0, 2);
  if (wantedEntrances > 0) {
    const edges: CardinalDir[] = ['left', 'right', 'up', 'down'].filter(
      (e) => e !== finalHero.dir
    ) as CardinalDir[];
    for (let k = 0; k < wantedEntrances && edges.length > 0; k++) {
      const edge = edges.splice(randInt(0, edges.length - 1), 1)[0];
      const isEdgeH = edge === 'left' || edge === 'right';
      const maxIdx = (isEdgeH ? rows : cols) - 1;
      let idx = randInt(0, maxIdx);
      if (isEdgeH === (finalHero.orientation === 'h') && idx === getVehicleLaneIndex(finalHero)) {
        idx = (idx + 1) % (maxIdx + 1);
      }
      const origQueue = template.entrances?.[k]?.queue ?? [];
      const queueLen = Math.max(1, Math.min(origQueue.length || 1, 2));
      entrances.push({
        id: `ent_${k + 1}`,
        dir: edge,
        index: idx,
        queue: Array.from({ length: queueLen }, (_, qi) => ({
          id: `q_${template.id}_${k + 1}_${qi + 1}`,
          length: 2 as const,
          color: pick(COLORS),
          style: pick(CAR_STYLES),
          spawnAfterMove: origQueue[qi]?.spawnAfterMove ?? (3 + k + qi * 2),
        })),
      });
    }
    if (entrances.length < wantedEntrances) return null;
  }

  const cleanedVehicles = recolorVehicles(vs, template.id + attempt).map((v, idx) => ({
    ...v,
    id: v.isTarget ? 'hero' : `v${idx}`,
  }));

  if (cleanedVehicles.length < band.minVehicles || cleanedVehicles.length > band.maxVehicles) {
    return null;
  }
  const longCount = cleanedVehicles.filter((v) => v.length >= 3).length;
  if (longCount < band.minLong) return null;

  const mechanics = [...(template.mechanics ?? [])].filter((m) => m !== 'special_vehicles');
  const candidate: LevelDefinition = {
    id: template.id,
    name: template.name,
    difficulty: getDifficultyForLevelId(template.id),
    cols,
    rows,
    exits: [exitDef],
    par: 0,
    vehicles: cleanedVehicles,
    mechanics: mechanics.length > 0 ? mechanics : undefined,
    obstacles: obstacles.length > 0 ? obstacles : undefined,
    restrictedZones: restrictedZones.length > 0 ? restrictedZones : undefined,
    entrances: entrances.length > 0 ? entrances : undefined,
    teaching: template.teaching,
  };

  if (!validateLevel(candidate).valid) return null;
  return candidate;
}

const accepted: LevelDefinition[] = [];
const exactSigs = new Set<string>();
const layoutSigs = new Set<string>();
const endingKeys = new Set<string>();
const OVERLAP_LIMIT = 0.55;
const DIRS: CardinalDir[] = ['right', 'down', 'left', 'up'];

// 1. Preserve Lots 1-10 untouched
for (let i = 0; i < 10; i++) {
  const lvl = rawLevels[i];
  accepted.push(lvl);
  exactSigs.add(getCanonicalPatternSignature(lvl));
  layoutSigs.add(getCanonicalLayoutOnlySignature(lvl.vehicles, lvl.cols, lvl.rows));
  endingKeys.add(getHeroEndingKey(lvl));
}

// Track seed pool of unique base puzzles from original levels
const seedPool: LevelDefinition[] = rawLevels.slice(10).filter((l) => l.par >= 15);
let kept = 10;
let regenerated = 0;
const t0 = Date.now();

for (let i = 10; i < rawLevels.length; i++) {
  const orig = rawLevels[i];
  const exactSig = getCanonicalPatternSignature(orig);
  const layoutSig = getCanonicalLayoutOnlySignature(orig.vehicles, orig.cols, orig.rows);
  const tooClose = accepted.some((prev) => getMaxShapeOverlap(prev, orig) >= OVERLAP_LIMIT);

  if (!exactSigs.has(exactSig) && !layoutSigs.has(layoutSig) && !tooClose) {
    accepted.push(orig);
    exactSigs.add(exactSig);
    layoutSigs.add(layoutSig);
    endingKeys.add(getHeroEndingKey(orig));
    kept++;
    continue;
  }

  const band = bandForId(orig.id);
  const prevDir = accepted[accepted.length - 1].vehicles.find((v) => v.isTarget)!.dir;
  const localSeeds = seedPool.filter((s) =>
    orig.id <= 25 ? s.id <= 35 : orig.id <= 45 ? s.id >= 20 && s.id <= 60 : s.id >= 31
  );
  const activeSeeds = localSeeds.length > 0 ? localSeeds : seedPool;

  let chosen: LevelDefinition | null = null;
  let fallback: LevelDefinition | null = null;
  let fallbackPar = 0;

  for (let attempt = 0; attempt < 900; attempt++) {
    const dirChoices = DIRS.filter((d) => d !== prevDir);
    const preferredDir = attempt % 5 === 0 ? pick(DIRS) : pick(dirChoices);
    const seedLvl = pick(activeSeeds);
    const cand = buildDistinctVariant(orig, seedLvl, attempt, preferredDir);
    if (!cand) continue;

    // Cheap uniqueness checks FIRST (microseconds) before running BFS solver
    const cEnd = getHeroEndingKey(cand);
    if (attempt < 15 && endingKeys.has(cEnd)) continue;
    const cExact = getCanonicalPatternSignature(cand);
    const cLayout = getCanonicalLayoutOnlySignature(cand.vehicles, cand.cols, cand.rows);
    if (exactSigs.has(cExact) || layoutSigs.has(cLayout)) continue;
    if (accepted.some((prev) => getMaxShapeOverlap(prev, cand) >= OVERLAP_LIMIT)) continue;

    const solved = solveLevelMinMoves(cand, 12000);
    if (!solved.solvable || solved.exitedOtherIds.length > 0 || solved.distinctVehiclesMoved < 4) {
      continue;
    }
    cand.par = solved.minMoves;

    if (solved.minMoves >= band.minPar && solved.minMoves <= band.maxPar) {
      const verify = solveLevelMinMoves(cand, 120000);
      if (!verify.solvable || verify.exitedOtherIds.length > 0) continue;
      if (verify.minMoves < (orig.id <= 30 ? band.minPar : 15) || verify.minMoves > band.maxPar) continue;
      cand.par = verify.minMoves;
      chosen = cand;
      break;
    } else if (solved.minMoves > fallbackPar && solved.minMoves <= band.maxPar && solved.minMoves >= (orig.id <= 30 ? band.minPar : 17)) {
      fallback = cand;
      fallbackPar = solved.minMoves;
    }
  }

  if (!chosen && fallback && orig.id > 30) {
    const verify = solveLevelMinMoves(fallback, 120000);
    if (verify.solvable && verify.exitedOtherIds.length === 0) {
      fallback.par = verify.minMoves;
      chosen = fallback;
    }
  }
  if (!chosen) {
    throw new Error(`Could not diversify Lot ${orig.id} (${orig.name})`);
  }

  accepted.push(chosen);
  exactSigs.add(getCanonicalPatternSignature(chosen));
  layoutSigs.add(getCanonicalLayoutOnlySignature(chosen.vehicles, chosen.cols, chosen.rows));
  endingKeys.add(getHeroEndingKey(chosen));
  regenerated++;
  // Save after every regenerated level so zero work is lost
  const merged = [...accepted, ...rawLevels.slice(accepted.length)];
  fs.writeFileSync(LEVELS_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  console.log(
    `Lot ${chosen.id}: ${chosen.cols}x${chosen.rows} ${chosen.exits[0].dir}:${chosen.exits[0].index} cars=${chosen.vehicles.length} long=${chosen.vehicles.filter((v) => v.length >= 3).length} par=${chosen.par} (${((Date.now() - t0) / 1000).toFixed(1)}s)`
  );
}

fs.writeFileSync(LEVELS_PATH, JSON.stringify(accepted, null, 2) + '\n', 'utf8');
console.log('DONE:', { kept, regenerated, total: accepted.length, elapsedSec: ((Date.now() - t0) / 1000).toFixed(1) });
console.log('Tier summaries:', getTierProgressionSummaries(accepted));
console.log(
  'Avg score check:',
  accepted.slice(0, 10).reduce((s, l) => s + computeLevelComplexity(l).score, 0) / 10,
  accepted.slice(70).reduce((s, l) => s + computeLevelComplexity(l).score, 0) / 30
);

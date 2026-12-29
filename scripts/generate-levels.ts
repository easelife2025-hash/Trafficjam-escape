import fs from 'node:fs';
import path from 'node:path';
import {
  dirToOrientation,
  dirVector,
  getVehicleLaneIndex,
  hasBoundaryExit,
  solveLevelMinMoves,
  validateLevel,
} from '../src/game/logic/board';
import { PALETTE } from '../src/game/data/levels';
import { BoundaryExit, CardinalDir, LevelDefinition, VehicleState, VehicleStyle } from '../src/game/types';

// Deterministic PRNG (Mulberry32)
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VEHICLE_COLORS = [
  PALETTE.slateBlue,
  PALETTE.sageTeal,
  PALETTE.warmOchre,
  PALETTE.steelPlum,
  PALETTE.stoneCream,
  PALETTE.softCharcoal,
  PALETTE.oliveGrey,
  PALETTE.taxiGold,
  PALETTE.mutedCoral,
  PALETTE.denim,
];

const LOT_NAMES_POOL = [
  // Easy 1-10 (1 & 2 preserved)
  'Morning Rush',
  'North Gate',
  'Pocket Alley',
  'South Drop',
  'Corner Meter',
  'Westbound Lane',
  'Curbside Queue',
  'Crosswalk Stop',
  'Side Street',
  'Commuter Bay',
  // Medium 11-25
  'Midtown Deck',
  'Eastbound Turn',
  'Station Approach',
  'Clocktower Lot',
  'Plaza Annex',
  'Market Apron',
  'Harbor Gate',
  'Civic Garage',
  'Parkway Exit',
  'Elm Street Bay',
  'Arcade Ramp',
  'Ferry Terminal',
  'Oakwood Court',
  'Foundry Lane',
  'Overpass Jam',
  // Hard 26-45
  'Tunnel Portal',
  'Viaduct Merge',
  'Exchange Hub',
  'Central Apron',
  'Freight Pocket',
  'Railhead Yard',
  'Concourse West',
  'Broadwalk Grid',
  'Union Depot',
  'Canal Crossing',
  'Timberline Deck',
  'Metro Annex',
  'South Pier Lot',
  'Granite Square',
  'Signal Box',
  'Bridgehead Bay',
  'Quarry Loop',
  'Turnpike Rest',
  'Clockwork Deck',
  'Crosswind Lot',
  // Very Hard 46-70
  'Ironworks Grid',
  'Bellweather Hub',
  'Gridlock Row',
  'Switchback Deck',
  'Bottleneck Bay',
  'Grand Concourse',
  'Northbound Lock',
  'Warehouse Row',
  'Charter Plaza',
  'Cargo Transfer',
  'Pinnacle Deck',
  'Terminal Nine',
  'Freight Lock',
  'Stonebridge Bay',
  'Crossroads Vault',
  'Redline Pocket',
  'Dockyard Maze',
  'Signal Tower',
  'Harbor Bottleneck',
  'Skyway Ramp',
  'Junction Alpha',
  'Crescent Grid',
  'Monolith Deck',
  'Transit Core',
  'Vanguard Yard',
  // Extreme 71-100
  'Apex Gridlock',
  'Cascade Terminal',
  'Labyrinth Deck',
  'Ironclad Merge',
  'Keystone Lock',
  'Gordian Lot',
  'Vortex Plaza',
  'Deadlock Bypass',
  'Sovereign Deck',
  'Zenith Yard',
  'Maelstrom Bay',
  'Obsidian Grid',
  'Chronos Ramp',
  'Catalyst Core',
  'Paradox Plaza',
  'Crucible Deck',
  'Titan Interchange',
  'Sentinel Gate',
  'Vertex Terminal',
  'Riptide Lane',
  'Aegis Garage',
  'Phantom Pocket',
  'Tempest Yard',
  'Citadel Merge',
  'Colossus Grid',
  'Overdrive Deck',
  'Nexus Crossing',
  'Equinox Lot',
  'Omega Terminal',
  'Final Escape',
];

// Preserved handcrafted Levels 1 & 2 (Level 1 matches interactive tutorial!)
const HANDCRAFTED_L1_L2: LevelDefinition[] = [
  {
    id: 1,
    name: 'Morning Rush',
    difficulty: 'Easy',
    cols: 6,
    rows: 6,
    exits: [
      { dir: 'right', index: 2 },
      { dir: 'right', index: 4 },
      { dir: 'down', index: 2 },
    ],
    par: 5,
    vehicles: [
      { id: 'hero', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: PALETTE.heroRed, accentColor: PALETTE.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 2, y: 1, length: 2, orientation: 'v', dir: 'down', color: PALETTE.slateBlue, style: 'sedan' },
      { id: 'v2', x: 1, y: 3, length: 3, orientation: 'h', dir: 'right', color: PALETTE.warmOchre, style: 'bus' },
      { id: 'v3', x: 4, y: 2, length: 2, orientation: 'v', dir: 'down', color: PALETTE.sageTeal, style: 'suv' },
      { id: 'v4', x: 3, y: 4, length: 3, orientation: 'h', dir: 'right', color: PALETTE.taxiGold, style: 'bus' },
      { id: 'v5', x: 0, y: 0, length: 2, orientation: 'v', dir: 'down', color: PALETTE.oliveGrey, style: 'van' },
      { id: 'v6', x: 1, y: 0, length: 3, orientation: 'h', dir: 'left', color: PALETTE.stoneCream, style: 'bus' },
      { id: 'v7', x: 5, y: 0, length: 2, orientation: 'v', dir: 'down', color: PALETTE.softCharcoal, style: 'coupe' },
      { id: 'v8', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PALETTE.mutedCoral, style: 'sedan' },
      { id: 'v9', x: 1, y: 5, length: 2, orientation: 'h', dir: 'left', color: PALETTE.steelPlum, style: 'coupe' },
    ],
  },
  {
    id: 2,
    name: 'North Gate',
    difficulty: 'Easy',
    cols: 6,
    rows: 6,
    exits: [
      { dir: 'up', index: 2 },
      { dir: 'left', index: 1 },
      { dir: 'right', index: 3 },
      { dir: 'down', index: 4 },
    ],
    par: 6,
    vehicles: [
      { id: 'hero', x: 2, y: 4, length: 2, orientation: 'v', dir: 'up', color: PALETTE.heroRed, accentColor: PALETTE.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 1, y: 3, length: 3, orientation: 'h', dir: 'right', color: PALETTE.denim, style: 'bus' },
      { id: 'v2', x: 4, y: 2, length: 2, orientation: 'v', dir: 'down', color: PALETTE.taxiGold, style: 'taxi' },
      { id: 'v3', x: 1, y: 1, length: 2, orientation: 'h', dir: 'left', color: PALETTE.sageTeal, style: 'sedan' },
      { id: 'v4', x: 0, y: 0, length: 2, orientation: 'v', dir: 'down', color: PALETTE.stoneCream, style: 'van' },
      { id: 'v5', x: 3, y: 0, length: 2, orientation: 'v', dir: 'down', color: PALETTE.mutedCoral, style: 'suv' },
      { id: 'v6', x: 0, y: 4, length: 2, orientation: 'v', dir: 'up', color: PALETTE.softCharcoal, style: 'coupe' },
      { id: 'v7', x: 3, y: 4, length: 2, orientation: 'v', dir: 'down', color: PALETTE.oliveGrey, style: 'sedan' },
      { id: 'v8', x: 4, y: 4, length: 2, orientation: 'v', dir: 'down', color: PALETTE.warmOchre, style: 'van' },
      { id: 'v9', x: 5, y: 0, length: 3, orientation: 'v', dir: 'down', color: PALETTE.steelPlum, style: 'bus' },
    ],
  },
];

interface TierSpec {
  difficulty: LevelDefinition['difficulty'];
  grids: [number, number][];
  minVehicles: number;
  maxVehicles: number;
  minMoves: number;
  maxMoves: number;
  minDistinct: number;
  minOtherExits: number;
  maxExits: number;
  busRatio: number;
}

function getTierSpec(levelId: number): TierSpec {
  if (levelId <= 10) {
    // Easy: 5-10 vehicles
    const progress = (levelId - 3) / 7;
    return {
      difficulty: 'Easy',
      grids:
        levelId <= 5
          ? [
              [5, 5],
              [6, 5],
              [5, 6],
            ]
          : [
              [6, 6],
              [6, 5],
              [5, 6],
            ],
      minVehicles: Math.round(5 + progress * 3), // 5..8
      maxVehicles: Math.round(7 + progress * 3), // 7..10
      minMoves: levelId <= 5 ? 4 : 6,
      maxMoves: levelId <= 5 ? 8 : 11,
      minDistinct: levelId <= 5 ? 3 : 4,
      minOtherExits: 1,
      maxExits: 4,
      busRatio: 0.25,
    };
  }
  if (levelId <= 25) {
    // Medium: 10-15 vehicles
    const progress = (levelId - 11) / 14;
    return {
      difficulty: 'Medium',
      grids: [
        [6, 6],
        [7, 6],
        [6, 7],
      ],
      minVehicles: Math.round(10 + progress * 2), // 10..12
      maxVehicles: Math.round(13 + progress * 2), // 13..15
      minMoves: Math.round(8 + progress * 3), // 8..11
      maxMoves: 16,
      minDistinct: Math.round(5 + progress * 1.5), // 5..7
      minOtherExits: 1,
      maxExits: 5,
      busRatio: 0.35,
    };
  }
  if (levelId <= 45) {
    // Hard: 15-20 vehicles (tight 7x7 / 7x8 / 8x7 layouts)
    const progress = (levelId - 26) / 19;
    return {
      difficulty: 'Hard',
      grids: [
        [7, 7],
        [8, 7],
        [7, 8],
        [8, 8],
      ],
      minVehicles: Math.round(15 + progress * 2), // 15..17
      maxVehicles: Math.round(18 + progress * 2), // 18..20
      minMoves: Math.round(11 + progress * 3), // 11..14
      maxMoves: 20,
      minDistinct: Math.round(6 + progress * 2), // 6..8
      minOtherExits: 2,
      maxExits: 6,
      busRatio: 0.38,
    };
  }
  if (levelId <= 70) {
    // Very Hard: dense 7x8 / 8x7 / 8x8 layouts with multiple dependencies
    const progress = (levelId - 46) / 24;
    return {
      difficulty: 'Very Hard',
      grids: [
        [7, 8],
        [8, 7],
        [8, 8],
      ],
      minVehicles: Math.round(18 + progress * 2), // 18..20
      maxVehicles: Math.round(21 + progress * 2), // 21..23
      minMoves: Math.round(12 + progress * 3), // 12..15
      maxMoves: 24,
      minDistinct: Math.round(7 + progress * 2), // 7..9
      minOtherExits: 2,
      maxExits: 7,
      busRatio: 0.42,
    };
  }
  // Extreme (71-100): high-density 8x8 / 9x8 / 8x9 multi-chain puzzles (plus 9x9 finale)
  const progress = (levelId - 71) / 29;
  return {
    difficulty: 'Extreme',
    grids:
      levelId === 100
        ? [[9, 9]]
        : [
            [8, 8],
            [9, 8],
            [8, 9],
          ],
    minVehicles: Math.round(19 + progress * 3), // 19..22
    maxVehicles: Math.round(22 + progress * 3), // 22..25
    minMoves: Math.round(13 + progress * 3), // 13..16
    maxMoves: 28,
    minDistinct: Math.round(7 + progress * 3), // 7..10
    minOtherExits: 2,
    maxExits: 8,
    busRatio: 0.45,
  };
}

function pickStyle(len: 2 | 3, rng: () => number): VehicleStyle {
  if (len === 3) return 'bus';
  const styles: VehicleStyle[] = ['sedan', 'coupe', 'van', 'suv', 'taxi'];
  return styles[Math.floor(rng() * styles.length)];
}

function pickSmartDir(
  x: number,
  y: number,
  len: 2 | 3,
  orient: 'h' | 'v',
  cols: number,
  rows: number,
  rng: () => number
): CardinalDir {
  if (orient === 'h') {
    if (x === 0) return rng() < 0.8 ? 'right' : 'left';
    if (x + len === cols) return rng() < 0.8 ? 'left' : 'right';
    return rng() < 0.5 ? 'left' : 'right';
  }
  if (y === 0) return rng() < 0.8 ? 'down' : 'up';
  if (y + len === rows) return rng() < 0.8 ? 'up' : 'down';
  return rng() < 0.5 ? 'up' : 'down';
}

function layoutSignature(level: LevelDefinition): string {
  const vs = level.vehicles
    .map((v) => `${v.isTarget ? 'H' : 'V'}:${v.x},${v.y},${v.length},${v.dir}`)
    .sort()
    .join(';');
  return `${level.cols}x${level.rows}|${vs}`;
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function buildCandidateBoard(
  levelId: number,
  spec: TierSpec,
  forcedHeroDir: CardinalDir | null,
  rng: () => number
): LevelDefinition | null {
  const [cols, rows] = spec.grids[Math.floor(rng() * spec.grids.length)];
  const dirs: CardinalDir[] = ['right', 'left', 'up', 'down'];
  const heroDir = forcedHeroDir ?? dirs[Math.floor(rng() * dirs.length)];

  const grid = Array.from({ length: rows }, () => Array<string | null>(cols).fill(null));
  const vehicles: VehicleState[] = [];

  const canPlace = (x: number, y: number, len: 2 | 3, orient: 'h' | 'v'): boolean => {
    for (let i = 0; i < len; i++) {
      const cx = orient === 'h' ? x + i : x;
      const cy = orient === 'v' ? y + i : y;
      if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) return false;
      if (grid[cy][cx] !== null) return false;
    }
    return true;
  };

  // Forbid same-lane head-on pairs (-> <-) which create permanent non-reversing deadlocks
  const isHeadOnDeadlock = (
    x: number,
    y: number,
    orient: 'h' | 'v',
    dir: CardinalDir
  ): boolean => {
    for (const v of vehicles) {
      if (v.orientation !== orient) continue;
      if (orient === 'h' && v.y === y) {
        if (dir === 'right' && v.dir === 'left' && x < v.x) return true;
        if (dir === 'left' && v.dir === 'right' && x > v.x) return true;
      }
      if (orient === 'v' && v.x === x) {
        if (dir === 'down' && v.dir === 'up' && y < v.y) return true;
        if (dir === 'up' && v.dir === 'down' && y > v.y) return true;
      }
    }
    return false;
  };

  const pickNonHeadOnDir = (
    x: number,
    y: number,
    len: 2 | 3,
    orient: 'h' | 'v'
  ): CardinalDir | null => {
    const preferred = pickSmartDir(x, y, len, orient, cols, rows, rng);
    if (!isHeadOnDeadlock(x, y, orient, preferred)) return preferred;
    const alt: CardinalDir =
      preferred === 'right'
        ? 'left'
        : preferred === 'left'
        ? 'right'
        : preferred === 'up'
        ? 'down'
        : 'up';
    if (!isHeadOnDeadlock(x, y, orient, alt)) return alt;
    return null;
  };

  const stamp = (v: VehicleState) => {
    for (let i = 0; i < v.length; i++) {
      const cx = v.orientation === 'h' ? v.x + i : v.x;
      const cy = v.orientation === 'v' ? v.y + i : v.y;
      grid[cy][cx] = v.id;
    }
    vehicles.push(v);
  };

  // Place Hero far from its exit so multiple blockers can intersect its lane
  const heroOrient = dirToOrientation(heroDir);
  let heroX = 0;
  let heroY = 0;
  if (heroDir === 'right') {
    heroX = Math.floor(rng() * Math.min(2, cols - 4));
    heroY = 1 + Math.floor(rng() * (rows - 2));
  } else if (heroDir === 'left') {
    heroX = cols - 2 - Math.floor(rng() * Math.min(2, cols - 4));
    heroY = 1 + Math.floor(rng() * (rows - 2));
  } else if (heroDir === 'down') {
    heroX = 1 + Math.floor(rng() * (cols - 2));
    heroY = Math.floor(rng() * Math.min(2, rows - 4));
  } else {
    heroX = 1 + Math.floor(rng() * (cols - 2));
    heroY = rows - 2 - Math.floor(rng() * Math.min(2, rows - 4));
  }

  stamp({
    id: 'hero',
    x: heroX,
    y: heroY,
    length: 2,
    orientation: heroOrient,
    dir: heroDir,
    color: PALETTE.heroRed,
    accentColor: PALETTE.heroStripe,
    style: 'hero',
    isTarget: true,
  });

  // 1. Place 1-2 perpendicular blockers across Hero's exit ray
  const heroRayCells: { x: number; y: number }[] = [];
  if (heroDir === 'right') {
    for (let x = heroX + 2; x < cols; x++) heroRayCells.push({ x, y: heroY });
  } else if (heroDir === 'left') {
    for (let x = heroX - 1; x >= 0; x--) heroRayCells.push({ x, y: heroY });
  } else if (heroDir === 'down') {
    for (let y = heroY + 2; y < rows; y++) heroRayCells.push({ x: heroX, y });
  } else {
    for (let y = heroY - 1; y >= 0; y--) heroRayCells.push({ x: heroX, y });
  }

  const targetCount =
    spec.minVehicles + Math.floor(rng() * (spec.maxVehicles - spec.minVehicles + 1));

  let vid = 1;
  const keyChainIds = new Set<string>();
  const chainFrontier: VehicleState[] = [];
  const numRayBlockers = heroRayCells.length >= 4 ? (rng() < 0.72 ? 2 : 1) : 1;
  const chosenRay = shuffleInPlace([...heroRayCells], rng).slice(0, numRayBlockers);
  const perpOrient: 'h' | 'v' = heroOrient === 'h' ? 'v' : 'h';

  for (const cell of chosenRay) {
    const len: 2 | 3 = rng() < spec.busRatio ? 3 : 2;
    const offsets = shuffleInPlace(len === 3 ? [-2, -1, 0] : [-1, 0], rng);
    for (const off of offsets) {
      const bx = perpOrient === 'h' ? cell.x + off : cell.x;
      const by = perpOrient === 'v' ? cell.y + off : cell.y;
      if (canPlace(bx, by, len, perpOrient)) {
        const bDir = pickNonHeadOnDir(bx, by, len, perpOrient);
        if (!bDir) continue;
        const blocker: VehicleState = {
          id: `v${vid++}`,
          x: bx,
          y: by,
          length: len,
          orientation: perpOrient,
          dir: bDir,
          color: VEHICLE_COLORS[(vid + levelId) % VEHICLE_COLORS.length],
          style: pickStyle(len, rng),
        };
        stamp(blocker);
        keyChainIds.add(blocker.id);
        chainFrontier.push(blocker);
        break;
      }
    }
  }

  // Chain secondary & tertiary blockers across forward cells
  const chainDepth = levelId >= 46 ? 3 : levelId >= 11 ? 2 : 1;
  for (let depth = 0; depth < chainDepth && vehicles.length < targetCount - 2; depth++) {
    const nextFrontier: VehicleState[] = [];
    for (const pb of chainFrontier.slice(0, 2)) {
      const secOrient: 'h' | 'v' = pb.orientation === 'h' ? 'v' : 'h';
      const leadX = pb.dir === 'right' ? pb.x + pb.length : pb.dir === 'left' ? pb.x - 1 : pb.x;
      const leadY = pb.dir === 'down' ? pb.y + pb.length : pb.dir === 'up' ? pb.y - 1 : pb.y;
      if (leadX >= 0 && leadX < cols && leadY >= 0 && leadY < rows && grid[leadY][leadX] === null) {
        const sLen: 2 | 3 = rng() < spec.busRatio ? 3 : 2;
        const sOffsets = shuffleInPlace(sLen === 3 ? [-2, -1, 0] : [-1, 0], rng);
        for (const off of sOffsets) {
          const sx = secOrient === 'h' ? leadX + off : leadX;
          const sy = secOrient === 'v' ? leadY + off : leadY;
          if (canPlace(sx, sy, sLen, secOrient)) {
            const sDir = pickNonHeadOnDir(sx, sy, sLen, secOrient);
            if (!sDir) continue;
            const vNext: VehicleState = {
              id: `v${vid++}`,
              x: sx,
              y: sy,
              length: sLen,
              orientation: secOrient,
              dir: sDir,
              color: VEHICLE_COLORS[(vid + levelId * 2) % VEHICLE_COLORS.length],
              style: pickStyle(sLen, rng),
            };
            stamp(vNext);
            keyChainIds.add(vNext.id);
            nextFrontier.push(vNext);
            break;
          }
        }
      }
    }
    chainFrontier.splice(0, chainFrontier.length, ...nextFrontier);
  }

  // 2. Pack remaining vehicles cleanly using shuffled slot scan
  const candidateSlots: { x: number; y: number; orient: 'h' | 'v' }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      candidateSlots.push({ x, y, orient: 'h' });
      candidateSlots.push({ x, y, orient: 'v' });
    }
  }
  shuffleInPlace(candidateSlots, rng);

  for (const slot of candidateSlots) {
    if (vehicles.length >= targetCount) break;
    const prefLen: 2 | 3 = rng() < spec.busRatio ? 3 : 2;
    const tryLens: (2 | 3)[] = prefLen === 3 ? [3, 2] : [2, 3];
    for (const len of tryLens) {
      if (canPlace(slot.x, slot.y, len, slot.orient)) {
        const dir = pickNonHeadOnDir(slot.x, slot.y, len, slot.orient);
        if (!dir) break;
        stamp({
          id: `v${vid++}`,
          x: slot.x,
          y: slot.y,
          length: len,
          orientation: slot.orient,
          dir,
          color: VEHICLE_COLORS[(vid + levelId * 3) % VEHICLE_COLORS.length],
          style: pickStyle(len, rng),
        });
        break;
      }
    }
  }

  if (vehicles.length < spec.minVehicles || vehicles.length > spec.maxVehicles) return null;

  const heroExit: BoundaryExit = {
    dir: heroDir,
    index: getVehicleLaneIndex(vehicles[0]),
  };

  // Prioritize aligned exits for chain blockers first, then remaining vehicles
  const priorityExits: BoundaryExit[] = [];
  const otherExits: BoundaryExit[] = [];
  for (let i = 1; i < vehicles.length; i++) {
    const v = vehicles[i];
    const lane = getVehicleLaneIndex(v);
    if (v.dir === heroExit.dir && lane === heroExit.index) continue;
    const targetList = keyChainIds.has(v.id) ? priorityExits : otherExits;
    if (
      !hasBoundaryExit(priorityExits, v.dir, lane) &&
      !hasBoundaryExit(otherExits, v.dir, lane)
    ) {
      targetList.push({ dir: v.dir, index: lane });
    }
  }
  shuffleInPlace(otherExits, rng);
  const candidateExits = [...priorityExits, ...otherExits];

  const initialPool = Math.min(candidateExits.length, spec.maxExits + 6);
  const exits: BoundaryExit[] = [heroExit, ...candidateExits.slice(0, initialPool)];

  const baseLevel: LevelDefinition = {
    id: levelId,
    name: LOT_NAMES_POOL[levelId - 1] ?? `Sector ${levelId}`,
    difficulty: spec.difficulty,
    cols,
    rows,
    exits,
    par: 0,
    vehicles,
  };

  if (!validateLevel(baseLevel).valid) return null;

  const quickBudget = levelId >= 71 ? 3800 : levelId >= 46 ? 4200 : 4000;
  let solveRes = solveLevelMinMoves(baseLevel, quickBudget);
  if (!solveRes.solvable) return null;

  // Zero-cost prune unused exits first
  const keepUsedExits = (res: ReturnType<typeof solveLevelMinMoves>) => {
    const usedKeys = new Set<string>([`${heroExit.dir}:${heroExit.index}`]);
    for (const exitedId of res.exitedOtherIds) {
      const v = vehicles.find((item) => item.id === exitedId);
      if (v) usedKeys.add(`${v.dir}:${getVehicleLaneIndex(v)}`);
    }
    return baseLevel.exits.filter((ex) => usedKeys.has(`${ex.dir}:${ex.index}`));
  };

  baseLevel.exits = keepUsedExits(solveRes);

  // If valid solvable board is slightly too shallow (1-3 moves below spec.minMoves),
  // try trimming 1 non-hero exit to force multi-step maneuvering instead of discarding!
  if (solveRes.minMoves < spec.minMoves && solveRes.minMoves >= spec.minMoves - 3 && baseLevel.exits.length >= 3) {
    const trimIdx = 1 + Math.floor(rng() * (baseLevel.exits.length - 1));
    baseLevel.exits = baseLevel.exits.filter((_, idx) => idx !== trimIdx);
    const boosted = solveLevelMinMoves(baseLevel, quickBudget);
    if (!boosted.solvable) return null;
    solveRes = boosted;
    baseLevel.exits = keepUsedExits(solveRes);
  }

  if (solveRes.minMoves < spec.minMoves || solveRes.minMoves > spec.maxMoves) return null;
  if (solveRes.distinctVehiclesMoved < spec.minDistinct) return null;
  if (solveRes.exitedOtherIds.length < spec.minOtherExits) return null;
  if (baseLevel.exits.length > spec.maxExits) return null;

  baseLevel.par = solveRes.minMoves;
  if (!validateLevel(baseLevel).valid) return null;

  return baseLevel;
}

function main() {
  const levels: LevelDefinition[] = [...HANDCRAFTED_L1_L2];
  const usedSignatures = new Set<string>(levels.map(layoutSignature));
  const rng = createRng(20261226);

  const startTime = Date.now();

  for (let id = 3; id <= 100; id++) {
    const spec = getTierSpec(id);
    // Guarantee Level 4 introduces South ('down') and Level 6 introduces West ('left')
    const forcedDir: CardinalDir | null = id === 4 ? 'down' : id === 6 ? 'left' : null;

    let built: LevelDefinition | null = null;
    let tries = 0;
    while (!built && tries < 8000) {
      tries++;
      const candidate = buildCandidateBoard(id, spec, forcedDir, rng);
      if (!candidate) continue;
      const sig = layoutSignature(candidate);
      if (usedSignatures.has(sig)) continue;
      usedSignatures.add(sig);
      built = candidate;
    }

    if (!built) {
      throw new Error(`Failed to generate valid unique level ${id} (${spec.difficulty}) after 8000 attempts`);
    }

    levels.push(built);
    if (id % 5 === 0 || id === 100) {
      console.log(
        `Generated up to Level ${id} (${built.difficulty}, ${built.cols}x${built.rows}, ${built.vehicles.length} cars, par=${built.par}, exits=${built.exits.length}, ${tries} tries, elapsed=${Date.now() - startTime}ms)`
      );
    }
  }

  const outPath = path.resolve(process.cwd(), 'src/game/data/levels.json');
  fs.writeFileSync(outPath, JSON.stringify(levels, null, 2) + '\n', 'utf8');
  console.log(`Successfully wrote ${levels.length} verified levels to ${outPath} in ${Date.now() - startTime}ms`);
}

main();

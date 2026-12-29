import fs from 'fs';
import {
  dirToOrientation,
  getVehicleLaneIndex,
  solveLevelMinMoves,
  validateLevel,
} from '../src/game/logic/board';
import {
  BoundaryExit,
  CardinalDir,
  FixedObstacle,
  LevelDefinition,
  MechanicTag,
  MechanicTeaching,
  Orientation,
  ParkingEntrance,
  RestrictedZone,
  VehicleRule,
  VehicleState,
  VehicleStyle,
} from '../src/game/types';

const LEVELS_PATH = 'src/game/data/levels.json';
const existing: LevelDefinition[] = JSON.parse(fs.readFileSync(LEVELS_PATH, 'utf8'));

// Deterministic PRNG
let seed = 20261227;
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

const PAL = {
  heroRed: '#e04632',
  heroStripe: '#f7f5ee',
  colors: [
    '#4f708d', // slate blue
    '#4c8076', // sage teal
    '#d4a043', // warm ochre
    '#6c5f7b', // steel plum
    '#4a5159', // soft charcoal
    '#c96f55', // muted coral
    '#6b7b66', // olive grey
    '#e2ded2', // stone cream
    '#3e5d7a', // denim
    '#e2b53e', // taxi gold
  ],
};

function styleForLength(len: 2 | 3 | 4, idx: number): VehicleStyle {
  if (len >= 3) return 'bus';
  const list: VehicleStyle[] = ['sedan', 'coupe', 'van', 'suv', 'taxi'];
  return list[idx % list.length];
}

function makeVehicle(
  id: string,
  x: number,
  y: number,
  length: 2 | 3 | 4,
  orientation: Orientation,
  dir: CardinalDir,
  colorIdx: number,
  rule?: VehicleRule
): VehicleState {
  const color = PAL.colors[colorIdx % PAL.colors.length];
  const v: VehicleState = {
    id,
    x,
    y,
    length,
    orientation,
    dir,
    color,
    style: styleForLength(length, colorIdx),
  };
  if (rule && rule !== 'normal') v.rule = rule;
  return v;
}

// Handcrafted Level 1: Classic 6x6 Rush Hour, strictly 1 East exit on row 2, exact 5-move tutorial!
// Solution:
//  1. v4 slides LEFT from (3,4) to (2,4)? Let's check:
//     v1 at (2,1..2), v2 at (1..3,3), v3 at (4,2..3), v4 at (3..5,4), v5 at (0,3..4), v6 at (4..5,1), v7 at (1..3,0)
//     Actually to let v1 slide DOWN to (2,3) after v2 slides RIGHT to (3,3):
//     Keep col 2 row 4 clear! Make v4 len 2 at (4,4..5,4) sliding LEFT to (3,4) — wait (4,4) still blocked by v4.
//     Just make v4 slide LEFT to (2,4)? No, put v4 at (3..5,4) len 3? Put v4 at (3..5,4) -> slide LEFT to (0..2,4) blocks col 2.
//     Better: v1 at (2,1..2) slides UP? Wait if v1 starts at (2,1..2), moving UP to (2,0) leaves (2,2) still blocked!
//     So put v1 at (2,2..3) (len 2) -> moving UP to (2,0) clears row 2! Or moving DOWN to (2,3) clears row 2!
//     Let's put:
//       hero: (0,2) len 2 h right (covers 0..1, 2)
//       v1:   (2,1) len 2 v down  (covers 2, 1..2) -> needs to go to (2,3..4) OR... put v1 at (2,1) len 2? No, row 4 must be clear at col 2!
//       v4:   (4,4) len 2 h left  (covers 4..5, 4) -> wait if v4 slides LEFT to (3,4), it blocks col 4; if it slides LEFT to (0,4) no.
//       Instead let v4 be VERTICAL at (5,3..4) blocking v2 from sliding right, OR let v4 start at (3..5,4) and slide LEFT to (0..2,4) after hero passes? No!
//       Simple crisp 5-move layout:
//         hero: (0,2) len 2 h right  [blocks: v1@(2,1..2), v3@(4,2..3)]
//         v1:   (2,1) len 2 v down   [blocks up: v0@(1..3,0); blocks down: v2@(1..3,3)] -> target: (2,3..4)
//         v2:   (1,3) len 3 h right  [blocks left: v5@(0,3..4); blocks right: v3@(4,2..3)] -> target: (3..5,3)
//         v3:   (4,2) len 2 v down   [blocks up: v6@(4..5,1); blocks down: v4@(3..4,4)] -> target: (4,4..5)
//         v4:   (3,4) len 2 h right  -> wait if row 4 cols 0..1 are empty, v4 slides LEFT to (0..1,4) leaving (2..5,4) EMPTY!!
//         Check! v4 at (3,4) len 2 slides LEFT to (0,4) (covers 0..1,4)! Now:
//           1. v4 (3,4) -> (0,4)  (teaches sliding LEFT / backward!)
//           2. v3 (4,2) -> (4,4)  (teaches sliding DOWN!)
//           3. v2 (1,3) -> (3,3)  (teaches sliding RIGHT!)
//           4. v1 (2,1) -> (2,3)  (teaches clearing the hero lane!)
//           5. hero (0,2) -> EXIT! (teaches driving out the single exit!)
//         Let's verify blocking cars:
//           v0: (1,0) len 3 h left (covers 1..3,0) — blocks v1 up!
//           v5: (0,3) len 1? No min length 2. Put v5 at (0,5) len 2 h (covers 0..1,5) — nice bottom anchor!
//           v6: (4,1) len 2 h left (covers 4..5,1) — blocks v3 up!
//           v7: (5,4) len 2 v down (covers 5,4..5) — blocks v4 from sliding right!
//           v8: (0,3) len 2 h? No, v2 starts at (1,3). Put v8 at (3,5) len 2 h? No, v3 needs (4,4..5)!
//           Put v8 at (2,5) len 2 h (covers 2..3,5) — keeps bottom balanced & doesn't block v3!
//         Wait: can v2 slide LEFT to (0,3) instead of right? If v2 is at (1,3) len 3 and slides LEFT to (0,3), it covers (0..2,3), STILL blocking v1! So v2 MUST slide right!
//         Let's test this exact Level 1 right inside the script!
function buildLevel1(): LevelDefinition {
  const lvl: LevelDefinition = {
    id: 1,
    name: 'Morning Rush',
    difficulty: 'Easy',
    cols: 6,
    rows: 6,
    exits: [{ dir: 'right', index: 2 }],
    par: 5,
    mechanics: ['basic'],
    vehicles: [
      {
        id: 'hero',
        x: 0,
        y: 2,
        length: 2,
        orientation: 'h',
        dir: 'right',
        color: PAL.heroRed,
        accentColor: PAL.heroStripe,
        style: 'hero',
        isTarget: true,
      },
      makeVehicle('v1', 2, 1, 2, 'v', 'down', 0), // (2,1..2) blocks hero
      makeVehicle('v2', 1, 3, 3, 'h', 'right', 2), // (1..3,3) blocks v1
      makeVehicle('v3', 4, 2, 2, 'v', 'down', 1), // (4,2..3) blocks hero & v2
      makeVehicle('v4', 3, 4, 2, 'h', 'left', 3), // (3..4,4) blocks v3 — slides LEFT to (0,4)!
      makeVehicle('v5', 4, 1, 2, 'h', 'left', 4), // (4..5,1) blocks v3 up
      makeVehicle('v6', 1, 0, 3, 'h', 'left', 7), // (1..3,0) blocks v1 up
      makeVehicle('v7', 5, 4, 2, 'v', 'down', 5), // (5,4..5) blocks v4 right
      makeVehicle('v8', 2, 5, 2, 'h', 'right', 6), // (2..3,5) visual balance
    ],
  };
  return lvl;
}

// Check if a cell is strictly inside the hero's exit corridor (between hero and board exit edge)
function isHeroExitCell(
  x: number,
  y: number,
  hero: VehicleState,
  cols: number,
  rows: number
): boolean {
  if (hero.dir === 'right') return y === hero.y && x >= hero.x;
  if (hero.dir === 'left') return y === hero.y && x <= hero.x + hero.length - 1;
  if (hero.dir === 'down') return x === hero.x && y >= hero.y;
  return x === hero.x && y <= hero.y + hero.length - 1;
}

function isHeroBackCell(
  x: number,
  y: number,
  hero: VehicleState
): boolean {
  if (hero.dir === 'right') return y === hero.y && x < hero.x;
  if (hero.dir === 'left') return y === hero.y && x > hero.x + hero.length - 1;
  if (hero.dir === 'down') return x === hero.x && y < hero.y;
  return x === hero.x && y > hero.y + hero.length - 1;
}

function targetConfigForLevel(id: number): {
  minVehicles: number;
  maxVehicles: number;
  minPar: number;
  maxPar: number;
  minDistinct: number;
  useLong4: boolean;
  useSignal: boolean;
  signalPeriod: number;
  useQueue: boolean;
  queueCount: number;
  useObstacles: boolean;
  useZones: boolean;
  useHeavy: boolean;
} {
  if (id <= 10) {
    return {
      minVehicles: 6,
      maxVehicles: 9,
      minPar: 4,
      maxPar: 11,
      minDistinct: 3,
      useLong4: false,
      useSignal: false,
      signalPeriod: 2,
      useQueue: false,
      queueCount: 0,
      useObstacles: false,
      useZones: false,
      useHeavy: false,
    };
  }
  if (id <= 20) {
    return {
      minVehicles: 10,
      maxVehicles: 14,
      minPar: id === 11 ? 4 : 6,
      maxPar: id === 11 ? 9 : 14,
      minDistinct: id === 11 ? 3 : 4,
      useLong4: true,
      useSignal: false,
      signalPeriod: 2,
      useQueue: false,
      queueCount: 0,
      useObstacles: false,
      useZones: false,
      useHeavy: false,
    };
  }
  if (id <= 25) {
    return {
      minVehicles: 11,
      maxVehicles: 15,
      minPar: id === 21 ? 5 : 7,
      maxPar: id === 21 ? 10 : 15,
      minDistinct: id === 21 ? 3 : 5,
      useLong4: id % 2 === 0,
      useSignal: true,
      signalPeriod: id === 21 ? 2 : 3,
      useQueue: false,
      queueCount: 0,
      useObstacles: false,
      useZones: false,
      useHeavy: false,
    };
  }
  if (id <= 30) {
    return {
      minVehicles: 15,
      maxVehicles: 18,
      minPar: 8,
      maxPar: 16,
      minDistinct: 5,
      useLong4: id % 2 === 1,
      useSignal: true,
      signalPeriod: 3,
      useQueue: false,
      queueCount: 0,
      useObstacles: false,
      useZones: false,
      useHeavy: false,
    };
  }
  if (id <= 40) {
    return {
      minVehicles: 15,
      maxVehicles: 19,
      minPar: id === 31 ? 5 : 8,
      maxPar: id === 31 ? 11 : 17,
      minDistinct: id === 31 ? 3 : 5,
      useLong4: id >= 35 && id % 2 === 0,
      useSignal: false,
      signalPeriod: 2,
      useQueue: true,
      queueCount: 1,
      useObstacles: false,
      useZones: false,
      useHeavy: false,
    };
  }
  if (id <= 45) {
    return {
      minVehicles: 15,
      maxVehicles: 19,
      minPar: id === 41 ? 5 : 8,
      maxPar: id === 41 ? 11 : 17,
      minDistinct: id === 41 ? 3 : 5,
      useLong4: id % 2 === 0,
      useSignal: false,
      signalPeriod: 2,
      useQueue: false,
      queueCount: 0,
      useObstacles: true,
      useZones: true,
      useHeavy: false,
    };
  }
  if (id <= 50) {
    return {
      minVehicles: 18,
      maxVehicles: 22,
      minPar: 9,
      maxPar: 18,
      minDistinct: 5,
      useLong4: id % 2 === 0,
      useSignal: false,
      signalPeriod: 2,
      useQueue: false,
      queueCount: 0,
      useObstacles: true,
      useZones: true,
      useHeavy: false,
    };
  }
  if (id <= 60) {
    return {
      minVehicles: 18,
      maxVehicles: 22,
      minPar: id === 51 ? 6 : 9,
      maxPar: id === 51 ? 12 : 19,
      minDistinct: id === 51 ? 3 : 5,
      useLong4: id % 3 === 0,
      useSignal: true,
      signalPeriod: id === 51 ? 3 : pick([2, 3]),
      useQueue: false,
      queueCount: 0,
      useObstacles: id % 2 === 0,
      useZones: false,
      useHeavy: false,
    };
  }
  if (id <= 70) {
    return {
      minVehicles: 18,
      maxVehicles: 22,
      minPar: id === 61 ? 5 : 9,
      maxPar: id === 61 ? 12 : 19,
      minDistinct: id === 61 ? 3 : 5,
      useLong4: id % 3 === 1,
      useSignal: id % 3 === 0,
      signalPeriod: 2,
      useQueue: false,
      queueCount: 0,
      useObstacles: id % 2 === 1,
      useZones: false,
      useHeavy: true,
    };
  }
  if (id <= 80) {
    return {
      minVehicles: 19,
      maxVehicles: 24,
      minPar: id === 71 ? 6 : 9,
      maxPar: id === 71 ? 12 : 20,
      minDistinct: id === 71 ? 3 : 5,
      useLong4: id % 2 === 0,
      useSignal: false,
      signalPeriod: 2,
      useQueue: true,
      queueCount: 2,
      useObstacles: id % 3 === 0,
      useZones: false,
      useHeavy: id % 2 === 1,
    };
  }
  if (id <= 90) {
    return {
      minVehicles: 19,
      maxVehicles: 24,
      minPar: id === 81 ? 7 : 10,
      maxPar: id === 81 ? 14 : 22,
      minDistinct: id === 81 ? 4 : 6,
      useLong4: true,
      useSignal: true,
      signalPeriod: 3,
      useQueue: id % 2 === 1,
      queueCount: id % 3 === 0 ? 2 : 1,
      useObstacles: true,
      useZones: id % 2 === 0,
      useHeavy: true,
    };
  }
  return {
    minVehicles: 20,
    maxVehicles: 25,
    minPar: id === 91 ? 8 : 11,
    maxPar: 24,
    minDistinct: id === 91 ? 4 : 6,
    useLong4: true,
    useSignal: id % 2 === 0,
    signalPeriod: id % 4 === 0 ? 3 : 2,
    useQueue: id % 2 === 1,
    queueCount: 2,
    useObstacles: true,
    useZones: id % 3 !== 0,
    useHeavy: true,
  };
}

function buildTeachingForId(id: number): MechanicTeaching | undefined {
  switch (id) {
    case 11:
      return {
        mechanic: 'long_vehicles',
        badge: 'Long Bus',
        title: 'Articulated 4-Cell Vehicles',
        cue: 'Slide the 4-cell coach forward or back to open the narrow lane.',
      };
    case 21:
      return {
        mechanic: 'moving_gates',
        badge: 'Signal',
        title: 'Traffic Signal Gate',
        cue: 'Only one exit leads out. Wait for the green light to escape.',
      };
    case 31:
      return {
        mechanic: 'parking_queue',
        badge: 'Queue',
        title: 'Incoming Queue Cars',
        cue: 'Waiting cars enter automatically once their entry bay clears.',
      };
    case 41:
      return {
        mechanic: 'obstacles',
        badge: 'Obstacles',
        title: 'Pillars & Compact Zones',
        cue: 'Concrete pillars block all cars. Dashed bays block long buses.',
      };
    case 51:
      return {
        mechanic: 'moving_gates',
        badge: 'Signal',
        title: 'Tight Signal Timing',
        cue: 'Time your final move so the single exit gate is green.',
      };
    case 61:
      return {
        mechanic: 'special_vehicles',
        badge: 'Heavy',
        title: 'Heavy 1-Cell Rigs',
        cue: 'Every car slides both ways. Striped rigs crawl 1 cell per move.',
      };
    case 71:
      return {
        mechanic: 'multi_entrance',
        badge: 'Multi-Entry',
        title: 'Multiple Entrances',
        cue: 'Traffic feeds from two entrances at once. Clear a lane out.',
      };
    case 81:
      return {
        mechanic: 'combined',
        badge: 'Combo',
        title: 'Combined Mechanics',
        cue: 'Balance long buses, obstacles, signals, and queues together.',
      };
    case 91:
      return {
        mechanic: 'extreme',
        badge: 'Mastery',
        title: 'Mastery Finale',
        cue: 'Every mechanic returns. Plan carefully for the single exit.',
      };
    default:
      return undefined;
  }
}

function buildMechanicsTags(
  id: number,
  lvl: LevelDefinition
): MechanicTag[] {
  const tags = new Set<MechanicTag>();
  if (id >= 91) tags.add('extreme');
  else if (id >= 81) tags.add('combined');

  if (lvl.vehicles.some((v) => v.length === 4)) tags.add('long_vehicles');
  if (lvl.exits.some((e) => Boolean(e.signal))) tags.add('moving_gates');
  if ((lvl.entrances?.length ?? 0) >= 2) tags.add('multi_entrance');
  else if ((lvl.entrances?.length ?? 0) === 1) tags.add('parking_queue');
  if ((lvl.obstacles?.length ?? 0) > 0 || (lvl.restrictedZones?.length ?? 0) > 0) {
    tags.add('obstacles');
  }
  if (lvl.vehicles.some((v) => v.rule === 'heavy')) tags.add('special_vehicles');
  if (tags.size === 0) tags.add('basic');
  return Array.from(tags);
}

function generateSingleLevel(orig: LevelDefinition, signatures: Set<string>): LevelDefinition {
  const cfg = targetConfigForLevel(orig.id);
  const cols = orig.cols;
  const rows = orig.rows;
  const origHero = orig.vehicles.find((v) => v.isTarget)!;
  const heroDir: CardinalDir = origHero.dir;
  const heroOri: Orientation = dirToOrientation(heroDir);
  const teaching = buildTeachingForId(orig.id);

  // Pick a balanced lane for the hero (avoid outer wall rows/cols so perpendicular blockers can slide freely)
  const laneMin = 1;
  const laneMax = (heroOri === 'h' ? rows : cols) - 2;

  for (let attempt = 0; attempt < 900; attempt++) {
    const heroLane = randInt(laneMin, laneMax);
    let heroX = 0;
    let heroY = 0;
    // Place hero in the back half so blockers stand between hero and the single exit
    if (heroDir === 'right') {
      heroX = randInt(0, Math.max(0, cols - 5));
      heroY = heroLane;
    } else if (heroDir === 'left') {
      heroX = randInt(Math.min(cols - 2, 3), cols - 2);
      heroY = heroLane;
    } else if (heroDir === 'down') {
      heroX = heroLane;
      heroY = randInt(0, Math.max(0, rows - 5));
    } else {
      heroX = heroLane;
      heroY = randInt(Math.min(rows - 2, 3), rows - 2);
    }

    const hero: VehicleState = {
      id: 'hero',
      x: heroX,
      y: heroY,
      length: 2,
      orientation: heroOri,
      dir: heroDir,
      color: PAL.heroRed,
      accentColor: PAL.heroStripe,
      style: 'hero',
      isTarget: true,
    };

    const grid = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));
    const mark = (x: number, y: number, len: number, ori: Orientation) => {
      for (let i = 0; i < len; i++) {
        grid[ori === 'v' ? y + i : y][ori === 'h' ? x + i : x] = true;
      }
    };
    const isFree = (x: number, y: number, len: number, ori: Orientation) => {
      for (let i = 0; i < len; i++) {
        const cx = ori === 'h' ? x + i : x;
        const cy = ori === 'v' ? y + i : y;
        if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) return false;
        if (grid[cy][cx]) return false;
      }
      return true;
    };

    mark(hero.x, hero.y, hero.length, hero.orientation);

    const vehicles: VehicleState[] = [hero];
    const obstacles: FixedObstacle[] = [];
    const restrictedZones: RestrictedZone[] = [];
    const obsSet = new Set<string>();

    // Optional obstacles (never on hero's exit lane or immediate hero path!)
    if (cfg.useObstacles) {
      const obsTarget = orig.id >= 81 ? randInt(2, 3) : randInt(1, 2);
      for (let o = 0; o < obsTarget; o++) {
        for (let t = 0; t < 25; t++) {
          const ox = randInt(0, cols - 1);
          const oy = randInt(0, rows - 1);
          if (grid[oy][ox]) continue;
          if (isHeroExitCell(ox, oy, hero, cols, rows)) continue;
          if (isHeroBackCell(ox, oy, hero)) continue;
          // Keep obstacles slightly off corners of hero exit lane so perpendicular cars can maneuver
          grid[oy][ox] = true;
          obstacles.push({
            x: ox,
            y: oy,
            kind: o % 2 === 1 ? 'barrier' : 'pillar',
          });
          obsSet.add(`${ox},${oy}`);
          break;
        }
      }
    }

    // Optional restricted zones (compact 'non-bus' bays clearly outside hero or on hero lane for hero-only)
    if (cfg.useZones) {
      const zCount = randInt(1, 2);
      for (let z = 0; z < zCount; z++) {
        for (let t = 0; t < 25; t++) {
          const zx = randInt(1, cols - 2);
          const zy = randInt(1, rows - 2);
          if (obsSet.has(`${zx},${zy}`)) continue;
          if (restrictedZones.some((r) => r.x === zx && r.y === zy)) continue;
          if (z === 0 && isHeroExitCell(zx, zy, hero, cols, rows) && !grid[zy][zx]) {
            restrictedZones.push({ x: zx, y: zy, allow: 'non-bus', label: '2-CELL' });
            break;
          }
          if (!isHeroExitCell(zx, zy, hero, cols, rows)) {
            restrictedZones.push({ x: zx, y: zy, allow: 'non-bus', label: '2-CELL' });
            break;
          }
        }
      }
    }

    // Place 2-3 perpendicular blockers straight across the hero's exit lane
    const perpOri: Orientation = heroOri === 'h' ? 'v' : 'h';
    const perpDirs: CardinalDir[] = perpOri === 'h' ? ['left', 'right'] : ['up', 'down'];
    const heroDirs: CardinalDir[] = heroOri === 'h' ? ['left', 'right'] : ['up', 'down'];
    const targetCount = randInt(cfg.minVehicles, cfg.maxVehicles);

    let vNum = 1;
    let placedLong4 = false;
    let placedHeavy = false;

    const corridorCoords: number[] = [];
    if (heroDir === 'right') {
      for (let x = hero.x + hero.length; x < cols; x++) corridorCoords.push(x);
    } else if (heroDir === 'left') {
      for (let x = hero.x - 1; x >= 0; x--) corridorCoords.push(x);
    } else if (heroDir === 'down') {
      for (let y = hero.y + hero.length; y < rows; y++) corridorCoords.push(y);
    } else {
      for (let y = hero.y - 1; y >= 0; y--) corridorCoords.push(y);
    }

    const desiredBlockers = Math.min(corridorCoords.length, orig.id <= 10 ? 2 : 3);
    const shuffledCorr = [...corridorCoords].sort(() => rand() - 0.5);

    for (let b = 0; b < shuffledCorr.length && vehicles.length - 1 < desiredBlockers; b++) {
      const c = shuffledCorr[b];
      const len: 2 | 3 | 4 =
        cfg.useLong4 && !placedLong4 && Math.max(cols, rows) >= 6 && rand() < 0.55
          ? 4
          : rand() < 0.35
          ? 3
          : 2;
      if (perpOri === 'v') {
        const yCandidates: number[] = [];
        for (let y = Math.max(0, heroLane - len + 1); y <= Math.min(rows - len, heroLane); y++) {
          if (isFree(c, y, len, 'v')) {
            // Check no restricted zone blocks bus
            let allowed = true;
            if (len >= 3) {
              for (let k = 0; k < len; k++) {
                if (restrictedZones.some((r) => r.allow === 'non-bus' && r.x === c && r.y === y + k)) {
                  allowed = false;
                }
              }
            }
            if (allowed) yCandidates.push(y);
          }
        }
        if (yCandidates.length > 0) {
          const py = pick(yCandidates);
          const rule: VehicleRule | undefined =
            cfg.useHeavy && !placedHeavy && len === 2 ? 'heavy' : undefined;
          if (rule === 'heavy') placedHeavy = true;
          if (len === 4) placedLong4 = true;
          mark(c, py, len, 'v');
          vehicles.push(makeVehicle(`v${vNum++}`, c, py, len, 'v', pick(perpDirs), vNum, rule));
        }
      } else {
        const xCandidates: number[] = [];
        for (let x = Math.max(0, heroLane - len + 1); x <= Math.min(cols - len, heroLane); x++) {
          if (isFree(x, c, len, 'h')) {
            let allowed = true;
            if (len >= 3) {
              for (let k = 0; k < len; k++) {
                if (restrictedZones.some((r) => r.allow === 'non-bus' && r.x === x + k && r.y === c)) {
                  allowed = false;
                }
              }
            }
            if (allowed) xCandidates.push(x);
          }
        }
        if (xCandidates.length > 0) {
          const px = pick(xCandidates);
          const rule: VehicleRule | undefined =
            cfg.useHeavy && !placedHeavy && len === 2 ? 'heavy' : undefined;
          if (rule === 'heavy') placedHeavy = true;
          if (len === 4) placedLong4 = true;
          mark(px, c, len, 'h');
          vehicles.push(makeVehicle(`v${vNum++}`, px, c, len, 'h', pick(perpDirs), vNum, rule));
        }
      }
    }

    // Require at least 1 blocker across the hero's exit lane
    if (vehicles.length < 2) continue;

    // Fill remaining vehicles — NEVER place a non-hero vehicle parallel inside the hero's lane!
    let fillTries = 0;
    while (vehicles.length < targetCount && fillTries < 160) {
      fillTries++;
      const ori: Orientation = rand() < 0.5 ? 'h' : 'v';
      const wantLong4 = cfg.useLong4 && !placedLong4 && fillTries < 60;
      const len: 2 | 3 | 4 = wantLong4 ? 4 : rand() < 0.25 ? 3 : 2;
      const maxX = ori === 'h' ? cols - len : cols - 1;
      const maxY = ori === 'v' ? rows - len : rows - 1;
      if (maxX < 0 || maxY < 0) continue;
      const vx = randInt(0, maxX);
      const vy = randInt(0, maxY);

      // Don't place a parallel vehicle inside the hero's exit lane (would permanently block hero!)
      if (ori === heroOri) {
        const sameLane = ori === 'h' ? vy === heroLane : vx === heroLane;
        if (sameLane) continue;
      }

      if (!isFree(vx, vy, len, ori)) continue;

      // Respect non-bus zones
      let zoneOk = true;
      if (len >= 3) {
        for (let k = 0; k < len; k++) {
          const cx = ori === 'h' ? vx + k : vx;
          const cy = ori === 'v' ? vy + k : vy;
          if (restrictedZones.some((r) => r.allow === 'non-bus' && r.x === cx && r.y === cy)) {
            zoneOk = false;
            break;
          }
        }
      }
      if (!zoneOk) continue;

      const rule: VehicleRule | undefined =
        cfg.useHeavy && !placedHeavy && len === 2 ? 'heavy' : undefined;
      if (rule === 'heavy') placedHeavy = true;
      if (len === 4) placedLong4 = true;

      mark(vx, vy, len, ori);
      const dir = ori === 'h' ? pick(heroOri === 'h' ? heroDirs : perpDirs) : pick(heroOri === 'v' ? heroDirs : perpDirs);
      vehicles.push(makeVehicle(`v${vNum++}`, vx, vy, len, ori, dir, vNum, rule));
    }

    if (vehicles.length < cfg.minVehicles) continue;
    if (cfg.useLong4 && !placedLong4) continue;
    if (cfg.useHeavy && !placedHeavy) continue;

    // Single exit strictly for the hero car
    const exit: BoundaryExit = cfg.useSignal
      ? {
          dir: heroDir,
          index: heroLane,
          signal: {
            period: cfg.signalPeriod,
            openSteps: 1,
            offset: 0,
          },
        }
      : { dir: heroDir, index: heroLane };

    // Optional deterministic parking queue entrances (placed only on lanes perpendicular to hero or behind hero)
    const entrances: ParkingEntrance[] = [];
    if (cfg.useQueue && cfg.queueCount > 0) {
      const candidateEdges: { dir: CardinalDir; index: number }[] = [];
      for (let r = 0; r < rows; r++) {
        if (heroOri === 'h' && r === heroLane) continue;
        candidateEdges.push({ dir: 'left', index: r });
        candidateEdges.push({ dir: 'right', index: r });
      }
      for (let c = 0; c < cols; c++) {
        if (heroOri === 'v' && c === heroLane) continue;
        candidateEdges.push({ dir: 'up', index: c });
        candidateEdges.push({ dir: 'down', index: c });
      }
      const shuffledEdges = candidateEdges.sort(() => rand() - 0.5);
      for (let q = 0; q < cfg.queueCount && q < shuffledEdges.length; q++) {
        const e = shuffledEdges[q];
        // Prefer edges whose entry bay is initially occupied so the car enters mid-puzzle!
        const entryX = e.dir === 'left' ? 0 : e.dir === 'right' ? cols - 2 : e.index;
        const entryY = e.dir === 'up' ? 0 : e.dir === 'down' ? rows - 2 : e.index;
        if (!grid[entryY][entryX] && attempt < 40) continue;
        entrances.push({
          id: `ent${q + 1}`,
          dir: e.dir,
          index: e.index,
          queue: [
            {
              id: `q${q + 1}`,
              length: 2,
              color: PAL.colors[(q + 2) % PAL.colors.length],
              style: q % 2 === 0 ? 'sedan' : 'coupe',
              spawnAfterMove: q === 0 ? 1 : 2,
            },
          ],
        });
      }
      if (entrances.length < cfg.queueCount) continue;
    }

    const lvl: LevelDefinition = {
      id: orig.id,
      name:
        orig.id === 21
          ? 'Signal Gate Intro'
          : orig.id === 61
          ? 'Heavy Yard Intro'
          : orig.name,
      difficulty: orig.difficulty,
      cols,
      rows,
      exits: [exit],
      par: 0,
      vehicles,
      ...(obstacles.length > 0 ? { obstacles } : {}),
      ...(restrictedZones.length > 0 ? { restrictedZones } : {}),
      ...(entrances.length > 0 ? { entrances } : {}),
      ...(teaching ? { teaching } : {}),
    };
    lvl.mechanics = buildMechanicsTags(orig.id, lvl);

    const valid = validateLevel(lvl);
    if (!valid.valid) continue;

    const sig = `${cols}x${rows}|${lvl.vehicles
      .map((v) => `${v.isTarget ? 'H' : 'V'}:${v.x},${v.y},${v.length},${v.orientation}`)
      .sort()
      .join(';')}`;
    if (signatures.has(sig)) continue;

    // Fast solver budget keeps both generation and unit tests super snappy while guaranteeing real multi-step puzzles
    const budget = attempt < 40 ? 2500 : attempt < 120 ? 4500 : 7500;
    const solved = solveLevelMinMoves(lvl, budget);
    if (!solved.solvable) continue;
    const minP = attempt > 90 ? 4 : attempt > 40 ? Math.max(4, cfg.minPar - 3) : Math.max(4, cfg.minPar - 2);
    const minD = attempt > 90 ? 2 : Math.max(3, cfg.minDistinct - 1);
    if (solved.minMoves < minP || solved.minMoves > cfg.maxPar) continue;
    if (solved.distinctVehiclesMoved < minD) continue;

    lvl.par = solved.minMoves;
    signatures.add(sig);
    return lvl;
  }

  throw new Error(`Failed to generate Lot ${orig.id} (${orig.name}) within attempts`);
}

function main() {
  const output: LevelDefinition[] = [];
  const signatures = new Set<string>();

  // 1. Handcrafted Level 1
  const l1 = buildLevel1();
  const l1Valid = validateLevel(l1);
  if (!l1Valid.valid) throw new Error(`Level 1 invalid: ${l1Valid.reason}`);
  const l1Solved = solveLevelMinMoves(l1, 50000, true);
  if (!l1Solved.solvable) throw new Error('Level 1 unsolvable');
  l1.par = l1Solved.minMoves;
  console.log('Level 1 solution path:', l1Solved.minMoves, l1Solved.solutionPath);
  const l1Sig = `${l1.cols}x${l1.rows}|${l1.vehicles
    .map((v) => `${v.isTarget ? 'H' : 'V'}:${v.x},${v.y},${v.length},${v.orientation}`)
    .sort()
    .join(';')}`;
  signatures.add(l1Sig);
  output.push(l1);

  // 2..100
  for (let i = 1; i < existing.length; i++) {
    const orig = existing[i];
    const generated = generateSingleLevel(orig, signatures);
    output.push(generated);
    if (generated.id % 10 === 0 || generated.teaching) {
      console.log(
        `Lot ${generated.id} (${generated.name}): ${generated.cols}x${generated.rows}, ${generated.vehicles.length} veh, par=${generated.par}, tags=[${generated.mechanics?.join(',')}]`
      );
    }
  }

  fs.writeFileSync(LEVELS_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log(`SUCCESS: Generated & verified ${output.length} single-exit levels!`);
}

main();

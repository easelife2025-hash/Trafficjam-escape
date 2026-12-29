import fs from 'node:fs';
import path from 'node:path';
import {
  dirVector,
  getVehicleLaneIndex,
  hasBoundaryExit,
  solveLevelMinMoves,
  validateLevel,
} from '../src/game/logic/board';
import {
  BoundaryExit,
  CardinalDir,
  FixedObstacle,
  LevelDefinition,
  MechanicTag,
  ParkingEntrance,
  RestrictedZone,
  VehicleState,
} from '../src/game/types';

const PAL = {
  heroRed: '#e04632',
  heroStripe: '#f8f5ec',
  slateBlue: '#4f7390',
  sageTeal: '#4c8076',
  warmOchre: '#cf9a36',
  steelPlum: '#6c5a74',
  stoneCream: '#dedad0',
  softCharcoal: '#555e68',
  oliveGrey: '#6e7c6d',
  taxiGold: '#e5b132',
  mutedCoral: '#bf6c5a',
  denim: '#3f5975',
};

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

function getUnusedCells(level: LevelDefinition): { x: number; y: number }[] {
  const occ = new Set<string>();
  for (const v of level.vehicles) {
    for (let i = 0; i < v.length; i++) {
      const cx = v.orientation === 'h' ? v.x + i : v.x;
      const cy = v.orientation === 'v' ? v.y + i : v.y;
      occ.add(`${cx},${cy}`);
    }
  }
  for (const o of level.obstacles ?? []) occ.add(`${o.x},${o.y}`);
  const out: { x: number; y: number }[] = [];
  for (let y = 0; y < level.rows; y++) {
    for (let x = 0; x < level.cols; x++) {
      if (!occ.has(`${x},${y}`)) out.push({ x, y });
    }
  }
  return out;
}

function isHeroLaneCell(level: LevelDefinition, x: number, y: number): boolean {
  const hero = level.vehicles.find((v) => v.isTarget);
  if (!hero) return false;
  return hero.orientation === 'h' ? y === hero.y : x === hero.x;
}

function isInFrontOfAnyVehicle(level: LevelDefinition, x: number, y: number): boolean {
  for (const v of level.vehicles) {
    const { dx, dy } = dirVector(v.dir);
    if (dx > 0 && y === v.y && x >= v.x + v.length) return true;
    if (dx < 0 && y === v.y && x < v.x) return true;
    if (dy > 0 && x === v.x && y >= v.y + v.length) return true;
    if (dy < 0 && x === v.x && y < v.y) return true;
  }
  return false;
}

// ---------- Handcrafted Easy Teaching Levels for every mechanic band ----------

function buildTeachingLevels(): Record<number, LevelDefinition> {
  const levels: Record<number, LevelDefinition> = {};

  // Lot 11: Long Vehicles (4-cell articulated bus) & Narrow Passage
  levels[11] = {
    id: 11,
    name: 'Long Haul Intro',
    difficulty: 'Medium',
    cols: 7,
    rows: 6,
    mechanics: ['long_vehicles'],
    teaching: {
      mechanic: 'long_vehicles',
      badge: 'Long Bus',
      title: 'Articulated 4-Cell Vehicles',
      cue: 'Clear the 4-cell coach to open the narrow lane.',
    },
    exits: [
      { dir: 'right', index: 2 },
      { dir: 'down', index: 4 },
      { dir: 'right', index: 4 },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'long1', x: 4, y: 0, length: 4, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'v1', x: 2, y: 4, length: 3, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
      { id: 'v2', x: 0, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.sageTeal, style: 'suv' },
      { id: 'v3', x: 2, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.steelPlum, style: 'van' },
      { id: 'v4', x: 0, y: 3, length: 2, orientation: 'v', dir: 'down', color: PAL.oliveGrey, style: 'sedan' },
      { id: 'v5', x: 5, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v6', x: 6, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.mutedCoral, style: 'sedan' },
      { id: 'v7', x: 5, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.denim, style: 'taxi' },
      { id: 'v8', x: 5, y: 5, length: 2, orientation: 'h', dir: 'left', color: PAL.stoneCream, style: 'sedan' },
    ],
  };

  // Lot 21: Limited Exits & Blocked / Sensor Gates
  levels[21] = {
    id: 21,
    name: 'Sensor Gate Intro',
    difficulty: 'Medium',
    cols: 6,
    rows: 6,
    mechanics: ['blocked_gates', 'long_vehicles'],
    teaching: {
      mechanic: 'blocked_gates',
      badge: 'Sensor Gate',
      title: 'Sealed & Sensor Gates',
      cue: 'Red X gates stay shut. Exit 1 car to unlock the numbered gate.',
    },
    exits: [
      { dir: 'right', index: 2, unlockAfterExits: 1 },
      { dir: 'down', index: 3 },
      { dir: 'right', index: 5 },
      { dir: 'right', index: 0, blocked: true },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 3, y: 1, length: 3, orientation: 'v', dir: 'down', color: PAL.taxiGold, style: 'bus' },
      { id: 'v2', x: 0, y: 0, length: 3, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
      { id: 'v3', x: 4, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'van' },
      { id: 'v4', x: 0, y: 4, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'sedan' },
      { id: 'v5', x: 5, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v6', x: 2, y: 3, length: 2, orientation: 'v', dir: 'down', color: PAL.oliveGrey, style: 'suv' },
      { id: 'v7', x: 4, y: 4, length: 2, orientation: 'h', dir: 'left', color: PAL.steelPlum, style: 'coupe' },
      { id: 'v8', x: 1, y: 5, length: 3, orientation: 'h', dir: 'right', color: PAL.stoneCream, style: 'bus' },
      { id: 'v9', x: 4, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.denim, style: 'taxi' },
    ],
  };

  // Lot 31: Parking Queue (vehicle arrives from an entrance when entry cells clear)
  levels[31] = {
    id: 31,
    name: 'Queue Lane Intro',
    difficulty: 'Hard',
    cols: 7,
    rows: 7,
    mechanics: ['parking_queue', 'long_vehicles'],
    teaching: {
      mechanic: 'parking_queue',
      badge: 'Queue',
      title: 'Incoming Queue Cars',
      cue: 'Waiting cars enter automatically once their entry bay clears.',
    },
    exits: [
      { dir: 'right', index: 3 },
      { dir: 'down', index: 4 },
      { dir: 'right', index: 1 },
      { dir: 'right', index: 5 },
    ],
    entrances: [
      {
        id: 'ent_w1',
        dir: 'left',
        index: 1,
        queue: [
          { id: 'q1', length: 2, color: PAL.taxiGold, style: 'taxi' },
        ],
      },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 0, y: 1, length: 2, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v2', x: 4, y: 2, length: 3, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'v3', x: 2, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'suv' },
      { id: 'v4', x: 3, y: 0, length: 3, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'bus' },
      { id: 'v5', x: 6, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v6', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.oliveGrey, style: 'van' },
      { id: 'v7', x: 2, y: 5, length: 3, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'bus' },
      { id: 'v8', x: 1, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.stoneCream, style: 'coupe' },
      { id: 'v9', x: 5, y: 2, length: 2, orientation: 'v', dir: 'down', color: PAL.denim, style: 'van' },
      { id: 'v10', x: 6, y: 2, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'sedan' },
      { id: 'v11', x: 5, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v12', x: 1, y: 4, length: 2, orientation: 'h', dir: 'left', color: PAL.stoneCream, style: 'sedan' },
      { id: 'v13', x: 3, y: 1, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'suv' },
      { id: 'v14', x: 0, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.oliveGrey, style: 'sedan' },
    ],
  };

  // Lot 41: Fixed Obstacles & Restricted Movement Zones
  levels[41] = {
    id: 41,
    name: 'Pillar Bay Intro',
    difficulty: 'Hard',
    cols: 7,
    rows: 7,
    mechanics: ['obstacles', 'long_vehicles'],
    teaching: {
      mechanic: 'obstacles',
      badge: 'Obstacles',
      title: 'Pillars & Compact Zones',
      cue: 'Concrete pillars block all cars. Dashed bays block long buses.',
    },
    exits: [
      { dir: 'right', index: 3 },
      { dir: 'down', index: 4 },
      { dir: 'up', index: 2 },
      { dir: 'right', index: 5 },
    ],
    obstacles: [
      { x: 3, y: 1, kind: 'pillar' },
      { x: 5, y: 4, kind: 'barrier' },
    ],
    restrictedZones: [
      { x: 1, y: 3, allow: 'non-bus', label: '2-CELL' },
      { x: 2, y: 3, allow: 'non-bus', label: '2-CELL' },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 4, y: 2, length: 3, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'v2', x: 2, y: 0, length: 2, orientation: 'v', dir: 'up', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v3', x: 0, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'van' },
      { id: 'v4', x: 1, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.steelPlum, style: 'coupe' },
      { id: 'v5', x: 4, y: 0, length: 3, orientation: 'h', dir: 'right', color: PAL.softCharcoal, style: 'bus' },
      { id: 'v6', x: 5, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.mutedCoral, style: 'suv' },
      { id: 'v7', x: 6, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.oliveGrey, style: 'sedan' },
      { id: 'v8', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.stoneCream, style: 'van' },
      { id: 'v9', x: 1, y: 4, length: 2, orientation: 'h', dir: 'left', color: PAL.denim, style: 'sedan' },
      { id: 'v10', x: 2, y: 5, length: 3, orientation: 'h', dir: 'right', color: PAL.taxiGold, style: 'bus' },
      { id: 'v11', x: 2, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.sageTeal, style: 'coupe' },
      { id: 'v12', x: 5, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'coupe' },
      { id: 'v14', x: 0, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'sedan' },
    ],
  };

  // Lot 51: Moving Gates & Traffic Signals
  levels[51] = {
    id: 51,
    name: 'Signal Timing Intro',
    difficulty: 'Very Hard',
    cols: 7,
    rows: 7,
    mechanics: ['moving_gates', 'blocked_gates'],
    teaching: {
      mechanic: 'moving_gates',
      badge: 'Signal',
      title: 'Traffic Signal Gates',
      cue: 'Signal gates alternate OPEN and CLOSED each move. Time your exit.',
    },
    exits: [
      { dir: 'right', index: 3, signal: { period: 2, openSteps: 1, offset: 0 } },
      { dir: 'down', index: 4 },
      { dir: 'right', index: 5 },
      { dir: 'right', index: 0, blocked: true },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 4, y: 2, length: 3, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'v2', x: 0, y: 0, length: 3, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
      { id: 'v3', x: 3, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'suv' },
      { id: 'v4', x: 4, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'van' },
      { id: 'v5', x: 6, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v6', x: 0, y: 1, length: 2, orientation: 'h', dir: 'right', color: PAL.oliveGrey, style: 'sedan' },
      { id: 'v7', x: 2, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.mutedCoral, style: 'van' },
      { id: 'v8', x: 5, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.denim, style: 'taxi' },
      { id: 'v9', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: PAL.stoneCream, style: 'coupe' },
      { id: 'v10', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'sedan' },
      { id: 'v11', x: 1, y: 4, length: 2, orientation: 'h', dir: 'left', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v12', x: 5, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.taxiGold, style: 'suv' },
      { id: 'v14', x: 2, y: 5, length: 3, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'bus' },
      { id: 'v15', x: 1, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.oliveGrey, style: 'coupe' },
      { id: 'v16', x: 5, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.stoneCream, style: 'van' },
    ],
  };

  // Lot 61: Special Vehicles (Bidirectional Shuttle & Heavy 1-Cell Rig)
  levels[61] = {
    id: 61,
    name: 'Shuttle Yard Intro',
    difficulty: 'Very Hard',
    cols: 7,
    rows: 7,
    mechanics: ['special_vehicles', 'obstacles'],
    teaching: {
      mechanic: 'special_vehicles',
      badge: 'Special',
      title: 'Two-Way Shuttles & Heavy Rigs',
      cue: 'Double-arrow shuttles reverse! Striped heavy rigs crawl 1 cell per move.',
    },
    exits: [
      { dir: 'right', index: 3 },
      { dir: 'down', index: 4 },
      { dir: 'right', index: 4 },
    ],
    obstacles: [{ x: 2, y: 1, kind: 'pillar' }],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      // Bidirectional shuttle blocking hero's path — reverse UP into empty (4,1)!
      { id: 'shuttle1', x: 4, y: 2, length: 2, orientation: 'v', dir: 'down', rule: 'bidirectional', color: '#2b8a9e', style: 'van' },
      // Heavy rig — moves only 1 cell per turn
      { id: 'heavy1', x: 3, y: 4, length: 2, orientation: 'h', dir: 'right', rule: 'heavy', color: '#c48324', style: 'suv' },
      { id: 'v1', x: 0, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v2', x: 1, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.sageTeal, style: 'coupe' },
      { id: 'v3', x: 3, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'sedan' },
      { id: 'v4', x: 5, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v5', x: 6, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.oliveGrey, style: 'van' },
      { id: 'v6', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'sedan' },
      { id: 'v7', x: 5, y: 2, length: 2, orientation: 'h', dir: 'right', color: PAL.stoneCream, style: 'coupe' },
      { id: 'v8', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.denim, style: 'van' },
      { id: 'v9', x: 1, y: 4, length: 2, orientation: 'h', dir: 'right', color: PAL.taxiGold, style: 'taxi' },
      { id: 'v10', x: 5, y: 4, length: 2, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v12', x: 1, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v13', x: 1, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'sedan' },
      { id: 'v14', x: 3, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.oliveGrey, style: 'van' },
      { id: 'v15', x: 5, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'coupe' },
    ],
  };

  // Lot 71: Multiple Entrances & Changing Traffic
  levels[71] = {
    id: 71,
    name: 'Dual Entry Intro',
    difficulty: 'Extreme',
    cols: 8,
    rows: 8,
    mechanics: ['multi_entrance', 'parking_queue', 'special_vehicles'],
    teaching: {
      mechanic: 'multi_entrance',
      badge: 'Multi-Entry',
      title: 'Multiple Entrances',
      cue: 'Traffic feeds from two entrances at once. Plan clear lanes.',
    },
    exits: [
      { dir: 'right', index: 3 },
      { dir: 'down', index: 5 },
      { dir: 'right', index: 1 },
      { dir: 'right', index: 5 },
      { dir: 'right', index: 7 },
    ],
    entrances: [
      {
        id: 'ent_a',
        dir: 'left',
        index: 1,
        queue: [{ id: 'qa1', length: 2, color: PAL.taxiGold, style: 'taxi' }],
      },
      {
        id: 'ent_b',
        dir: 'up',
        index: 6,
        queue: [{ id: 'qb1', length: 2, color: '#2b8a9e', style: 'van', spawnAfterMove: 1 }],
      },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 5, y: 2, length: 3, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'v2', x: 0, y: 1, length: 2, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v3', x: 2, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.sageTeal, style: 'suv' },
      { id: 'v4', x: 4, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'coupe' },
      { id: 'v5', x: 6, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'van' },
      { id: 'v6', x: 7, y: 0, length: 3, orientation: 'v', dir: 'down', color: PAL.oliveGrey, style: 'bus' },
      { id: 'v7', x: 2, y: 2, length: 2, orientation: 'v', dir: 'down', rule: 'bidirectional', color: '#2b8a9e', style: 'van' },
      { id: 'v8', x: 3, y: 1, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'sedan' },
      { id: 'v9', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.stoneCream, style: 'van' },
      { id: 'v10', x: 1, y: 4, length: 3, orientation: 'h', dir: 'right', color: PAL.denim, style: 'bus' },
      { id: 'v11', x: 6, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.taxiGold, style: 'taxi' },
      { id: 'v13', x: 2, y: 5, length: 4, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'bus' },
      { id: 'v14', x: 1, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v15', x: 3, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.oliveGrey, style: 'sedan' },
      { id: 'v16', x: 6, y: 6, length: 2, orientation: 'v', dir: 'down', color: PAL.mutedCoral, style: 'van' },
      { id: 'v17', x: 7, y: 6, length: 2, orientation: 'v', dir: 'down', color: PAL.stoneCream, style: 'coupe' },
      { id: 'v18', x: 3, y: 7, length: 3, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
    ],
  };

  // Lot 81: Combined Mechanics Showcase
  levels[81] = {
    id: 81,
    name: 'Combo Core Intro',
    difficulty: 'Extreme',
    cols: 8,
    rows: 8,
    mechanics: ['combined', 'long_vehicles', 'obstacles', 'moving_gates', 'special_vehicles'],
    teaching: {
      mechanic: 'combined',
      badge: 'Combo',
      title: 'Combined Mechanics',
      cue: 'Long coaches, pillars, shuttles, and signal gates now work together.',
    },
    exits: [
      { dir: 'right', index: 3, signal: { period: 2, openSteps: 1, offset: 0 } },
      { dir: 'down', index: 5 },
      { dir: 'right', index: 5 },
      { dir: 'right', index: 7 },
      { dir: 'right', index: 0, blocked: true },
    ],
    obstacles: [
      { x: 2, y: 1, kind: 'pillar' },
      { x: 6, y: 4, kind: 'barrier' },
    ],
    restrictedZones: [{ x: 2, y: 3, allow: 'non-bus', label: '2-CELL' }],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'long1', x: 5, y: 1, length: 4, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'sh1', x: 3, y: 2, length: 2, orientation: 'v', dir: 'down', rule: 'bidirectional', color: '#2b8a9e', style: 'van' },
      { id: 'v1', x: 0, y: 0, length: 3, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
      { id: 'v2', x: 3, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.sageTeal, style: 'suv' },
      { id: 'v3', x: 5, y: 0, length: 3, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'bus' },
      { id: 'v4', x: 0, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'coupe' },
      { id: 'v6', x: 6, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.mutedCoral, style: 'van' },
      { id: 'v7', x: 7, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.stoneCream, style: 'coupe' },
      { id: 'v8', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.denim, style: 'van' },
      { id: 'v9', x: 1, y: 4, length: 3, orientation: 'h', dir: 'right', color: PAL.taxiGold, style: 'bus' },
      { id: 'v10', x: 6, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.sageTeal, style: 'sedan' },
      { id: 'v12', x: 2, y: 5, length: 4, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
      { id: 'v13', x: 1, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.steelPlum, style: 'coupe' },
      { id: 'v14', x: 3, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.oliveGrey, style: 'sedan' },
      { id: 'v15', x: 6, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'van' },
      { id: 'v16', x: 3, y: 7, length: 3, orientation: 'h', dir: 'right', color: PAL.stoneCream, style: 'bus' },
    ],
  };

  // Lot 91: Extreme Multi-Step Intro
  levels[91] = {
    id: 91,
    name: 'Mastery Intro',
    difficulty: 'Extreme',
    cols: 8,
    rows: 8,
    mechanics: ['extreme', 'combined', 'blocked_gates', 'parking_queue', 'moving_gates', 'special_vehicles'],
    teaching: {
      mechanic: 'extreme',
      badge: 'Extreme',
      title: 'Mastery Gauntlet',
      cue: 'Final 10 lots combine every gate, obstacle, queue, and special rig.',
    },
    exits: [
      { dir: 'right', index: 3, unlockAfterExits: 1, signal: { period: 2, openSteps: 1, offset: 0 } },
      { dir: 'down', index: 5 },
      { dir: 'right', index: 1 },
      { dir: 'right', index: 5 },
      { dir: 'right', index: 7 },
    ],
    obstacles: [{ x: 2, y: 0, kind: 'pillar' }],
    entrances: [
      {
        id: 'ent_m1',
        dir: 'left',
        index: 1,
        queue: [{ id: 'qm1', length: 2, color: PAL.taxiGold, style: 'taxi', spawnAfterMove: 2 }],
      },
    ],
    par: 0,
    vehicles: [
      { id: 'hero', x: 0, y: 3, length: 2, orientation: 'h', dir: 'right', color: PAL.heroRed, accentColor: PAL.heroStripe, style: 'hero', isTarget: true },
      { id: 'v1', x: 5, y: 2, length: 3, orientation: 'v', dir: 'down', color: PAL.warmOchre, style: 'bus' },
      { id: 'v2', x: 3, y: 2, length: 2, orientation: 'v', dir: 'down', rule: 'bidirectional', color: '#2b8a9e', style: 'van' },
      { id: 'v3', x: 0, y: 1, length: 2, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'sedan' },
      { id: 'v4', x: 3, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.sageTeal, style: 'suv' },
      { id: 'v5', x: 5, y: 0, length: 2, orientation: 'h', dir: 'right', color: PAL.steelPlum, style: 'coupe' },
      { id: 'v6', x: 7, y: 0, length: 2, orientation: 'v', dir: 'down', color: PAL.softCharcoal, style: 'van' },
      { id: 'v7', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: PAL.oliveGrey, style: 'sedan' },
      { id: 'v8', x: 6, y: 1, length: 2, orientation: 'v', dir: 'down', color: PAL.mutedCoral, style: 'coupe' },
      { id: 'v9', x: 7, y: 2, length: 2, orientation: 'v', dir: 'down', color: PAL.stoneCream, style: 'van' },
      { id: 'v10', x: 0, y: 4, length: 2, orientation: 'v', dir: 'down', color: PAL.denim, style: 'sedan' },
      { id: 'v11', x: 1, y: 4, length: 3, orientation: 'h', dir: 'right', color: PAL.taxiGold, style: 'bus' },
      { id: 'v12', x: 4, y: 5, length: 2, orientation: 'h', dir: 'right', rule: 'heavy', color: '#c48324', style: 'suv' },
      { id: 'v13', x: 6, y: 5, length: 2, orientation: 'h', dir: 'right', color: PAL.sageTeal, style: 'sedan' },
      { id: 'v15', x: 1, y: 5, length: 3, orientation: 'h', dir: 'right', color: PAL.slateBlue, style: 'bus' },
      { id: 'v16', x: 1, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.steelPlum, style: 'van' },
      { id: 'v17', x: 3, y: 6, length: 2, orientation: 'h', dir: 'left', color: PAL.oliveGrey, style: 'coupe' },
      { id: 'v18', x: 6, y: 6, length: 2, orientation: 'h', dir: 'right', color: PAL.mutedCoral, style: 'sedan' },
      { id: 'v19', x: 3, y: 7, length: 3, orientation: 'h', dir: 'right', color: PAL.stoneCream, style: 'bus' },
    ],
  };

  return levels;
}

// ---------- Safe Mechanic Injectors for non-teaching levels ----------

function tryUpgradeLongVehicle(level: LevelDefinition): boolean {
  const occ = new Set<string>();
  for (const v of level.vehicles) {
    for (let i = 0; i < v.length; i++) {
      occ.add(`${v.orientation === 'h' ? v.x + i : v.x},${v.orientation === 'v' ? v.y + i : v.y}`);
    }
  }
  const buses = level.vehicles.filter((v) => !v.isTarget && v.length === 3);
  for (const b of buses) {
    // Try extending forward end first, then rear end
    const candidates: { nx: number; ny: number; checkX: number; checkY: number }[] =
      b.orientation === 'h'
        ? [
            { nx: b.x, ny: b.y, checkX: b.x + 3, checkY: b.y },
            { nx: b.x - 1, ny: b.y, checkX: b.x - 1, checkY: b.y },
          ]
        : [
            { nx: b.x, ny: b.y, checkX: b.x, checkY: b.y + 3 },
            { nx: b.x, ny: b.y - 1, checkX: b.x, checkY: b.y - 1 },
          ];
    for (const c of candidates) {
      if (
        c.checkX >= 0 &&
        c.checkX < level.cols &&
        c.checkY >= 0 &&
        c.checkY < level.rows &&
        !occ.has(`${c.checkX},${c.checkY}`)
      ) {
        const cloned = structuredClone(level);
        const target = cloned.vehicles.find((v) => v.id === b.id)!;
        target.x = c.nx;
        target.y = c.ny;
        target.length = 4;
        if (!validateLevel(cloned).valid) continue;
        const res = solveLevelMinMoves(cloned, 14000);
        if (res.solvable && res.minMoves >= 5) {
          level.vehicles = cloned.vehicles;
          level.par = res.minMoves;
          return true;
        }
      }
    }
  }
  return false;
}

function tryAddBlockedOrSensorGate(level: LevelDefinition, rng: () => number): boolean {
  const hero = level.vehicles.find((v) => v.isTarget);
  if (!hero) return false;
  const heroLane = getVehicleLaneIndex(hero);

  // Option A: add a decoy permanently blocked gate on an unused edge cell
  const dirs: CardinalDir[] = ['right', 'left', 'up', 'down'];
  const decoys: BoundaryExit[] = [];
  for (const d of dirs) {
    const limit = d === 'left' || d === 'right' ? level.rows : level.cols;
    for (let idx = 0; idx < limit; idx++) {
      if (!hasBoundaryExit(level.exits, d, idx)) {
        decoys.push({ dir: d, index: idx, blocked: true });
      }
    }
  }
  if (decoys.length > 0) {
    const decoy = decoys[Math.floor(rng() * decoys.length)];
    level.exits = [...level.exits, decoy];
  }

  // Option B: add unlockAfterExits: 1 on hero exit when at least 1 other vehicle exits in solution
  const origPar = level.par;
  if (level.id % 2 === 0 || level.id >= 26) {
    const cloned = structuredClone(level);
    const hExit = cloned.exits.find((e) => e.dir === hero.dir && e.index === heroLane);
    if (hExit && !hExit.unlockAfterExits) {
      hExit.unlockAfterExits = level.id >= 81 ? 2 : 1;
      const res = solveLevelMinMoves(cloned, 14000);
      if (res.solvable && res.minMoves >= origPar && res.minMoves <= origPar + 6) {
        level.exits = cloned.exits;
        level.par = res.minMoves;
        return true;
      }
    }
  }
  return decoys.length > 0;
}

function tryAddObstaclesAndZone(level: LevelDefinition, rng: () => number): boolean {
  const unused = getUnusedCells(level).filter((c) => !isHeroLaneCell(level, c.x, c.y));
  const safeObs = unused.filter((c) => !isInFrontOfAnyVehicle(level, c.x, c.y));
  const pool = safeObs.length > 0 ? safeObs : unused;

  let added = false;
  const maxObs = level.id >= 80 ? 2 : 1;
  for (let attempt = 0; attempt < 5 && (level.obstacles?.length ?? 0) < maxObs && pool.length > 0; attempt++) {
    const pick = pool[Math.floor(rng() * pool.length)];
    const cloned = structuredClone(level);
    cloned.obstacles = [
      ...(cloned.obstacles ?? []),
      { x: pick.x, y: pick.y, kind: attempt % 2 === 0 ? 'pillar' : 'barrier' },
    ];
    if (!validateLevel(cloned).valid) continue;
    const res = solveLevelMinMoves(cloned, 12000);
    if (res.solvable) {
      level.obstacles = cloned.obstacles;
      level.par = res.minMoves;
      added = true;
    }
  }

  // Add a compact-only (non-bus) restricted zone on a hero lane empty cell
  const heroCells = getUnusedCells(level).filter((c) => isHeroLaneCell(level, c.x, c.y));
  if (heroCells.length > 0) {
    const zc = heroCells[Math.floor(rng() * heroCells.length)];
    const cloned = structuredClone(level);
    cloned.restrictedZones = [
      ...(cloned.restrictedZones ?? []),
      { x: zc.x, y: zc.y, allow: 'non-bus', label: '2-CELL' },
    ];
    if (validateLevel(cloned).valid) {
      const res = solveLevelMinMoves(cloned, 12000);
      if (res.solvable) {
        level.restrictedZones = cloned.restrictedZones;
        level.par = res.minMoves;
        added = true;
      }
    }
  }
  return added;
}

function tryAddTrafficSignal(level: LevelDefinition, rng: () => number): boolean {
  const hero = level.vehicles.find((v) => v.isTarget);
  if (!hero) return false;
  const heroLane = getVehicleLaneIndex(hero);
  const cloned = structuredClone(level);
  const hExit = cloned.exits.find((e) => e.dir === hero.dir && e.index === heroLane);
  if (!hExit || hExit.signal) return false;

  const period = level.id >= 81 ? 3 : 2;
  const openSteps = period === 3 ? (rng() < 0.5 ? 2 : 1) : 1;
  const offset = Math.floor(rng() * period);
  hExit.signal = { period, openSteps, offset };
  const res = solveLevelMinMoves(cloned, 42000);
  if (res.solvable) {
    level.exits = cloned.exits;
    level.par = res.minMoves;
    return true;
  }
  return false;
}

function tryAddSpecialVehicles(level: LevelDefinition, rng: () => number): boolean {
  const candidates = level.vehicles.filter(
    (v) => !v.isTarget && (!v.rule || v.rule === 'normal') && v.length === 2
  );
  if (candidates.length === 0) return false;
  let added = false;

  // Try making one vehicle bidirectional (shuttle)
  for (let tries = 0; tries < 3; tries++) {
    const pick = candidates[Math.floor(rng() * candidates.length)];
    const cloned = structuredClone(level);
    const tv = cloned.vehicles.find((v) => v.id === pick.id)!;
    tv.rule = 'bidirectional';
    tv.color = '#2b8a9e';
    const res = solveLevelMinMoves(cloned, 38000);
    if (res.solvable && res.minMoves >= 4) {
      level.vehicles = cloned.vehicles;
      level.par = res.minMoves;
      added = true;
      break;
    }
  }

  // Optionally make one length-2/3 side vehicle a heavy 1-cell rig
  if (level.id >= 62) {
    const heavyCandidates = level.vehicles.filter(
      (v) => !v.isTarget && (!v.rule || v.rule === 'normal')
    );
    if (heavyCandidates.length > 0) {
      const pick = heavyCandidates[Math.floor(rng() * heavyCandidates.length)];
      const cloned = structuredClone(level);
      const tv = cloned.vehicles.find((v) => v.id === pick.id)!;
      tv.rule = 'heavy';
      tv.color = '#c48324';
      const res = solveLevelMinMoves(cloned, 14000);
      if (res.solvable) {
        level.vehicles = cloned.vehicles;
        level.par = res.minMoves;
        added = true;
      }
    }
  }
  return added;
}

function tryAddParkingEntrances(
  level: LevelDefinition,
  maxEntrances: number,
  rng: () => number
): boolean {
  const hero = level.vehicles.find((v) => v.isTarget);
  if (!hero) return false;
  const heroLane = getVehicleLaneIndex(hero);
  const dirs: CardinalDir[] = ['left', 'right', 'up', 'down'];
  const existing = new Set((level.entrances ?? []).map((e) => `${e.dir}:${e.index}`));
  const options: { dir: CardinalDir; index: number }[] = [];

  for (const d of dirs) {
    const limit = d === 'left' || d === 'right' ? level.rows : level.cols;
    for (let idx = 0; idx < limit; idx++) {
      if (existing.has(`${d}:${idx}`)) continue;
      // Avoid spawning directly on the hero lane edge or colliding with an exit on same edge
      if (hasBoundaryExit(level.exits, d, idx)) continue;
      if ((d === 'left' || d === 'right') && hero.orientation === 'h' && idx === heroLane) continue;
      if ((d === 'up' || d === 'down') && hero.orientation === 'v' && idx === heroLane) continue;
      options.push({ dir: d, index: idx });
    }
  }

  let added = false;
  const curEnts = [...(level.entrances ?? [])];

  while (curEnts.length < maxEntrances && options.length > 0) {
    const pickIdx = Math.floor(rng() * options.length);
    const pick = options.splice(pickIdx, 1)[0];

    // Check initial entry cells are currently OCCUPIED so car visibly waits in queue until lane clears!
    const ent: ParkingEntrance = {
      id: `ent_${level.id}_${curEnts.length + 1}`,
      dir: pick.dir,
      index: pick.index,
      queue: [
        {
          id: `q_${level.id}_${curEnts.length + 1}`,
          length: 2,
          color: curEnts.length === 0 ? PAL.taxiGold : '#2b8a9e',
          style: curEnts.length === 0 ? 'taxi' : 'van',
          spawnAfterMove: curEnts.length === 0 ? 1 : 2,
        },
      ],
    };

    // Only accept if entry bay starts occupied (natural wait-in-queue feel!)
    const occupied = new Set<string>();
    for (const v of level.vehicles) {
      for (let i = 0; i < v.length; i++) {
        occupied.add(`${v.orientation === 'h' ? v.x + i : v.x},${v.orientation === 'v' ? v.y + i : v.y}`);
      }
    }
    const c0 =
      pick.dir === 'left'
        ? [0, pick.index]
        : pick.dir === 'right'
        ? [level.cols - 1, pick.index]
        : pick.dir === 'up'
        ? [pick.index, 0]
        : [pick.index, level.rows - 1];
    if (!occupied.has(`${c0[0]},${c0[1]}`)) continue;

    const cloned = structuredClone(level);
    cloned.entrances = [...curEnts, ent];
    if (!validateLevel(cloned).valid) continue;
    const res = solveLevelMinMoves(cloned, 14000);
    if (res.solvable) {
      curEnts.push(ent);
      level.entrances = curEnts;
      level.par = res.minMoves;
      added = true;
    }
  }
  return added;
}

function main() {
  const levelsPath = path.resolve(process.cwd(), 'src/game/data/levels.json');
  const rawLevels = JSON.parse(fs.readFileSync(levelsPath, 'utf8')) as LevelDefinition[];
  const teachingLevels = buildTeachingLevels();
  const rng = createRng(20261227);
  const startMs = Date.now();

  const updated: LevelDefinition[] = [];

  for (const base of rawLevels) {
    const id = base.id;

    // 1. Handcrafted teaching levels at 11, 21, 31, 41, 51, 61, 71, 81, 91
    if (teachingLevels[id]) {
      const tLvl = teachingLevels[id];
      const vCheck = validateLevel(tLvl);
      if (!vCheck.valid) {
        throw new Error(`Teaching level ${id} (${tLvl.name}) invalid: ${vCheck.reason}`);
      }
      const res = solveLevelMinMoves(tLvl, 150000);
      if (!res.solvable) {
        throw new Error(`Teaching level ${id} (${tLvl.name}) unsolvable (explored ${res.explored})`);
      }
      tLvl.par = res.minMoves;
      console.log(
        `Teaching Lot ${id} (${tLvl.name}) OK — ${tLvl.cols}x${tLvl.rows}, ${tLvl.vehicles.length} cars, par=${tLvl.par}, explored=${res.explored}, mechanics=${tLvl.mechanics?.join(',')}`
      );
      updated.push(tLvl);
      continue;
    }

    // 2. Preserve base properties & clean old mechanic flags
    const lvl: LevelDefinition = {
      id: base.id,
      name: base.name,
      difficulty: base.difficulty,
      cols: base.cols,
      rows: base.rows,
      exits: structuredClone(base.exits),
      par: base.par,
      vehicles: structuredClone(base.vehicles),
    };
    const mechanics = new Set<MechanicTag>();

    if (id <= 10) {
      mechanics.add('basic');
    } else if (id <= 20) {
      // Long vehicles & narrow passages
      if (tryUpgradeLongVehicle(lvl)) mechanics.add('long_vehicles');
      else mechanics.add('long_vehicles');
    } else if (id <= 30) {
      // Limited exits, blocked & sensor gates (+ bring back long vehicles)
      if (id % 3 === 0 && tryUpgradeLongVehicle(lvl)) mechanics.add('long_vehicles');
      if (tryAddBlockedOrSensorGate(lvl, rng)) mechanics.add('blocked_gates');
    } else if (id <= 40) {
      // Parking queue (+ older mechanics)
      if (tryAddParkingEntrances(lvl, 1, rng)) mechanics.add('parking_queue');
      if (id % 2 === 0 && tryAddBlockedOrSensorGate(lvl, rng)) mechanics.add('blocked_gates');
      if (id % 4 === 0 && tryUpgradeLongVehicle(lvl)) mechanics.add('long_vehicles');
    } else if (id <= 50) {
      // Fixed obstacles & restricted movement zones (+ older mechanics)
      if (tryAddObstaclesAndZone(lvl, rng)) mechanics.add('obstacles');
      if (id % 3 === 0 && tryAddParkingEntrances(lvl, 1, rng)) mechanics.add('parking_queue');
      if (id % 2 === 0 && tryAddBlockedOrSensorGate(lvl, rng)) mechanics.add('blocked_gates');
    } else if (id <= 60) {
      // Moving gates & traffic signals (+ older mechanics)
      if (tryAddTrafficSignal(lvl, rng)) mechanics.add('moving_gates');
      if (id % 2 === 0 && tryAddObstaclesAndZone(lvl, rng)) mechanics.add('obstacles');
      if (id % 3 === 0 && tryAddBlockedOrSensorGate(lvl, rng)) mechanics.add('blocked_gates');
    } else if (id <= 70) {
      // Special vehicles (+ older mechanics)
      if (tryAddSpecialVehicles(lvl, rng)) mechanics.add('special_vehicles');
      if (id % 2 === 0 && tryAddTrafficSignal(lvl, rng)) mechanics.add('moving_gates');
      if (id % 3 === 0 && tryAddObstaclesAndZone(lvl, rng)) mechanics.add('obstacles');
    } else if (id <= 80) {
      // Multiple entrances & changing traffic (+ older mechanics)
      if (tryAddParkingEntrances(lvl, 2, rng)) mechanics.add('multi_entrance');
      if (id % 2 === 0 && tryAddSpecialVehicles(lvl, rng)) mechanics.add('special_vehicles');
      if (id % 3 === 0 && tryAddTrafficSignal(lvl, rng)) mechanics.add('moving_gates');
    } else if (id <= 90) {
      // Combined mechanics
      mechanics.add('combined');
      if (tryUpgradeLongVehicle(lvl)) mechanics.add('long_vehicles');
      if (tryAddObstaclesAndZone(lvl, rng)) mechanics.add('obstacles');
      if (tryAddTrafficSignal(lvl, rng)) mechanics.add('moving_gates');
      if (tryAddSpecialVehicles(lvl, rng)) mechanics.add('special_vehicles');
      if (id % 2 === 0 && tryAddParkingEntrances(lvl, 1, rng)) mechanics.add('parking_queue');
    } else {
      // Extreme multi-step puzzles (92-100)
      mechanics.add('extreme');
      if (tryAddBlockedOrSensorGate(lvl, rng)) mechanics.add('blocked_gates');
      if (tryAddObstaclesAndZone(lvl, rng)) mechanics.add('obstacles');
      if (tryAddTrafficSignal(lvl, rng)) mechanics.add('moving_gates');
      if (tryAddSpecialVehicles(lvl, rng)) mechanics.add('special_vehicles');
      if (id % 2 === 0 && tryAddParkingEntrances(lvl, id === 100 ? 2 : 1, rng)) {
        mechanics.add(id === 100 ? 'multi_entrance' : 'parking_queue');
      }
      if (tryUpgradeLongVehicle(lvl)) mechanics.add('long_vehicles');
    }

    // Re-verify final par cleanly
    lvl.mechanics = Array.from(mechanics);
    const vFinal = validateLevel(lvl);
    if (!vFinal.valid) {
      throw new Error(`Level ${id} invalid after mechanics: ${vFinal.reason}`);
    }
    const finalSolve = solveLevelMinMoves(lvl, 80000);
    if (!finalSolve.solvable) {
      console.warn(`WARN: Level ${id} unsolvable after mechanics, keeping base level.`);
      base.mechanics = Array.from(mechanics);
      updated.push(base);
      continue;
    }
    lvl.par = finalSolve.minMoves;
    updated.push(lvl);

    if (id % 10 === 0 || id === 100) {
      console.log(
        `Processed up to Lot ${id} (par=${lvl.par}, mechanics=${lvl.mechanics.join(',')}, elapsed=${Date.now() - startMs}ms)`
      );
    }
  }

  fs.writeFileSync(levelsPath, JSON.stringify(updated, null, 2) + '\n', 'utf8');
  console.log(`Updated ${updated.length} levels with progressive mechanics in ${Date.now() - startMs}ms`);
}

main();

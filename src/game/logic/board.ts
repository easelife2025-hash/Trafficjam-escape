import {
  BoundaryExit,
  CardinalDir,
  FixedObstacle,
  LevelDefinition,
  MoveRecord,
  ParkingEntrance,
  QueuedVehicleSpec,
  RestrictedZone,
  VehicleState,
} from '../types';

export interface BoardRuleContext {
  obstacles?: FixedObstacle[];
  restrictedZones?: RestrictedZone[];
  moveCount?: number;
  entrances?: ParkingEntrance[];
  queueCursors?: Record<string, number>;
}

export interface ExitGateStatus {
  open: boolean;
  reason: 'open' | 'blocked' | 'locked' | 'red';
  remainingExits: number;
  movesUntilOpen: number;
}

export interface MoveBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  maxSteps: number; // forward steps in v.dir
  maxBackSteps: number; // backward steps opposite v.dir (all vehicles can move both directions)
  canExit: boolean;
  exitDir: CardinalDir | null;
  exitBlockedReason: ExitGateStatus['reason'] | null;
}

export function cloneVehicles(vehicles: VehicleState[]): VehicleState[] {
  return vehicles.map((v) => ({ ...v, exited: Boolean(v.exited) }));
}

export function dirToOrientation(dir: CardinalDir): 'h' | 'v' {
  return dir === 'left' || dir === 'right' ? 'h' : 'v';
}

export function oppositeDir(dir: CardinalDir): CardinalDir {
  switch (dir) {
    case 'left':
      return 'right';
    case 'right':
      return 'left';
    case 'up':
      return 'down';
    case 'down':
      return 'up';
  }
}

export function dirVector(dir: CardinalDir): { dx: number; dy: number } {
  switch (dir) {
    case 'left':
      return { dx: -1, dy: 0 };
    case 'right':
      return { dx: 1, dy: 0 };
    case 'up':
      return { dx: 0, dy: -1 };
    case 'down':
      return { dx: 0, dy: 1 };
  }
}

export function getInwardDir(entranceDir: CardinalDir): CardinalDir {
  return oppositeDir(entranceDir);
}

export function getVehicleLaneIndex(v: Pick<VehicleState, 'x' | 'y' | 'dir'>): number {
  return v.dir === 'left' || v.dir === 'right' ? v.y : v.x;
}

export function findBoundaryExit(
  exits: BoundaryExit[],
  dir: CardinalDir,
  laneIndex: number
): BoundaryExit | undefined {
  return exits.find((ex) => ex.dir === dir && ex.index === laneIndex);
}

export function hasBoundaryExit(
  exits: BoundaryExit[],
  dir: CardinalDir,
  laneIndex: number
): boolean {
  return Boolean(findBoundaryExit(exits, dir, laneIndex));
}

export function countExitedOthers(vehicles: VehicleState[]): number {
  let count = 0;
  for (const v of vehicles) {
    if (v.exited && !v.isTarget) count++;
  }
  return count;
}

export function getExitGateStatus(
  exit: BoundaryExit,
  moveCount = 0,
  exitedOtherCount = 0
): ExitGateStatus {
  if (exit.blocked) {
    return { open: false, reason: 'blocked', remainingExits: 0, movesUntilOpen: -1 };
  }
  if (typeof exit.unlockAfterExits === 'number' && exit.unlockAfterExits > 0) {
    const remaining = exit.unlockAfterExits - exitedOtherCount;
    if (remaining > 0) {
      return { open: false, reason: 'locked', remainingExits: remaining, movesUntilOpen: -1 };
    }
  }
  if (exit.signal && exit.signal.period >= 2) {
    const { period, openSteps, offset } = exit.signal;
    const phase = (((moveCount + offset) % period) + period) % period;
    if (phase >= openSteps) {
      return {
        open: false,
        reason: 'red',
        remainingExits: 0,
        movesUntilOpen: period - phase,
      };
    }
  }
  return { open: true, reason: 'open', remainingExits: 0, movesUntilOpen: 0 };
}

export function isCellAllowedForVehicle(
  v: Pick<VehicleState, 'orientation' | 'length' | 'isTarget'>,
  cx: number,
  cy: number,
  obstacles?: FixedObstacle[],
  restrictedZones?: RestrictedZone[]
): boolean {
  if (obstacles) {
    for (const obs of obstacles) {
      if (obs.x === cx && obs.y === cy) return false;
    }
  }
  if (restrictedZones) {
    for (const zone of restrictedZones) {
      if (zone.x === cx && zone.y === cy) {
        if (zone.allow === 'hero' && !v.isTarget) return false;
        if (zone.allow === 'non-bus' && v.length >= 3) return false;
        if (zone.allow === 'h' && v.orientation !== 'h') return false;
        if (zone.allow === 'v' && v.orientation !== 'v') return false;
      }
    }
  }
  return true;
}

export function getOccupiedCells(
  vehicles: VehicleState[],
  cols: number,
  rows: number,
  excludeId?: string,
  obstacles?: FixedObstacle[]
): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  );

  if (obstacles) {
    for (const obs of obstacles) {
      if (obs.x >= 0 && obs.x < cols && obs.y >= 0 && obs.y < rows) {
        grid[obs.y][obs.x] = '__obs__';
      }
    }
  }

  for (const v of vehicles) {
    if (v.exited || v.id === excludeId) continue;
    for (let i = 0; i < v.length; i++) {
      const cx = v.orientation === 'h' ? v.x + i : v.x;
      const cy = v.orientation === 'v' ? v.y + i : v.y;
      if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
        grid[cy][cx] = v.id;
      }
    }
  }
  return grid;
}

export function initQueueCursors(entrances?: ParkingEntrance[]): Record<string, number> {
  const cursors: Record<string, number> = {};
  if (!entrances) return cursors;
  for (const e of entrances) {
    cursors[e.id] = 0;
  }
  return cursors;
}

export function getRemainingQueuedCount(
  entrances: ParkingEntrance[] | undefined,
  queueCursors: Record<string, number>
): number {
  if (!entrances) return 0;
  let total = 0;
  for (const e of entrances) {
    const idx = queueCursors[e.id] ?? 0;
    total += Math.max(0, e.queue.length - idx);
  }
  return total;
}

export function getEntranceSpawnCoords(
  entrance: ParkingEntrance,
  spec: Pick<QueuedVehicleSpec, 'length'>,
  cols: number,
  rows: number
): { x: number; y: number; dir: CardinalDir; orientation: 'h' | 'v' } {
  const dir = getInwardDir(entrance.dir);
  const orientation = dirToOrientation(dir);
  if (entrance.dir === 'left') {
    return { x: 0, y: entrance.index, dir, orientation };
  }
  if (entrance.dir === 'right') {
    return { x: cols - spec.length, y: entrance.index, dir, orientation };
  }
  if (entrance.dir === 'up') {
    return { x: entrance.index, y: 0, dir, orientation };
  }
  return { x: entrance.index, y: rows - spec.length, dir, orientation };
}

export function processParkingQueues(
  vehicles: VehicleState[],
  entrances: ParkingEntrance[] | undefined,
  queueCursors: Record<string, number>,
  cols: number,
  rows: number,
  moveCount: number,
  obstacles?: FixedObstacle[],
  restrictedZones?: RestrictedZone[]
): {
  vehicles: VehicleState[];
  queueCursors: Record<string, number>;
  spawnedVehicles: VehicleState[];
} {
  if (!entrances || entrances.length === 0) {
    return { vehicles, queueCursors, spawnedVehicles: [] };
  }

  let nextVehicles = vehicles;
  let nextCursors: Record<string, number> | null = null;
  const spawnedVehicles: VehicleState[] = [];
  let grid: (string | null)[][] | null = null;

  for (const entrance of entrances) {
    const cursor = (nextCursors ?? queueCursors)[entrance.id] ?? 0;
    if (cursor >= entrance.queue.length) continue;
    const spec = entrance.queue[cursor];
    if (typeof spec.spawnAfterMove === 'number' && moveCount < spec.spawnAfterMove) continue;

    const coords = getEntranceSpawnCoords(entrance, spec, cols, rows);
    if (!grid) {
      grid = getOccupiedCells(nextVehicles, cols, rows, undefined, obstacles);
    }

    let clear = true;
    for (let i = 0; i < spec.length; i++) {
      const cx = coords.orientation === 'h' ? coords.x + i : coords.x;
      const cy = coords.orientation === 'v' ? coords.y + i : coords.y;
      if (cx < 0 || cx >= cols || cy < 0 || cy >= rows || grid[cy][cx] !== null) {
        clear = false;
        break;
      }
      if (
        !isCellAllowedForVehicle(
          { orientation: coords.orientation, length: spec.length, isTarget: false },
          cx,
          cy,
          obstacles,
          restrictedZones
        )
      ) {
        clear = false;
        break;
      }
    }

    if (clear) {
      const spawned: VehicleState = {
        id: spec.id,
        x: coords.x,
        y: coords.y,
        length: spec.length,
        orientation: coords.orientation,
        dir: coords.dir,
        color: spec.color,
        accentColor: spec.accentColor,
        style: spec.style,
        rule: spec.rule,
        exited: false,
        fromEntranceId: entrance.id,
      };
      if (nextVehicles === vehicles) nextVehicles = [...vehicles];
      nextVehicles.push(spawned);
      spawnedVehicles.push(spawned);
      for (let i = 0; i < spec.length; i++) {
        const cx = coords.orientation === 'h' ? coords.x + i : coords.x;
        const cy = coords.orientation === 'v' ? coords.y + i : coords.y;
        grid[cy][cx] = spawned.id;
      }
      if (!nextCursors) nextCursors = { ...queueCursors };
      nextCursors[entrance.id] = cursor + 1;
    }
  }

  return {
    vehicles: nextVehicles,
    queueCursors: nextCursors ?? queueCursors,
    spawnedVehicles,
  };
}

export interface EntranceWarningStatus {
  hasWaiting: boolean;
  remaining: number;
  nextSpec: QueuedVehicleSpec | null;
  spawnX: number;
  spawnY: number;
  orientation: 'h' | 'v';
  inwardDir: CardinalDir;
  bayClear: boolean;
  moveReady: boolean;
  movesUntilReady: number;
  willSpawnOnNextMove: boolean;
  previewTriggeredBySelected: boolean;
  urgency: 'none' | 'waiting' | 'soon' | 'imminent';
}

export function getEntranceWarningStatus(
  vehicles: VehicleState[],
  entrance: ParkingEntrance,
  cursor: number,
  cols: number,
  rows: number,
  moveCount: number,
  obstacles?: FixedObstacle[],
  restrictedZones?: RestrictedZone[],
  selectedVehicleId?: string | null
): EntranceWarningStatus {
  const remaining = Math.max(0, entrance.queue.length - cursor);
  if (remaining <= 0) {
    return {
      hasWaiting: false,
      remaining: 0,
      nextSpec: null,
      spawnX: 0,
      spawnY: 0,
      orientation: 'h',
      inwardDir: getInwardDir(entrance.dir),
      bayClear: false,
      moveReady: false,
      movesUntilReady: 0,
      willSpawnOnNextMove: false,
      previewTriggeredBySelected: false,
      urgency: 'none',
    };
  }

  const nextSpec = entrance.queue[cursor];
  const coords = getEntranceSpawnCoords(entrance, nextSpec, cols, rows);
  const grid = getOccupiedCells(vehicles, cols, rows, undefined, obstacles);
  const gridWithoutSelected = selectedVehicleId
    ? getOccupiedCells(vehicles, cols, rows, selectedVehicleId, obstacles)
    : null;

  let bayClear = true;
  let clearWithoutSelected = Boolean(gridWithoutSelected);
  let selectedOccupiesBay = false;

  for (let i = 0; i < nextSpec.length; i++) {
    const cx = coords.orientation === 'h' ? coords.x + i : coords.x;
    const cy = coords.orientation === 'v' ? coords.y + i : coords.y;
    const allowed = isCellAllowedForVehicle(
      { orientation: coords.orientation, length: nextSpec.length, isTarget: false },
      cx,
      cy,
      obstacles,
      restrictedZones
    );
    if (cx < 0 || cx >= cols || cy < 0 || cy >= rows || !allowed) {
      bayClear = false;
      clearWithoutSelected = false;
      break;
    }
    const occ = grid[cy][cx];
    if (occ !== null) {
      bayClear = false;
      if (occ === selectedVehicleId) selectedOccupiesBay = true;
    }
    if (gridWithoutSelected && gridWithoutSelected[cy][cx] !== null) {
      clearWithoutSelected = false;
    }
  }

  const spawnMove = nextSpec.spawnAfterMove ?? 0;
  const movesUntilReady = Math.max(0, spawnMove - moveCount);
  const moveReady = moveCount + 1 >= spawnMove;
  const willSpawnOnNextMove = bayClear && moveReady;
  const previewTriggeredBySelected = Boolean(
    !bayClear && selectedOccupiesBay && clearWithoutSelected && moveReady
  );

  let urgency: EntranceWarningStatus['urgency'] = 'waiting';
  if (willSpawnOnNextMove || previewTriggeredBySelected) {
    urgency = 'imminent';
  } else if (moveReady || (bayClear && movesUntilReady <= 2)) {
    urgency = 'soon';
  }

  return {
    hasWaiting: true,
    remaining,
    nextSpec,
    spawnX: coords.x,
    spawnY: coords.y,
    orientation: coords.orientation,
    inwardDir: coords.dir,
    bayClear,
    moveReady,
    movesUntilReady,
    willSpawnOnNextMove,
    previewTriggeredBySelected,
    urgency,
  };
}

export function validateLevel(level: LevelDefinition): { valid: boolean; reason?: string } {
  const { cols, rows, exits, vehicles, obstacles, restrictedZones, entrances } = level;
  if (cols < 4 || rows < 4) {
    return { valid: false, reason: `Board too small: ${cols}x${rows}` };
  }
  if (!exits || exits.length !== 1) {
    return { valid: false, reason: `Level must define exactly 1 exit (found ${exits?.length ?? 0})` };
  }

  for (const ex of exits) {
    const limit = ex.dir === 'left' || ex.dir === 'right' ? rows : cols;
    if (ex.index < 0 || ex.index >= limit) {
      return {
        valid: false,
        reason: `Exit ${ex.dir}@${ex.index} out of bounds for ${cols}x${rows}`,
      };
    }
    if (ex.signal) {
      if (ex.signal.period < 2 || ex.signal.openSteps < 1 || ex.signal.openSteps >= ex.signal.period) {
        return {
          valid: false,
          reason: `Invalid signal on exit ${ex.dir}@${ex.index}`,
        };
      }
    }
  }

  const obsKeys = new Set<string>();
  if (obstacles) {
    for (const obs of obstacles) {
      if (obs.x < 0 || obs.x >= cols || obs.y < 0 || obs.y >= rows) {
        return { valid: false, reason: `Obstacle out of bounds at (${obs.x}, ${obs.y})` };
      }
      const key = `${obs.x},${obs.y}`;
      if (obsKeys.has(key)) {
        return { valid: false, reason: `Duplicate obstacle at (${obs.x}, ${obs.y})` };
      }
      obsKeys.add(key);
    }
  }

  if (restrictedZones) {
    for (const z of restrictedZones) {
      if (z.x < 0 || z.x >= cols || z.y < 0 || z.y >= rows) {
        return { valid: false, reason: `Restricted zone out of bounds at (${z.x}, ${z.y})` };
      }
      if (obsKeys.has(`${z.x},${z.y}`)) {
        return { valid: false, reason: `Restricted zone overlaps obstacle at (${z.x}, ${z.y})` };
      }
    }
  }

  const targets = vehicles.filter((v) => v.isTarget);
  if (targets.length !== 1) {
    return { valid: false, reason: `Expected 1 target vehicle, found ${targets.length}` };
  }
  const target = targets[0];
  const targetLane = getVehicleLaneIndex(target);
  const targetExit = findBoundaryExit(exits, target.dir, targetLane);
  if (!targetExit) {
    return {
      valid: false,
      reason: `Target vehicle (${target.dir} on lane ${targetLane}) has no matching boundary exit`,
    };
  }
  if (targetExit.blocked) {
    return { valid: false, reason: 'Target vehicle exit must not be permanently blocked' };
  }

  const ids = new Set<string>();
  const occupied = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null as string | null)
  );
  if (obstacles) {
    for (const obs of obstacles) occupied[obs.y][obs.x] = '__obs__';
  }

  for (const v of vehicles) {
    if (ids.has(v.id)) {
      return { valid: false, reason: `Duplicate vehicle id: ${v.id}` };
    }
    ids.add(v.id);
    if (v.length !== 2 && v.length !== 3 && v.length !== 4) {
      return { valid: false, reason: `Vehicle ${v.id} invalid length ${v.length}` };
    }
    if (dirToOrientation(v.dir) !== v.orientation) {
      return {
        valid: false,
        reason: `Vehicle ${v.id} orientation ${v.orientation} mismatches dir ${v.dir}`,
      };
    }
    for (let i = 0; i < v.length; i++) {
      const cx = v.orientation === 'h' ? v.x + i : v.x;
      const cy = v.orientation === 'v' ? v.y + i : v.y;
      if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) {
        return { valid: false, reason: `Vehicle ${v.id} out of bounds at (${cx}, ${cy})` };
      }
      if (occupied[cy][cx] !== null) {
        return {
          valid: false,
          reason: `Overlap between ${occupied[cy][cx]} and ${v.id} at (${cx}, ${cy})`,
        };
      }
      if (!isCellAllowedForVehicle(v, cx, cy, obstacles, restrictedZones)) {
        return {
          valid: false,
          reason: `Vehicle ${v.id} starts in disallowed zone at (${cx}, ${cy})`,
        };
      }
      occupied[cy][cx] = v.id;
    }
  }

  if (entrances) {
    const entIds = new Set<string>();
    for (const e of entrances) {
      if (entIds.has(e.id)) {
        return { valid: false, reason: `Duplicate entrance id: ${e.id}` };
      }
      entIds.add(e.id);
      const limit = e.dir === 'left' || e.dir === 'right' ? rows : cols;
      if (e.index < 0 || e.index >= limit) {
        return { valid: false, reason: `Entrance ${e.id} out of bounds` };
      }
      for (const spec of e.queue) {
        if (ids.has(spec.id)) {
          return { valid: false, reason: `Duplicate queued vehicle id: ${spec.id}` };
        }
        ids.add(spec.id);
        if (spec.length !== 2 && spec.length !== 3 && spec.length !== 4) {
          return { valid: false, reason: `Queued vehicle ${spec.id} invalid length` };
        }
      }
    }
  }

  // Ensure the player's vehicle starts trapped (cannot exit immediately on move 0)
  const targetBounds = getMoveBounds(vehicles, target.id, cols, rows, exits, {
    obstacles,
    restrictedZones,
    moveCount: 0,
  });
  if (targetBounds.canExit) {
    return { valid: false, reason: 'Target vehicle must start trapped on move 0' };
  }

  return { valid: true };
}

/**
 * Computes movement bounds respecting orientation, vehicle rule (normal, bidirectional, heavy),
 * obstacles, restricted zones, and exit gate states (blocked, unlockAfterExits, traffic signal).
 */
export function getMoveBounds(
  vehicles: VehicleState[],
  vehicleId: string,
  cols: number,
  rows: number,
  exits: BoundaryExit[] = [],
  ctx?: BoardRuleContext
): MoveBounds {
  const v = vehicles.find((item) => item.id === vehicleId);
  if (!v || v.exited) {
    return {
      minX: v?.x ?? 0,
      maxX: v?.x ?? 0,
      minY: v?.y ?? 0,
      maxY: v?.y ?? 0,
      maxSteps: 0,
      maxBackSteps: 0,
      canExit: false,
      exitDir: null,
      exitBlockedReason: null,
    };
  }

  const obstacles = ctx?.obstacles;
  const restrictedZones = ctx?.restrictedZones;
  const moveCount = ctx?.moveCount ?? 0;
  const exitedOthers = countExitedOthers(vehicles);
  const grid = getOccupiedCells(vehicles, cols, rows, vehicleId, obstacles);
  const { dx, dy } = dirVector(v.dir);
  const maxAllowedSteps = Math.max(cols, rows);

  // Forward scan
  let maxSteps = 0;
  let canExit = false;
  let exitBlockedReason: ExitGateStatus['reason'] | null = null;

  while (true) {
    const nextStep = maxSteps + 1;
    const leadX =
      v.dir === 'right'
        ? v.x + v.length - 1 + nextStep
        : v.dir === 'left'
        ? v.x - nextStep
        : v.x;
    const leadY =
      v.dir === 'down'
        ? v.y + v.length - 1 + nextStep
        : v.dir === 'up'
        ? v.y - nextStep
        : v.y;

    if (leadX < 0 || leadX >= cols || leadY < 0 || leadY >= rows) {
      // Only the player's target vehicle can exit through the single exit
      if (v.isTarget) {
        const lane = getVehicleLaneIndex(v);
        const exitDef = findBoundaryExit(exits, v.dir, lane);
        if (exitDef) {
          const status = getExitGateStatus(exitDef, moveCount, exitedOthers);
          if (status.open) {
            canExit = true;
          } else {
            exitBlockedReason = status.reason;
          }
        }
      }
      break;
    }

    if (grid[leadY][leadX] !== null) break;
    if (!isCellAllowedForVehicle(v, leadX, leadY, obstacles, restrictedZones)) break;

    if (nextStep > maxAllowedSteps) break;
    maxSteps = nextStep;
    if (nextStep === maxAllowedSteps) {
      break;
    }
  }

  // Backward scan (all vehicles can move both forward and backward along their axis)
  let maxBackSteps = 0;
  const bdx = -dx;
  const bdy = -dy;
  while (true) {
    const nextStep = maxBackSteps + 1;
    const tailX =
      bdx > 0 ? v.x + v.length - 1 + nextStep : bdx < 0 ? v.x - nextStep : v.x;
    const tailY =
      bdy > 0 ? v.y + v.length - 1 + nextStep : bdy < 0 ? v.y - nextStep : v.y;
    if (tailX < 0 || tailX >= cols || tailY < 0 || tailY >= rows) break;
    if (grid[tailY][tailX] !== null) break;
    if (!isCellAllowedForVehicle(v, tailX, tailY, obstacles, restrictedZones)) break;
    if (nextStep > maxAllowedSteps) break;
    maxBackSteps = nextStep;
    if (nextStep === maxAllowedSteps) break;
  }

  const minX = dx < 0 ? v.x - maxSteps : dx > 0 ? v.x - maxBackSteps : v.x;
  const maxX = dx > 0 ? v.x + maxSteps : dx < 0 ? v.x + maxBackSteps : v.x;
  const minY = dy < 0 ? v.y - maxSteps : dy > 0 ? v.y - maxBackSteps : v.y;
  const maxY = dy > 0 ? v.y + maxSteps : dy < 0 ? v.y + maxBackSteps : v.y;

  return {
    minX,
    maxX,
    minY,
    maxY,
    maxSteps,
    maxBackSteps,
    canExit,
    exitDir: canExit ? v.dir : null,
    exitBlockedReason,
  };
}

export function canMoveVehicleTo(
  vehicles: VehicleState[],
  vehicleId: string,
  targetX: number,
  targetY: number,
  cols: number,
  rows: number,
  exits: BoundaryExit[] = [],
  ctx?: BoardRuleContext
): boolean {
  const vehicle = vehicles.find((v) => v.id === vehicleId);
  if (!vehicle || vehicle.exited) return false;
  if (vehicle.orientation === 'h' && targetY !== vehicle.y) return false;
  if (vehicle.orientation === 'v' && targetX !== vehicle.x) return false;

  const bounds = getMoveBounds(vehicles, vehicleId, cols, rows, exits, ctx);
  return (
    targetX >= bounds.minX &&
    targetX <= bounds.maxX &&
    targetY >= bounds.minY &&
    targetY <= bounds.maxY
  );
}

export function applyMove(
  vehicles: VehicleState[],
  vehicleId: string,
  targetX: number,
  targetY: number,
  cols: number,
  rows: number,
  exits: BoundaryExit[] = [],
  options: { exit?: boolean; ctx?: BoardRuleContext } = {}
): {
  vehicles: VehicleState[];
  record: MoveRecord | null;
  queueCursors?: Record<string, number>;
  spawnedVehicles?: VehicleState[];
} {
  const ctx = options.ctx;
  const vehicle = vehicles.find((v) => v.id === vehicleId);
  if (!vehicle || vehicle.exited) return { vehicles, record: null };

  const bounds = getMoveBounds(vehicles, vehicleId, cols, rows, exits, ctx);
  const nextMoveCount = (ctx?.moveCount ?? 0) + 1;
  const prevCursors = ctx?.queueCursors ? { ...ctx.queueCursors } : undefined;

  const finalize = (
    movedVehicles: VehicleState[],
    baseRecord: MoveRecord
  ) => {
    if (!ctx?.entrances || ctx.entrances.length === 0 || isWinningPosition(movedVehicles)) {
      return {
        vehicles: movedVehicles,
        record: baseRecord,
        queueCursors: ctx?.queueCursors,
        spawnedVehicles: [] as VehicleState[],
      };
    }
    const qRes = processParkingQueues(
      movedVehicles,
      ctx.entrances,
      ctx.queueCursors ?? initQueueCursors(ctx.entrances),
      cols,
      rows,
      nextMoveCount,
      ctx.obstacles,
      ctx.restrictedZones
    );
    const record: MoveRecord =
      qRes.spawnedVehicles.length > 0
        ? {
            ...baseRecord,
            spawnedIds: qRes.spawnedVehicles.map((s) => s.id),
            prevQueueCursors: prevCursors,
          }
        : baseRecord;
    return {
      vehicles: qRes.vehicles,
      record,
      queueCursors: qRes.queueCursors,
      spawnedVehicles: qRes.spawnedVehicles,
    };
  };

  if (options.exit) {
    if (!bounds.canExit || !bounds.exitDir) {
      return { vehicles, record: null };
    }
    const endX =
      vehicle.dir === 'right'
        ? bounds.maxX
        : vehicle.dir === 'left'
        ? bounds.minX
        : vehicle.x;
    const endY =
      vehicle.dir === 'down'
        ? bounds.maxY
        : vehicle.dir === 'up'
        ? bounds.minY
        : vehicle.y;
    const record: MoveRecord = {
      vehicleId,
      fromX: vehicle.x,
      fromY: vehicle.y,
      toX: endX,
      toY: endY,
      exitedOnMove: true,
      exitDir: bounds.exitDir,
    };
    const next = vehicles.map((v) =>
      v.id === vehicleId ? { ...v, x: endX, y: endY, exited: true } : v
    );
    return finalize(next, record);
  }

  if (vehicle.x === targetX && vehicle.y === targetY) {
    return { vehicles, record: null };
  }
  if (!canMoveVehicleTo(vehicles, vehicleId, targetX, targetY, cols, rows, exits, ctx)) {
    return { vehicles, record: null };
  }

  const atExitBoundary =
    bounds.canExit &&
    ((vehicle.dir === 'right' && targetX === bounds.maxX) ||
      (vehicle.dir === 'left' && targetX === bounds.minX) ||
      (vehicle.dir === 'down' && targetY === bounds.maxY) ||
      (vehicle.dir === 'up' && targetY === bounds.minY));

  if (vehicle.isTarget && atExitBoundary) {
    const record: MoveRecord = {
      vehicleId,
      fromX: vehicle.x,
      fromY: vehicle.y,
      toX: targetX,
      toY: targetY,
      exitedOnMove: true,
      exitDir: vehicle.dir,
    };
    const next = vehicles.map((v) =>
      v.id === vehicleId ? { ...v, x: targetX, y: targetY, exited: true } : v
    );
    return finalize(next, record);
  }

  const record: MoveRecord = {
    vehicleId,
    fromX: vehicle.x,
    fromY: vehicle.y,
    toX: targetX,
    toY: targetY,
  };
  const next = vehicles.map((v) =>
    v.id === vehicleId ? { ...v, x: targetX, y: targetY } : v
  );
  return finalize(next, record);
}

export function undoLastMove(
  vehicles: VehicleState[],
  history: MoveRecord[],
  queueCursors?: Record<string, number>
): {
  vehicles: VehicleState[];
  history: MoveRecord[];
  undone: MoveRecord | null;
  queueCursors?: Record<string, number>;
} {
  if (history.length === 0) {
    return { vehicles, history, undone: null, queueCursors };
  }
  const undone = history[history.length - 1];
  const nextHistory = history.slice(0, -1);
  const spawnedSet = undone.spawnedIds ? new Set(undone.spawnedIds) : null;
  const nextVehicles = vehicles
    .filter((v) => !spawnedSet || !spawnedSet.has(v.id))
    .map((v) =>
      v.id === undone.vehicleId
        ? { ...v, x: undone.fromX, y: undone.fromY, exited: false }
        : v
    );
  const nextCursors = undone.prevQueueCursors ? { ...undone.prevQueueCursors } : queueCursors;
  return { vehicles: nextVehicles, history: nextHistory, undone, queueCursors: nextCursors };
}

export function isExitClear(
  vehicles: VehicleState[],
  cols: number,
  rows: number,
  exits: BoundaryExit[],
  ctx?: BoardRuleContext
): boolean {
  const target = vehicles.find((v) => v.isTarget);
  if (!target) return false;
  if (target.exited) return true;
  const bounds = getMoveBounds(vehicles, target.id, cols, rows, exits, ctx);
  return bounds.canExit;
}

export function isWinningPosition(vehicles: VehicleState[]): boolean {
  const target = vehicles.find((v) => v.isTarget);
  return Boolean(target?.exited);
}

export function calculateStars(moves: number, par: number): 1 | 2 | 3 {
  if (moves <= par) return 3;
  if (moves <= Math.ceil(par * 1.4) + 1) return 2;
  return 1;
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

export interface SolveResult {
  solvable: boolean;
  minMoves: number;
  explored: number;
  exitedOtherIds: string[];
  distinctVehiclesMoved: number;
  solutionPath?: { vehicleId: string; x: number; y: number; exit?: boolean }[];
}

/**
 * Exact bucketed A* solver supporting ALL progressive mechanics:
 * - length 2/3/4 vehicles
 * - obstacles & restricted zones (hero, non-bus, h, v)
 * - permanently blocked exits & unlockAfterExits sensor gates
 * - move-synced traffic signal gates (tracks moveCount % lcm(periods))
 * - special vehicle rules (bidirectional shuttles, heavy 1-cell crawl rigs)
 * - deterministic parking entrance queues (FIFO spawning on clear entry cells)
 */
export function solveLevelMinMoves(
  level: LevelDefinition,
  maxStates = 300000,
  includePath = false
): SolveResult {
  const { cols, rows, exits, vehicles, obstacles, restrictedZones, entrances } = level;
  const targetStart = vehicles.find((v) => v.isTarget);
  if (!targetStart) {
    return { solvable: false, minMoves: -1, explored: 0, exitedOtherIds: [], distinctVehiclesMoved: 0 };
  }
  if (targetStart.exited) {
    return {
      solvable: true,
      minMoves: 0,
      explored: 1,
      exitedOtherIds: [],
      distinctVehiclesMoved: 0,
      solutionPath: [],
    };
  }

  const hasDynamicMechanics =
    (obstacles && obstacles.length > 0) ||
    (restrictedZones && restrictedZones.length > 0) ||
    (entrances && entrances.length > 0) ||
    exits.some((e) => (e.unlockAfterExits ?? 0) > 0 || Boolean(e.signal)) ||
    vehicles.some((v) => v.rule && v.rule !== 'normal');

  if (!hasDynamicMechanics) {
    return solveStaticFast(
      { ...level, exits: exits.filter((e) => !e.blocked) },
      maxStates,
      includePath
    );
  }

  // Dynamic solver with packed vehicle array (initial + queued vehicles)
  const allSpecs: {
    id: string;
    length: 2 | 3 | 4;
    orientation: 'h' | 'v';
    dir: CardinalDir;
    isTarget: boolean;
    rule: 'normal' | 'bidirectional' | 'heavy';
    spawnX: number;
    spawnY: number;
    isQueued: boolean;
  }[] = [];

  for (const v of vehicles) {
    allSpecs.push({
      id: v.id,
      length: v.length,
      orientation: v.orientation,
      dir: v.dir,
      isTarget: Boolean(v.isTarget),
      rule: v.rule ?? 'normal',
      spawnX: v.x,
      spawnY: v.y,
      isQueued: false,
    });
  }

  const entranceMeta = (entrances ?? []).map((ent) => {
    const indices: number[] = [];
    const spawnAfterMoves: number[] = [];
    for (const q of ent.queue) {
      const coords = getEntranceSpawnCoords(ent, q, cols, rows);
      indices.push(allSpecs.length);
      spawnAfterMoves.push(q.spawnAfterMove ?? 0);
      allSpecs.push({
        id: q.id,
        length: q.length,
        orientation: coords.orientation,
        dir: coords.dir,
        isTarget: false,
        rule: q.rule ?? 'normal',
        spawnX: coords.x,
        spawnY: coords.y,
        isQueued: true,
      });
    }
    return { indices, spawnAfterMoves };
  });

  const n = allSpecs.length;
  const targetIdx = allSpecs.findIndex((s) => s.isTarget);
  const entCount = entranceMeta.length;

  let signalLcm = 1;
  for (const ex of exits) {
    if (ex.signal && ex.signal.period >= 2) {
      signalLcm = lcm(signalLcm, ex.signal.period);
    }
  }
  const hasSpawnAfterMove = entranceMeta.some((e) => e.spawnAfterMoves.some((m) => m > 0));
  const maxSpawnMove = hasSpawnAfterMove
    ? Math.max(...entranceMeta.flatMap((e) => e.spawnAfterMoves))
    : 0;
  const hasBlockedOrDynamic = exits.some((e) => (e.unlockAfterExits ?? 0) > 0 || Boolean(e.signal));

  const obsGrid = new Uint8Array(cols * rows);
  if (obstacles) {
    for (const o of obstacles) obsGrid[o.y * cols + o.x] = 1;
  }

  const zoneGrid = new Uint8Array(cols * rows); // bitmask: 1=hero, 2=non-bus, 4=h, 8=v
  if (restrictedZones) {
    for (const z of restrictedZones) {
      const bit = z.allow === 'hero' ? 1 : z.allow === 'non-bus' ? 2 : z.allow === 'h' ? 4 : 8;
      zoneGrid[z.y * cols + z.x] |= bit;
    }
  }

  const isAllowedIdx = (i: number, cx: number, cy: number): boolean => {
    const idx = cy * cols + cx;
    if (obsGrid[idx]) return false;
    const z = zoneGrid[idx];
    if (z === 0) return true;
    const spec = allSpecs[i];
    if ((z & 1) && !spec.isTarget) return false;
    if ((z & 2) && spec.length >= 3) return false;
    if ((z & 4) && spec.orientation !== 'h') return false;
    if ((z & 8) && spec.orientation !== 'v') return false;
    return true;
  };

  const exitLookup = exits.map((ex) => ex);
  const findExitForSpec = (i: number): BoundaryExit | undefined => {
    const s = allSpecs[i];
    const lane = s.orientation === 'h' ? s.spawnY : s.spawnX;
    return findBoundaryExit(exitLookup, s.dir, lane);
  };
  const specExits = allSpecs.map((_, i) => findExitForSpec(i));

  // Position codes: 254 = still in queue, 255 = exited
  const startPos = new Uint8Array(n * 2);
  for (let i = 0; i < n; i++) {
    if (allSpecs[i].isQueued) {
      startPos[i * 2] = 254;
      startPos[i * 2 + 1] = 254;
    } else {
      startPos[i * 2] = allSpecs[i].spawnX;
      startPos[i * 2 + 1] = allSpecs[i].spawnY;
    }
  }

  const grid = new Uint8Array(cols * rows);
  const stampGridDynamic = (pos: Uint8Array): void => {
    grid.fill(0);
    for (let k = 0; k < cols * rows; k++) {
      if (obsGrid[k]) grid[k] = 255;
    }
    for (let i = 0; i < n; i++) {
      const vx = pos[i * 2];
      if (vx >= 254) continue;
      const vy = pos[i * 2 + 1];
      const s = allSpecs[i];
      if (s.orientation === 'h') {
        for (let m = 0; m < s.length; m++) grid[vy * cols + vx + m] = i + 1;
      } else {
        for (let m = 0; m < s.length; m++) grid[(vy + m) * cols + vx] = i + 1;
      }
    }
  };

  const countExitedDynamic = (pos: Uint8Array): number => {
    let c = 0;
    for (let i = 0; i < n; i++) {
      if (i !== targetIdx && pos[i * 2] === 255) c++;
    }
    return c;
  };

  const applyQueuesToState = (pos: Uint8Array, nextMove: number): void => {
    if (entCount === 0) return;
    stampGridDynamic(pos);
    for (let e = 0; e < entCount; e++) {
      const meta = entranceMeta[e];
      for (let q = 0; q < meta.indices.length; q++) {
        const vi = meta.indices[q];
        if (pos[vi * 2] === 254) {
          if (nextMove < meta.spawnAfterMoves[q]) break;
          const s = allSpecs[vi];
          let clear = true;
          for (let m = 0; m < s.length; m++) {
            const cx = s.orientation === 'h' ? s.spawnX + m : s.spawnX;
            const cy = s.orientation === 'v' ? s.spawnY + m : s.spawnY;
            if (grid[cy * cols + cx] !== 0 || !isAllowedIdx(vi, cx, cy)) {
              clear = false;
              break;
            }
          }
          if (clear) {
            pos[vi * 2] = s.spawnX;
            pos[vi * 2 + 1] = s.spawnY;
            for (let m = 0; m < s.length; m++) {
              const cx = s.orientation === 'h' ? s.spawnX + m : s.spawnX;
              const cy = s.orientation === 'v' ? s.spawnY + m : s.spawnY;
              grid[cy * cols + cx] = vi + 1;
            }
          }
          break; // FIFO: only check the front waiting vehicle per entrance
        }
      }
    }
  };

  const encodeDynamic = (pos: Uint8Array, moveCount: number): string => {
    let s = '';
    for (let i = 0; i < pos.length; i++) s += String.fromCharCode(pos[i] + 32);
    if (signalLcm > 1) s += `|${moveCount % signalLcm}`;
    if (hasSpawnAfterMove) s += `|${Math.min(moveCount, maxSpawnMove)}`;
    return s;
  };

  const computeHeuristicDynamic = (pos: Uint8Array): number => {
    const tx = pos[targetIdx * 2];
    if (tx === 255) return 0;
    const ty = pos[targetIdx * 2 + 1];
    const tSpec = allSpecs[targetIdx];
    const { dx: tdx, dy: tdy } = dirVector(tSpec.dir);
    let cost = 1;
    const seen = new Set<number>();
    seen.add(targetIdx + 1);

    const chainCost = (bIdx: number, blockCoord: number, sign: -1 | 1): { cost: number; ids: number[] } => {
      const bSpec = allSpecs[bIdx];
      const isH = bSpec.orientation === 'h';
      const bx = pos[bIdx * 2];
      const by = pos[bIdx * 2 + 1];
      const startPosCoord = isH ? bx : by;
      const limit = isH ? cols : rows;
      const endPosCoord = startPosCoord + bSpec.length - 1;
      const shift = sign > 0 ? blockCoord - startPosCoord + 1 : endPosCoord - blockCoord + 1;
      if (shift <= 0) return { cost: 0, ids: [] };

      const targetEdge = sign > 0 ? endPosCoord + shift : startPosCoord - shift;
      if (targetEdge < 0 || targetEdge >= limit) return { cost: Infinity, ids: [] };

      // Check fixed obstacles along the swept path
      for (let d = 1; d <= shift; d++) {
        const cCoord = sign > 0 ? endPosCoord + d : startPosCoord - d;
        const cx = isH ? cCoord : bx;
        const cy = isH ? by : cCoord;
        if (obsGrid[cy * cols + cx] || !isAllowedIdx(bIdx, cx, cy)) return { cost: Infinity, ids: [] };
      }

      // Sum exact self-move + disjoint same-orientation blockers
      let total = 1;
      const neededPush = shift;
      let scan = sign > 0 ? endPosCoord + 1 : startPosCoord - 1;
      let gap = 0;
      const pushedIds: number[] = [];
      while (neededPush > gap && scan >= 0 && scan < limit) {
        const cx = isH ? scan : bx;
        const cy = isH ? by : scan;
        const occ = grid[cy * cols + cx];
        if (occ === 255) return { cost: Infinity, ids: [] };
        if (occ === 0) {
          gap++;
          scan += sign;
          continue;
        }
        const oIdx = occ - 1;
        const oSpec = allSpecs[oIdx];
        if (oSpec.orientation === bSpec.orientation && oSpec.orientation !== tSpec.orientation) {
          const pushNeed = neededPush - gap;
          if (pushNeed > 0 && !seen.has(occ)) {
            pushedIds.push(occ);
            total += 1;
          }
          scan += sign * oSpec.length;
        } else {
          break;
        }
      }
      return { cost: total, ids: pushedIds };
    };

    let step = 1;
    while (true) {
      const lx = tdx > 0 ? tx + tSpec.length - 1 + step : tdx < 0 ? tx - step : tx;
      const ly = tdy > 0 ? ty + tSpec.length - 1 + step : tdy < 0 ? ty - step : ty;
      if (lx < 0 || lx >= cols || ly < 0 || ly >= rows) break;
      const occ = grid[ly * cols + lx];
      if (occ > 0 && occ < 255 && !seen.has(occ)) {
        seen.add(occ);
        const bIdx = occ - 1;
        const bSpec = allSpecs[bIdx];
        if (bSpec.orientation !== tSpec.orientation) {
          const blockCoord = bSpec.orientation === 'h' ? lx : ly;
          const upRes = chainCost(bIdx, blockCoord, -1);
          const dnRes = chainCost(bIdx, blockCoord, 1);
          if (upRes.cost <= dnRes.cost && Number.isFinite(upRes.cost)) {
            cost += upRes.cost;
            for (const pid of upRes.ids) seen.add(pid);
          } else if (Number.isFinite(dnRes.cost)) {
            cost += dnRes.cost;
            for (const pid of dnRes.ids) seen.add(pid);
          } else {
            cost += 1;
          }
      } else {
          cost += 1;
        }
      }
      step++;
    }
    return cost;
  };

  const bestDepth = new Map<string, number>();
  bestDepth.set(encodeDynamic(startPos, 0), 0);

  const states: Uint8Array[] = [startPos];
  const depths: number[] = [0];
  const parents: number[] = [-1];
  const movedIdxs: number[] = [-1];
  const actions: ({ vehicleId: string; x: number; y: number; exit?: boolean } | null)[] = [null];

  stampGridDynamic(startPos);
  const startH = computeHeuristicDynamic(startPos);
  const buckets: number[][] = [];
  const pushBucket = (f: number, idx: number) => {
    while (buckets.length <= f) buckets.push([]);
    buckets[f].push(idx);
  };
  pushBucket(startH, 0);

  let curF = startH;
  let expanded = 0;

  while (curF < buckets.length && states.length < maxStates) {
    const bucket = buckets[curF];
    if (!bucket || bucket.length === 0) {
      curF++;
      continue;
    }

    const nodeIdx = bucket.pop()!;
    const state = states[nodeIdx];
    const depth = depths[nodeIdx];
    const key = encodeDynamic(state, depth);
    if ((bestDepth.get(key) ?? Infinity) < depth) continue;
    expanded++;

    stampGridDynamic(state);
    const exitedOthers = countExitedDynamic(state);

    for (let i = 0; i < n; i++) {
      const vx = state[i * 2];
      if (vx >= 254) continue;
      const vy = state[i * 2 + 1];
      const spec = allSpecs[i];
      const { dx, dy } = dirVector(spec.dir);
      const maxCap = Math.max(cols, rows);
      const exitDef = specExits[i];

      let maxSteps = 0;
      let canExit = false;
      while (true) {
        const nextStep = maxSteps + 1;
        const lx = dx > 0 ? vx + spec.length - 1 + nextStep : dx < 0 ? vx - nextStep : vx;
        const ly = dy > 0 ? vy + spec.length - 1 + nextStep : dy < 0 ? vy - nextStep : vy;
        if (lx < 0 || lx >= cols || ly < 0 || ly >= rows) {
          if (i === targetIdx && exitDef && getExitGateStatus(exitDef, depth, exitedOthers).open) {
            canExit = true;
          }
          break;
        }
        if (grid[ly * cols + lx] !== 0 || !isAllowedIdx(i, lx, ly)) break;
        if (nextStep > maxCap) break;
        maxSteps = nextStep;
        if (nextStep === maxCap) break;
      }

      if (canExit && i === targetIdx) {
        const exitedOtherIds: string[] = [];
        for (let j = 0; j < n; j++) {
          if (j !== targetIdx && state[j * 2] === 255) exitedOtherIds.push(allSpecs[j].id);
        }
        const movedSet = new Set<number>([targetIdx]);
        const path: { vehicleId: string; x: number; y: number; exit?: boolean }[] = [
          { vehicleId: spec.id, x: 0, y: 0, exit: true },
        ];
        let trace = nodeIdx;
        while (trace !== -1) {
          if (movedIdxs[trace] >= 0) movedSet.add(movedIdxs[trace]);
          if (includePath && actions[trace]) path.push(actions[trace]!);
          trace = parents[trace];
        }
        if (includePath) path.reverse();
        return {
          solvable: true,
          minMoves: depth + 1,
          explored: expanded,
          exitedOtherIds,
          distinctVehiclesMoved: movedSet.size,
          solutionPath: includePath ? path : undefined,
        };
      }

      const nextDepth = depth + 1;

      if (canExit) {
        const nextState = state.slice();
        nextState[i * 2] = 255;
        nextState[i * 2 + 1] = 255;
        applyQueuesToState(nextState, nextDepth);
        const nKey = encodeDynamic(nextState, nextDepth);
        if ((bestDepth.get(nKey) ?? Infinity) > nextDepth) {
          bestDepth.set(nKey, nextDepth);
          stampGridDynamic(nextState);
          const h = computeHeuristicDynamic(nextState);
          const newIdx = states.length;
          states.push(nextState);
          depths.push(nextDepth);
          parents.push(nodeIdx);
          movedIdxs.push(i);
          actions.push(includePath ? { vehicleId: spec.id, x: 0, y: 0, exit: true } : null);
          pushBucket(nextDepth + h, newIdx);
        }
        stampGridDynamic(state);
      }

      // Forward moves
      for (let step = 1; step <= maxSteps; step++) {
        if (i === targetIdx && canExit && step === maxSteps) continue;
        const nx = vx + dx * step;
        const ny = vy + dy * step;
        const nextState = state.slice();
        nextState[i * 2] = nx;
        nextState[i * 2 + 1] = ny;
        applyQueuesToState(nextState, nextDepth);
        const nKey = encodeDynamic(nextState, nextDepth);
        if ((bestDepth.get(nKey) ?? Infinity) > nextDepth) {
          bestDepth.set(nKey, nextDepth);
          stampGridDynamic(nextState);
          const h = computeHeuristicDynamic(nextState);
          const newIdx = states.length;
          states.push(nextState);
          depths.push(nextDepth);
          parents.push(nodeIdx);
          movedIdxs.push(i);
          actions.push(includePath ? { vehicleId: spec.id, x: nx, y: ny } : null);
          pushBucket(nextDepth + h, newIdx);
        }
        stampGridDynamic(state);
      }

      // Backward moves (all vehicles can slide forward and backward)
      const bdx = -dx;
      const bdy = -dy;
      let maxBack = 0;
      while (true) {
        const nextStep = maxBack + 1;
        const lx = bdx > 0 ? vx + spec.length - 1 + nextStep : bdx < 0 ? vx - nextStep : vx;
        const ly = bdy > 0 ? vy + spec.length - 1 + nextStep : bdy < 0 ? vy - nextStep : vy;
        if (lx < 0 || lx >= cols || ly < 0 || ly >= rows) break;
        if (grid[ly * cols + lx] !== 0 || !isAllowedIdx(i, lx, ly)) break;
        if (nextStep > maxCap) break;
        maxBack = nextStep;
        if (nextStep === maxCap) break;
      }
      for (let step = 1; step <= maxBack; step++) {
        const nx = vx + bdx * step;
        const ny = vy + bdy * step;
        const nextState = state.slice();
        nextState[i * 2] = nx;
        nextState[i * 2 + 1] = ny;
        applyQueuesToState(nextState, nextDepth);
        const nKey = encodeDynamic(nextState, nextDepth);
        if ((bestDepth.get(nKey) ?? Infinity) > nextDepth) {
          bestDepth.set(nKey, nextDepth);
          stampGridDynamic(nextState);
          const h = computeHeuristicDynamic(nextState);
          const newIdx = states.length;
          states.push(nextState);
          depths.push(nextDepth);
          parents.push(nodeIdx);
          movedIdxs.push(i);
          actions.push(includePath ? { vehicleId: spec.id, x: nx, y: ny } : null);
          pushBucket(nextDepth + h, newIdx);
        }
        stampGridDynamic(state);
      }
    }

    // Also allow waiting on blocked/signal timing only indirectly via moving other cars
    void hasBlockedOrDynamic;
  }

  return {
    solvable: false,
    minMoves: -1,
    explored: expanded,
    exitedOtherIds: [],
    distinctVehiclesMoved: 0,
  };
}

/**
 * High-speed static exact solver for classic directional levels (Levels 1-20 without dynamic mechanics).
 */
function solveStaticFast(
  level: LevelDefinition,
  maxStates: number,
  includePath: boolean
): SolveResult {
  const { cols, rows, exits, vehicles } = level;
  const n = vehicles.length;
  const targetIdx = vehicles.findIndex((v) => v.isTarget);
  if (targetIdx < 0) {
    return { solvable: false, minMoves: -1, explored: 0, exitedOtherIds: [], distinctVehiclesMoved: 0 };
  }

  const lengths = new Int8Array(n);
  const dxArr = new Int8Array(n);
  const dyArr = new Int8Array(n);
  const isHoriz = new Uint8Array(n);
  const canLaneExit = new Uint8Array(n);

  for (let i = 0; i < n; i++) {
    const v = vehicles[i];
    lengths[i] = v.length;
    const { dx, dy } = dirVector(v.dir);
    dxArr[i] = dx;
    dyArr[i] = dy;
    isHoriz[i] = v.orientation === 'h' ? 1 : 0;
    const lane = getVehicleLaneIndex(v);
    if (i === targetIdx && hasBoundaryExit(exits, v.dir, lane)) canLaneExit[i] = 1;
  }

  const startPos = new Uint8Array(n * 2);
  for (let i = 0; i < n; i++) {
    const v = vehicles[i];
    startPos[i * 2] = v.exited ? 255 : v.x;
    startPos[i * 2 + 1] = v.exited ? 255 : v.y;
  }

  const encodePacked = (pos: Uint8Array): string => {
    let s = '';
    for (let i = 0; i < pos.length; i++) s += String.fromCharCode(pos[i] + 32);
    return s;
  };

  const grid = new Uint8Array(cols * rows);
  const seenBlockerStamp = new Int32Array(n + 1);
  const depQueue = new Int16Array(n);
  let stampTick = 1;

  const setVehicleOnGrid = (i: number, vx: number, vy: number, mark: number): void => {
    if (vx === 255) return;
    const len = lengths[i];
    if (isHoriz[i]) {
      const rowOff = vy * cols;
      for (let k = 0; k < len; k++) grid[rowOff + vx + k] = mark;
    } else {
      for (let k = 0; k < len; k++) grid[(vy + k) * cols + vx] = mark;
    }
  };

  const computeHeuristic = (pos: Uint8Array): number => {
    const tx = pos[targetIdx * 2];
    if (tx === 255) return 0;
    const ty = pos[targetIdx * 2 + 1];
    const tlen = lengths[targetIdx];
    const tdx = dxArr[targetIdx];
    const tdy = dyArr[targetIdx];

    stampTick++;
    let blockers = 0;
    let step = 1;
    while (true) {
      const lx = tdx > 0 ? tx + tlen - 1 + step : tdx < 0 ? tx - step : tx;
      const ly = tdy > 0 ? ty + tlen - 1 + step : tdy < 0 ? ty - step : ty;
      if (lx < 0 || lx >= cols || ly < 0 || ly >= rows) break;
      const occ = grid[ly * cols + lx];
      if (occ !== 0 && seenBlockerStamp[occ] !== stampTick) {
        seenBlockerStamp[occ] = stampTick;
        blockers++;
      }
      step++;
    }

    return 1 + blockers;
  };

  const stampGrid = (pos: Uint8Array): void => {
    grid.fill(0);
    for (let i = 0; i < n; i++) setVehicleOnGrid(i, pos[i * 2], pos[i * 2 + 1], i + 1);
  };

  const bestDepth = new Map<string, number>();
  bestDepth.set(encodePacked(startPos), 0);

  const states: Uint8Array[] = [startPos];
  const depths: number[] = [0];
  const parents: number[] = [-1];
  const movedIdxs: number[] = [-1];
  const actions: ({ vehicleId: string; x: number; y: number; exit?: boolean } | null)[] = [null];

  stampGrid(startPos);
  const startF = computeHeuristic(startPos);
  if (startF < 0) {
    return { solvable: false, minMoves: -1, explored: 1, exitedOtherIds: [], distinctVehiclesMoved: 0 };
  }

  const buckets: number[][] = [];
  const pushBucket = (f: number, idx: number) => {
    while (buckets.length <= f) buckets.push([]);
    buckets[f].push(idx);
  };
  pushBucket(startF, 0);

  let curF = startF;
  let expanded = 0;

  while (curF < buckets.length && states.length < maxStates) {
    const bucket = buckets[curF];
    if (!bucket || bucket.length === 0) {
      curF++;
      continue;
    }

    const nodeIdx = bucket.pop()!;
    const state = states[nodeIdx];
    const depth = depths[nodeIdx];
    const key = encodePacked(state);
    if ((bestDepth.get(key) ?? Infinity) < depth) continue;
    expanded++;

    stampGrid(state);

    for (let i = 0; i < n; i++) {
      const vx = state[i * 2];
      if (vx === 255) continue;
      const vy = state[i * 2 + 1];
      const len = lengths[i];
      const dx = dxArr[i];
      const dy = dyArr[i];

      let maxSteps = 0;
      let canExit = false;

      while (true) {
        const nextStep = maxSteps + 1;
        const lx = dx > 0 ? vx + len - 1 + nextStep : dx < 0 ? vx - nextStep : vx;
        const ly = dy > 0 ? vy + len - 1 + nextStep : dy < 0 ? vy - nextStep : vy;
        if (lx < 0 || lx >= cols || ly < 0 || ly >= rows) {
          if (canLaneExit[i]) canExit = true;
          break;
        }
        if (grid[ly * cols + lx] !== 0) break;
        maxSteps = nextStep;
      }

      if (canExit && i === targetIdx) {
        const exitedOtherIds: string[] = [];
        for (let j = 0; j < n; j++) {
          if (j !== targetIdx && state[j * 2] === 255) exitedOtherIds.push(vehicles[j].id);
        }
        const movedSet = new Set<number>([targetIdx]);
        const path: { vehicleId: string; x: number; y: number; exit?: boolean }[] = [
          { vehicleId: vehicles[targetIdx].id, x: 0, y: 0, exit: true },
        ];
        let trace = nodeIdx;
        while (trace !== -1) {
          if (movedIdxs[trace] >= 0) movedSet.add(movedIdxs[trace]);
          if (includePath && actions[trace]) path.push(actions[trace]!);
          trace = parents[trace];
        }
        if (includePath) path.reverse();
        return {
          solvable: true,
          minMoves: depth + 1,
          explored: expanded,
          exitedOtherIds,
          distinctVehiclesMoved: movedSet.size,
          solutionPath: includePath ? path : undefined,
        };
      }

      const nextDepth = depth + 1;

      if (canExit) {
        const nextState = state.slice();
        nextState[i * 2] = 255;
        nextState[i * 2 + 1] = 255;
        const nKey = encodePacked(nextState);
        if ((bestDepth.get(nKey) ?? Infinity) > nextDepth) {
          setVehicleOnGrid(i, vx, vy, 0);
          const h = computeHeuristic(nextState);
          setVehicleOnGrid(i, vx, vy, i + 1);
          if (h >= 0) {
            bestDepth.set(nKey, nextDepth);
            const newIdx = states.length;
            states.push(nextState);
            depths.push(nextDepth);
            parents.push(nodeIdx);
            movedIdxs.push(i);
            actions.push(includePath ? { vehicleId: vehicles[i].id, x: 0, y: 0, exit: true } : null);
            pushBucket(nextDepth + h, newIdx);
          }
        }
      }

      for (let step = 1; step <= maxSteps; step++) {
        if (i === targetIdx && canExit && step === maxSteps) continue;
        const nx = vx + dx * step;
        const ny = vy + dy * step;
        const nextState = state.slice();
        nextState[i * 2] = nx;
        nextState[i * 2 + 1] = ny;
        const nKey = encodePacked(nextState);
        if ((bestDepth.get(nKey) ?? Infinity) > nextDepth) {
          setVehicleOnGrid(i, vx, vy, 0);
          setVehicleOnGrid(i, nx, ny, i + 1);
          const h = computeHeuristic(nextState);
          setVehicleOnGrid(i, nx, ny, 0);
          setVehicleOnGrid(i, vx, vy, i + 1);
          bestDepth.set(nKey, nextDepth);
          const newIdx = states.length;
          states.push(nextState);
          depths.push(nextDepth);
          parents.push(nodeIdx);
          movedIdxs.push(i);
          actions.push(includePath ? { vehicleId: vehicles[i].id, x: nx, y: ny } : null);
          pushBucket(nextDepth + h, newIdx);
        }
      }

      // Backward moves (all vehicles can slide forward and backward)
      const bdx = -dx;
      const bdy = -dy;
      let maxBack = 0;
      while (true) {
        const nextStep = maxBack + 1;
        const lx = bdx > 0 ? vx + len - 1 + nextStep : bdx < 0 ? vx - nextStep : vx;
        const ly = bdy > 0 ? vy + len - 1 + nextStep : bdy < 0 ? vy - nextStep : vy;
        if (lx < 0 || lx >= cols || ly < 0 || ly >= rows) break;
        if (grid[ly * cols + lx] !== 0) break;
        maxBack = nextStep;
      }
      for (let step = 1; step <= maxBack; step++) {
        const nx = vx + bdx * step;
        const ny = vy + bdy * step;
        const nextState = state.slice();
        nextState[i * 2] = nx;
        nextState[i * 2 + 1] = ny;
        const nKey = encodePacked(nextState);
        if ((bestDepth.get(nKey) ?? Infinity) > nextDepth) {
          setVehicleOnGrid(i, vx, vy, 0);
          setVehicleOnGrid(i, nx, ny, i + 1);
          const h = computeHeuristic(nextState);
          setVehicleOnGrid(i, nx, ny, 0);
          setVehicleOnGrid(i, vx, vy, i + 1);
          bestDepth.set(nKey, nextDepth);
          const newIdx = states.length;
          states.push(nextState);
          depths.push(nextDepth);
          parents.push(nodeIdx);
          movedIdxs.push(i);
          actions.push(includePath ? { vehicleId: vehicles[i].id, x: nx, y: ny } : null);
          pushBucket(nextDepth + h, newIdx);
        }
      }
    }
  }

  return {
    solvable: false,
    minMoves: -1,
    explored: expanded,
    exitedOtherIds: [],
    distinctVehiclesMoved: 0,
  };
}

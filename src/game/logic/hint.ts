import { applyMove, isWinningPosition, solveLevelMinMoves } from './board';
import {
  CardinalDir,
  LevelDefinition,
  MoveHint,
  VehicleState,
} from '../types';

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

/**
 * Builds a deterministic state key matching the dynamic solver's state invariants
 * so cached optimal hints remain exact across moves, signals, and delayed queues.
 */
export function buildHintStateKey(
  level: LevelDefinition,
  vehicles: VehicleState[],
  queueCursors: Record<string, number>,
  moveCount: number
): string {
  const active = vehicles
    .filter((v) => !v.exited)
    .map((v) => `${v.id}@${v.x},${v.y}`)
    .sort()
    .join(';');

  const cursors = (level.entrances ?? [])
    .map((ent) => `${ent.id}:${queueCursors[ent.id] ?? 0}`)
    .join(',');

  let sigLcm = 1;
  for (const ex of level.exits) {
    if (ex.signal && ex.signal.period >= 2) {
      sigLcm = lcm(sigLcm, ex.signal.period);
    }
  }
  const sigPhase = sigLcm > 1 ? moveCount % sigLcm : 0;

  let maxRemainingSpawn = 0;
  for (const ent of level.entrances ?? []) {
    const cur = queueCursors[ent.id] ?? 0;
    for (let i = cur; i < ent.queue.length; i++) {
      maxRemainingSpawn = Math.max(maxRemainingSpawn, ent.queue[i].spawnAfterMove ?? 0);
    }
  }
  const spawnPhase = maxRemainingSpawn > 0 ? Math.min(moveCount, maxRemainingSpawn) : 0;
  const exitedOthers = vehicles.filter((v) => !v.isTarget && v.exited).length;

  return `${level.id}|${active}|${cursors}|${sigPhase}|${spawnPhase}|${exitedOthers}`;
}

/**
 * Converts a live board + queue snapshot into a self-contained residual LevelDefinition
 * whose move 0 matches the current game state.
 */
export function buildResidualLevel(
  level: LevelDefinition,
  vehicles: VehicleState[],
  queueCursors: Record<string, number>,
  moveCount: number
): LevelDefinition {
  const activeVehicles: VehicleState[] = vehicles
    .filter((v) => !v.exited)
    .map((v) => ({ ...v, exited: false }));

  const exitedOthers = vehicles.filter((v) => !v.isTarget && v.exited).length;

  const shiftedExits = level.exits.map((ex) => {
    const nextEx = { ...ex };
    if (ex.signal && ex.signal.period >= 2) {
      nextEx.signal = {
        ...ex.signal,
        offset: (((ex.signal.offset + moveCount) % ex.signal.period) + ex.signal.period) % ex.signal.period,
      };
    }
    if (ex.unlockAfterExits !== undefined) {
      nextEx.unlockAfterExits = Math.max(0, ex.unlockAfterExits - exitedOthers);
    }
    return nextEx;
  });

  const shiftedEntrances = (level.entrances ?? [])
    .map((ent) => {
      const cur = queueCursors[ent.id] ?? 0;
      const remaining = ent.queue.slice(cur).map((spec) => ({
        ...spec,
        spawnAfterMove:
          spec.spawnAfterMove !== undefined
            ? Math.max(0, spec.spawnAfterMove - moveCount)
            : undefined,
      }));
      return { ...ent, queue: remaining };
    })
    .filter((ent) => ent.queue.length > 0);

  return {
    ...level,
    vehicles: activeVehicles,
    exits: shiftedExits,
    entrances: shiftedEntrances.length > 0 ? shiftedEntrances : undefined,
  };
}

function exitTargetCoords(
  v: VehicleState,
  cols: number,
  rows: number
): { toX: number; toY: number } {
  if (v.dir === 'right') return { toX: cols - v.length + 1.1, toY: v.y };
  if (v.dir === 'left') return { toX: -1.1, toY: v.y };
  if (v.dir === 'down') return { toX: v.x, toY: rows - v.length + 1.1 };
  return { toX: v.x, toY: -1.1 };
}

function actionToMoveHint(
  action: { vehicleId: string; x: number; y: number; exit?: boolean },
  vehicles: VehicleState[],
  cols: number,
  rows: number
): MoveHint | null {
  const v = vehicles.find((item) => item.id === action.vehicleId && !item.exited);
  if (!v) return null;

  if (action.exit) {
    const { toX, toY } = exitTargetCoords(v, cols, rows);
    return {
      kind: 'exit',
      vehicleId: v.id,
      dir: v.dir,
      fromX: v.x,
      fromY: v.y,
      toX,
      toY,
      shortCue: v.isTarget ? 'Drive red car out' : 'Drive out exit',
    };
  }

  const dx = action.x - v.x;
  const dy = action.y - v.y;
  if (dx === 0 && dy === 0) return null;
  const dir: CardinalDir =
    dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
  const steps = Math.abs(dx) + Math.abs(dy);
  const dirWord =
    dir === 'right'
      ? 'right'
      : dir === 'left'
      ? 'left'
      : dir === 'up'
      ? 'up'
      : 'down';

  return {
    kind: 'move',
    vehicleId: v.id,
    dir,
    fromX: v.x,
    fromY: v.y,
    toX: action.x,
    toY: action.y,
    steps,
    shortCue: v.isTarget
      ? `Slide red car ${steps} ${steps === 1 ? 'cell' : 'cells'} ${dirWord}`
      : `Slide ${steps} ${steps === 1 ? 'cell' : 'cells'} ${dirWord}`,
  };
}

export interface HintResolution {
  hint: MoveHint;
  cachedEntries: Array<[string, MoveHint]>;
}

/**
 * Computes the optimal next move strictly from the live board state (including active
 * signals, obstacles, restricted zones, heavy rigs, and delayed queue spawns) and
 * caches all downstream hints along the optimal path for instant follow-up hints.
 */
export function resolveNextMoveHint(
  level: LevelDefinition,
  vehicles: VehicleState[],
  queueCursors: Record<string, number>,
  moveCount: number,
  maxStates = 180000
): HintResolution {
  if (isWinningPosition(vehicles)) {
    return {
      hint: { kind: 'dead_end', shortCue: 'Lot cleared!' },
      cachedEntries: [],
    };
  }

  const residual = buildResidualLevel(level, vehicles, queueCursors, moveCount);
  const solved = solveLevelMinMoves(residual, maxStates, true);

  if (!solved.solvable || !solved.solutionPath || solved.solutionPath.length === 0) {
    return {
      hint: {
        kind: 'dead_end',
        shortCue:
          !solved.solvable && solved.explored < maxStates
            ? 'Dead end — Undo or Restart'
            : 'No quick path — try Undo',
      },
      cachedEntries: [],
    };
  }

  const cachedEntries: Array<[string, MoveHint]> = [];
  let simVehicles: VehicleState[] = vehicles.map((v) => ({ ...v, exited: Boolean(v.exited) }));
  let simCursors: Record<string, number> = { ...queueCursors };
  let simMoves = moveCount;
  let firstHint: MoveHint | null = null;

  for (const stepAction of solved.solutionPath) {
    const stepHint = actionToMoveHint(stepAction, simVehicles, level.cols, level.rows);
    if (!stepHint) break;
    if (!firstHint) firstHint = stepHint;

    const key = buildHintStateKey(level, simVehicles, simCursors, simMoves);
    cachedEntries.push([key, stepHint]);

    const res = applyMove(
      simVehicles,
      stepAction.vehicleId,
      stepAction.x,
      stepAction.y,
      level.cols,
      level.rows,
      level.exits,
      {
        exit: stepAction.exit,
        ctx: {
          obstacles: level.obstacles,
          restrictedZones: level.restrictedZones,
          entrances: level.entrances,
          queueCursors: simCursors,
          moveCount: simMoves,
        },
      }
    );
    if (!res.record) break;
    simVehicles = res.vehicles;
    simCursors = res.queueCursors ?? simCursors;
    simMoves += 1;
    if (isWinningPosition(simVehicles)) break;
  }

  return {
    hint: firstHint ?? { kind: 'dead_end', shortCue: 'Try Undo or Restart' },
    cachedEntries,
  };
}

export function computeNextMoveHint(
  level: LevelDefinition,
  vehicles: VehicleState[],
  queueCursors: Record<string, number>,
  moveCount: number,
  maxStates = 180000
): MoveHint {
  return resolveNextMoveHint(level, vehicles, queueCursors, moveCount, maxStates).hint;
}

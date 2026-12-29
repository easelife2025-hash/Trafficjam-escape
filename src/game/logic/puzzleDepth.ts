import {
  applyMove,
  dirVector,
  getEntranceSpawnCoords,
  getMoveBounds,
  initQueueCursors,
  isWinningPosition,
  solveLevelMinMoves,
} from './board';
import { LevelDefinition, VehicleState } from '../types';

export interface CandidateMove {
  vehicleId: string;
  x: number;
  y: number;
  exit?: boolean;
}

export interface TrapSample {
  step: number;
  vehicleId: string;
  toX: number;
  toY: number;
  kind: 'dead_end' | 'order_trap';
  penalty: number; // -1 for dead_end, extra moves for order_trap
}

export interface LevelDepthAnalysis {
  levelId: number;
  solvable: boolean;
  minMoves: number;
  explored: number;
  distinctVehiclesMoved: number;
  dependencyHandoffs: number;
  longestDependencyChain: number;
  orderTrapCount: number;
  deadEndMoves: number;
  delayedEffectCount: number;
  hasIntersectingQueue: boolean;
  queueSpawnCountOnPath: number;
  signalPeriod: number;
  thinkingScore: number;
  trapSamples: TrapSample[];
}

function getVehicleCells(v: Pick<VehicleState, 'x' | 'y' | 'length' | 'orientation'>): string[] {
  const cells: string[] = [];
  for (let i = 0; i < v.length; i++) {
    const cx = v.orientation === 'h' ? v.x + i : v.x;
    const cy = v.orientation === 'v' ? v.y + i : v.y;
    cells.push(`${cx},${cy}`);
  }
  return cells;
}

export function getLegalMoves(
  level: LevelDefinition,
  vehicles: VehicleState[],
  queueCursors: Record<string, number>,
  moveCount: number
): CandidateMove[] {
  const ctx = {
    obstacles: level.obstacles,
    restrictedZones: level.restrictedZones,
    entrances: level.entrances,
    queueCursors,
    moveCount,
  };
  const moves: CandidateMove[] = [];
  for (const v of vehicles) {
    if (v.exited) continue;
    const bounds = getMoveBounds(vehicles, v.id, level.cols, level.rows, level.exits, ctx);
    const { dx, dy } = dirVector(v.dir);
    if (v.isTarget && bounds.canExit) {
      moves.push({ vehicleId: v.id, x: 0, y: 0, exit: true });
    }
    for (let s = 1; s <= bounds.maxSteps; s++) {
      if (v.isTarget && bounds.canExit && s === bounds.maxSteps) continue;
      moves.push({ vehicleId: v.id, x: v.x + dx * s, y: v.y + dy * s });
    }
    for (let s = 1; s <= bounds.maxBackSteps; s++) {
      moves.push({ vehicleId: v.id, x: v.x - dx * s, y: v.y - dy * s });
    }
  }
  return moves;
}

export function countDelayedEffects(level: LevelDefinition): {
  delayedQueueCars: number;
  signalPeriod: number;
  delayedEffectCount: number;
} {
  let delayedQueueCars = 0;
  for (const ent of level.entrances ?? []) {
    for (const q of ent.queue) {
      if ((q.spawnAfterMove ?? 0) >= 2) {
        delayedQueueCars++;
      }
    }
  }
  const signalPeriod = Math.max(0, ...level.exits.map((e) => e.signal?.period ?? 0));
  const signalWeight = signalPeriod >= 3 ? signalPeriod - 1 : signalPeriod >= 2 ? 1 : 0;
  return {
    delayedQueueCars,
    signalPeriod,
    delayedEffectCount: delayedQueueCars + signalWeight,
  };
}

export function getEntranceBayCells(level: LevelDefinition): Set<string> {
  const bay = new Set<string>();
  for (const ent of level.entrances ?? []) {
    for (const spec of ent.queue) {
      const coords = getEntranceSpawnCoords(ent, spec, level.cols, level.rows);
      for (let i = 0; i < spec.length; i++) {
        const cx = coords.orientation === 'h' ? coords.x + i : coords.x;
        const cy = coords.orientation === 'v' ? coords.y + i : coords.y;
        bay.add(`${cx},${cy}`);
      }
    }
  }
  return bay;
}

export function computeDependencyChainFromPath(
  level: LevelDefinition,
  solutionPath: CandidateMove[]
): {
  dependencyHandoffs: number;
  longestDependencyChain: number;
  hasIntersectingQueue: boolean;
  queueSpawnCountOnPath: number;
  distinctVehiclesMoved: number;
} {
  if (solutionPath.length === 0) {
    return {
      dependencyHandoffs: 0,
      longestDependencyChain: 0,
      hasIntersectingQueue: false,
      queueSpawnCountOnPath: 0,
      distinctVehiclesMoved: 0,
    };
  }

  let vehicles: VehicleState[] = level.vehicles.map((v) => ({ ...v, exited: Boolean(v.exited) }));
  let queueCursors = initQueueCursors(level.entrances);
  const bayCells = getEntranceBayCells(level);
  const movedSet = new Set<string>();

  interface StepInfo {
    vehicleId: string;
    freed: Set<string>;
    entered: Set<string>;
    spawnedIds: Set<string>;
    isExit: boolean;
  }

  const steps: StepInfo[] = [];
  let hasIntersectingQueue = false;
  let queueSpawnCountOnPath = 0;

  for (let i = 0; i < solutionPath.length; i++) {
    const move = solutionPath[i];
    const beforeVeh = vehicles.find((v) => v.id === move.vehicleId);
    if (!beforeVeh) break;
    movedSet.add(move.vehicleId);

    const beforeCells = new Set(getVehicleCells(beforeVeh));
    const res = applyMove(
      vehicles,
      move.vehicleId,
      move.x,
      move.y,
      level.cols,
      level.rows,
      level.exits,
      {
        exit: move.exit,
        ctx: {
          obstacles: level.obstacles,
          restrictedZones: level.restrictedZones,
          entrances: level.entrances,
          queueCursors,
          moveCount: i,
        },
      }
    );
    if (!res.record) break;

    const afterVeh = res.vehicles.find((v) => v.id === move.vehicleId);
    const afterCells = move.exit || !afterVeh ? new Set<string>() : new Set(getVehicleCells(afterVeh));
    const freed = new Set<string>();
    const entered = new Set<string>();
    for (const c of beforeCells) {
      if (!afterCells.has(c)) freed.add(c);
    }
    for (const c of afterCells) {
      if (!beforeCells.has(c)) entered.add(c);
    }

    if (bayCells.size > 0) {
      for (const c of freed) {
        if (bayCells.has(c)) hasIntersectingQueue = true;
      }
      for (const c of entered) {
        if (bayCells.has(c)) hasIntersectingQueue = true;
      }
    }

    const spawnedIds = new Set<string>();
    for (const sv of res.spawnedVehicles ?? []) {
      spawnedIds.add(sv.id);
      queueSpawnCountOnPath++;
      if (bayCells.size > 0) {
        // Any vehicle occupying cells freed later or entered here links the queue to the core
        for (const c of getVehicleCells(sv)) {
          if (bayCells.has(c)) {
            // Check only true interaction if prior or future step touches the bay
          }
        }
      }
    }

    steps.push({
      vehicleId: move.vehicleId,
      freed,
      entered,
      spawnedIds,
      isExit: Boolean(move.exit),
    });

    vehicles = res.vehicles;
    queueCursors = res.queueCursors ?? queueCursors;
    if (isWinningPosition(vehicles)) break;
  }

  // Also count true spatial intersection with hero exit line
  const hero = level.vehicles.find((v) => v.isTarget);
  if (hero && bayCells.size > 0) {
    for (let cx = 0; cx < level.cols; cx++) {
      for (let cy = 0; cy < level.rows; cy++) {
        const onHeroLane =
          (hero.orientation === 'h' && cy === hero.y) ||
          (hero.orientation === 'v' && cx === hero.x);
        if (onHeroLane && bayCells.has(`${cx},${cy}`)) {
          hasIntersectingQueue = true;
        }
      }
    }
  }

  // Build dependency DAG over steps:
  // A step i depends on latest step j < i that:
  // - freed a cell that i entered (spatial handoff), OR
  // - moved the same vehicle earlier with another move freeing/changing state between j and i, OR
  // - spawned the vehicle moved on step i, OR
  // - for the final exit step, any step that touched the hero lane or spawned on it.
  const dp = new Array<number>(steps.length).fill(1);
  let handoffs = 0;
  const lastFreedBy = new Map<string, number>();
  const spawnedAt = new Map<string, number>();

  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    const parents = new Set<number>();

    for (const c of st.entered) {
      const prevIdx = lastFreedBy.get(c);
      if (typeof prevIdx === 'number' && prevIdx < i) {
        parents.add(prevIdx);
      }
    }

    const spawnStep = spawnedAt.get(st.vehicleId);
    if (typeof spawnStep === 'number' && spawnStep < i) {
      parents.add(spawnStep);
    }

    if (st.isExit) {
      // Hero exit depends on the last non-hero move clearing the lane/signal
      for (let j = i - 1; j >= 0; j--) {
        if (steps[j].vehicleId !== st.vehicleId) {
          parents.add(j);
          break;
        }
      }
    }

    for (const p of parents) {
      if (steps[p].vehicleId !== st.vehicleId) {
        handoffs++;
      }
      if (dp[p] + 1 > dp[i]) {
        dp[i] = dp[p] + 1;
      }
    }

    for (const c of st.freed) {
      lastFreedBy.set(c, i);
    }
    for (const sid of st.spawnedIds) {
      spawnedAt.set(sid, i);
    }
  }

  const longestDependencyChain = dp.length > 0 ? Math.max(...dp) : 0;

  return {
    dependencyHandoffs: handoffs,
    longestDependencyChain,
    hasIntersectingQueue,
    queueSpawnCountOnPath,
    distinctVehiclesMoved: movedSet.size,
  };
}

export interface AnalyzeDepthOptions {
  maxStates?: number;
  probeDepths?: number[];
  maxProbesPerDepth?: number;
  probeMaxStates?: number;
  skipProbes?: boolean;
}

export function analyzeLevelDepth(
  level: LevelDefinition,
  options: AnalyzeDepthOptions = {}
): LevelDepthAnalysis {
  const maxStates = options.maxStates ?? 120000;
  const solved = solveLevelMinMoves(level, maxStates, true);
  const { delayedEffectCount, signalPeriod } = countDelayedEffects(level);

  if (!solved.solvable || !solved.solutionPath) {
    return {
      levelId: level.id,
      solvable: false,
      minMoves: -1,
      explored: solved.explored,
      distinctVehiclesMoved: 0,
      dependencyHandoffs: 0,
      longestDependencyChain: 0,
      orderTrapCount: 0,
      deadEndMoves: 0,
      delayedEffectCount,
      hasIntersectingQueue: false,
      queueSpawnCountOnPath: 0,
      signalPeriod,
      thinkingScore: 0,
      trapSamples: [],
    };
  }

  const dep = computeDependencyChainFromPath(level, solved.solutionPath);

  let orderTrapCount = 0;
  let deadEndMoves = 0;
  const trapSamples: TrapSample[] = [];

  if (!options.skipProbes) {
    const probeDepths = new Set(options.probeDepths ?? [0, 1]);
    const maxProbesPerDepth = options.maxProbesPerDepth ?? 10;
    const probeMaxStates = options.probeMaxStates ?? 40000;

    let vehicles: VehicleState[] = level.vehicles.map((v) => ({ ...v, exited: Boolean(v.exited) }));
    let queueCursors = initQueueCursors(level.entrances);

    for (let step = 0; step < solved.solutionPath.length; step++) {
      const optMove = solved.solutionPath[step];
      const optRemaining = solved.minMoves - step;

      if (probeDepths.has(step)) {
        const candidates = getLegalMoves(level, vehicles, queueCursors, step);
        const offPath = candidates.filter(
          (m) =>
            !(
              m.vehicleId === optMove.vehicleId &&
              m.x === optMove.x &&
              m.y === optMove.y &&
              Boolean(m.exit) === Boolean(optMove.exit)
            )
        );
        // Prioritize moves near hero/entrance or long-distance slides
        const sample = offPath.slice(0, maxProbesPerDepth);

        for (const m of sample) {
          const moved = applyMove(
            vehicles,
            m.vehicleId,
            m.x,
            m.y,
            level.cols,
            level.rows,
            level.exits,
            {
              exit: m.exit,
              ctx: {
                obstacles: level.obstacles,
                restrictedZones: level.restrictedZones,
                entrances: level.entrances,
                queueCursors,
                moveCount: step,
              },
            }
          );
          if (!moved.record) continue;
          if (isWinningPosition(moved.vehicles)) continue;

          // Build residual level reflecting remaining queues and adjusted move offsets
          const nextMoveCount = step + 1;
          const shiftedExits = level.exits.map((ex) =>
            ex.signal
              ? {
                  ...ex,
                  signal: {
                    ...ex.signal,
                    offset: (ex.signal.offset + nextMoveCount) % ex.signal.period,
                  },
                }
              : ex
          );
          const shiftedEntrances = (level.entrances ?? []).map((ent) => {
            const cur = moved.queueCursors?.[ent.id] ?? queueCursors[ent.id] ?? 0;
            const remainingQueue = ent.queue.slice(cur).map((q) => ({
              ...q,
              spawnAfterMove: Math.max(0, (q.spawnAfterMove ?? 0) - nextMoveCount),
            }));
            return { ...ent, queue: remainingQueue };
          });

          const subLevel: LevelDefinition = {
            ...level,
            vehicles: moved.vehicles,
            exits: shiftedExits,
            entrances: shiftedEntrances.length > 0 ? shiftedEntrances : undefined,
          };

          const subSolved = solveLevelMinMoves(subLevel, probeMaxStates, false);
          if (!subSolved.solvable && subSolved.explored < probeMaxStates) {
            deadEndMoves++;
            if (trapSamples.length < 5) {
              trapSamples.push({
                step,
                vehicleId: m.vehicleId,
                toX: m.x,
                toY: m.y,
                kind: 'dead_end',
                penalty: -1,
              });
            }
          } else if (subSolved.solvable) {
            const totalAfterMove = 1 + subSolved.minMoves;
            const penalty = totalAfterMove - optRemaining;
            if (penalty >= 2) {
              orderTrapCount++;
              if (trapSamples.length < 5) {
                trapSamples.push({
                  step,
                  vehicleId: m.vehicleId,
                  toX: m.x,
                  toY: m.y,
                  kind: 'order_trap',
                  penalty,
                });
              }
            }
          }
        }
      }

      const advance = applyMove(
        vehicles,
        optMove.vehicleId,
        optMove.x,
        optMove.y,
        level.cols,
        level.rows,
        level.exits,
        {
          exit: optMove.exit,
          ctx: {
            obstacles: level.obstacles,
            restrictedZones: level.restrictedZones,
            entrances: level.entrances,
            queueCursors,
            moveCount: step,
          },
        }
      );
      if (!advance.record) break;
      vehicles = advance.vehicles;
      queueCursors = advance.queueCursors ?? queueCursors;
      if (isWinningPosition(vehicles)) break;
    }
  }

  const thinkingScore =
    Math.round(
      (dep.longestDependencyChain * 4.2 +
        dep.dependencyHandoffs * 3.0 +
        dep.distinctVehiclesMoved * 2.2 +
        orderTrapCount * 4.5 +
        deadEndMoves * 12.0 +
        delayedEffectCount * 4.0 +
        (dep.hasIntersectingQueue ? 6.0 : 0) +
        solved.minMoves * 0.8) *
        100
    ) / 100;

  return {
    levelId: level.id,
    solvable: true,
    minMoves: solved.minMoves,
    explored: solved.explored,
    distinctVehiclesMoved: dep.distinctVehiclesMoved,
    dependencyHandoffs: dep.dependencyHandoffs,
    longestDependencyChain: dep.longestDependencyChain,
    orderTrapCount,
    deadEndMoves,
    delayedEffectCount,
    hasIntersectingQueue: dep.hasIntersectingQueue,
    queueSpawnCountOnPath: dep.queueSpawnCountOnPath,
    signalPeriod,
    thinkingScore,
    trapSamples,
  };
}

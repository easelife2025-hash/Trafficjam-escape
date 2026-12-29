import test from 'node:test';
import assert from 'node:assert/strict';
import { appendExtraLevels, getNextLevelId, LEVELS } from '../data/levels';
import {
  applyMove,
  calculateStars,
  canMoveVehicleTo,
  formatTime,
  getEntranceWarningStatus,
  getMoveBounds,
  getVehicleLaneIndex,
  isExitClear,
  isWinningPosition,
  solveLevelMinMoves,
  undoLastMove,
  validateLevel,
} from './board';
import {
  calculateTimeStars,
  computeLevelComplexity,
  getDifficultyForLevelId,
  getLevelTimeLimitMs,
  getSecondsPerMove,
  getTierProgressionSummaries,
  sortLevelsByDifficulty,
} from './difficulty';
import { markIntroSeen, recordLevelCompletion } from './storage';
import { getMechanicIntroExit, getTutorialHint } from './tutorial';
import {
  INTRO_TOTAL_DURATION_MS,
  sampleIntroTimeline,
  shouldPlayOpeningIntro,
} from './introTimeline';
import {
  computeSlideDurationMs,
  getIndicatorLocalAnchors,
  getTailpipeLocalOffset,
  getVehicleMotionProfile,
  getWheelLocalAnchors,
  sampleMotionEnvelope,
} from './vehicleMotion';

test('all 100 levels are consecutive, unique, have exactly one hero exit, and pass validation', () => {
  assert.equal(LEVELS.length, 100, `Expected 100 consecutive levels, got ${LEVELS.length}`);
  const signatures = new Set<string>();

  for (let i = 0; i < LEVELS.length; i++) {
    const level = LEVELS[i];
    assert.equal(level.id, i + 1, `Expected consecutive level id ${i + 1}, got ${level.id}`);

    // Strictly 1 exit belonging to the player's target car
    assert.equal(level.exits.length, 1, `Level ${level.id} must have exactly 1 exit`);
    const hero = level.vehicles.find((v) => v.isTarget);
    assert.ok(hero, `Level ${level.id} must have a target hero vehicle`);
    assert.equal(level.exits[0].dir, hero.dir, `Level ${level.id} exit dir must match hero`);
    assert.equal(
      level.exits[0].index,
      getVehicleLaneIndex(hero),
      `Level ${level.id} exit lane must match hero lane`
    );

    const result = validateLevel(level);
    assert.equal(result.valid, true, `Level ${level.id} (${level.name}) invalid: ${result.reason}`);

    const vCount = level.vehicles.length;
    if (level.id <= 10) {
      assert.equal(level.difficulty, 'Easy', `Level ${level.id} difficulty`);
      assert.ok(vCount >= 5 && vCount <= 10, `Level ${level.id} expected 5-10 vehicles, got ${vCount}`);
    } else if (level.id <= 25) {
      assert.equal(level.difficulty, 'Medium', `Level ${level.id} difficulty`);
      assert.ok(vCount >= 10 && vCount <= 15, `Level ${level.id} expected 10-15 vehicles, got ${vCount}`);
    } else if (level.id <= 45) {
      assert.equal(level.difficulty, 'Hard', `Level ${level.id} difficulty`);
      assert.ok(vCount >= 15 && vCount <= 20, `Level ${level.id} expected 15-20 vehicles, got ${vCount}`);
    } else if (level.id <= 70) {
      assert.equal(level.difficulty, 'Very Hard', `Level ${level.id} difficulty`);
      assert.ok(vCount >= 18, `Level ${level.id} expected dense >= 18 vehicles, got ${vCount}`);
    } else {
      assert.equal(level.difficulty, 'Extreme', `Level ${level.id} difficulty`);
      assert.ok(vCount >= 19, `Level ${level.id} expected extreme >= 19 vehicles, got ${vCount}`);
    }

    const sig = `${level.cols}x${level.rows}|${level.vehicles
      .map((v) => `${v.isTarget ? 'H' : 'V'}:${v.x},${v.y},${v.length},${v.orientation}`)
      .sort()
      .join(';')}`;
    assert.equal(signatures.has(sig), false, `Duplicate layout found at Level ${level.id}`);
    signatures.add(sig);
  }
});

test('all 100 single-exit levels are solvable with exact par and zero non-target exits', () => {
  for (const level of LEVELS) {
    const solved = solveLevelMinMoves(level, 120000);
    assert.equal(
      solved.solvable,
      true,
      `Level ${level.id} (${level.name}) is unsolvable (explored ${solved.explored})`
    );
    assert.equal(
      solved.minMoves,
      level.par,
      `Level ${level.id} (${level.name}) par mismatch: expected ${solved.minMoves}, got ${level.par}`
    );
    assert.equal(
      solved.exitedOtherIds.length,
      0,
      `Level ${level.id} (${level.name}) must not let non-target cars exit`
    );
    assert.ok(
      solved.distinctVehiclesMoved >= 2,
      `Level ${level.id} expected >= 2 distinct vehicles moved, got ${solved.distinctVehiclesMoved}`
    );
  }
});

test('all vehicles move forward and backward while only the hero vehicle can exit', () => {
  const level = LEVELS[0];
  // Hero faces right at (0,2), blocked by v1 at (2,1..2)
  const heroBounds = getMoveBounds(level.vehicles, 'hero', level.cols, level.rows, level.exits);
  assert.equal(heroBounds.minX, 0);
  assert.equal(heroBounds.maxX, 0);
  assert.equal(heroBounds.canExit, false);

  // v4 faces left at (3,4) len 2 — can slide LEFT to (0,4)!
  const v4Bounds = getMoveBounds(level.vehicles, 'v4', level.cols, level.rows, level.exits);
  assert.equal(v4Bounds.minX, 0);
  assert.equal(v4Bounds.maxX, 3);
  assert.equal(v4Bounds.canExit, false);

  // v6 faces left at (1,0) len 3 — can move BOTH left (forward) to (0,0) AND right (backward) to (3,0)!
  const v6Bounds = getMoveBounds(level.vehicles, 'v6', level.cols, level.rows, level.exits);
  assert.equal(v6Bounds.minX, 0);
  assert.equal(v6Bounds.maxX, 3);
  assert.equal(v6Bounds.maxSteps, 1);
  assert.equal(v6Bounds.maxBackSteps, 2);
  assert.equal(v6Bounds.canExit, false);

  // Non-target car aligned directly with hero exit still cannot exit
  const alignedNonTarget = [
    { id: 'hero', x: 0, y: 2, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#e04632', style: 'hero' as const, isTarget: true },
    { id: 'other', x: 4, y: 2, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#4c8076', style: 'sedan' as const },
  ];
  const otherBounds = getMoveBounds(alignedNonTarget, 'other', 6, 6, [{ dir: 'right', index: 2 }]);
  assert.equal(otherBounds.canExit, false);
});

test('canMoveVehicleTo blocks collisions, diagonal moves, and solid walls while allowing reversing', () => {
  const level = LEVELS[0];
  assert.equal(canMoveVehicleTo(level.vehicles, 'hero', 0, 1, level.cols, level.rows, level.exits), false);
  assert.equal(canMoveVehicleTo(level.vehicles, 'hero', 2, 2, level.cols, level.rows, level.exits), false);

  // Reversing v6 from (1,0) right to (3,0) IS allowed now
  assert.equal(canMoveVehicleTo(level.vehicles, 'v6', 3, 0, level.cols, level.rows, level.exits), true);
  // Colliding with walls rejected
  assert.equal(canMoveVehicleTo(level.vehicles, 'v6', 4, 0, level.cols, level.rows, level.exits), false);
});

test('Level 1 5-move win sequence, undo, and interactive tutorial all work cleanly', () => {
  const level = LEVELS[0];

  const h1 = getTutorialHint(level, level.vehicles, false);
  assert.equal(h1?.stepIndex, 1);
  assert.equal(h1?.vehicleId, 'v4');
  assert.equal(h1?.dir, 'left');
  assert.equal(getTutorialHint(level, level.vehicles, true), null);

  // 1. v4 left (3,4) -> (2,4)
  const s1 = applyMove(level.vehicles, 'v4', 2, 4, level.cols, level.rows, level.exits);
  assert.ok(s1.record);
  const h2 = getTutorialHint(level, s1.vehicles, false);
  assert.equal(h2?.stepIndex, 2);
  assert.equal(h2?.vehicleId, 'v3');

  // 2. v3 down (4,2) -> (4,3)
  const s2 = applyMove(s1.vehicles, 'v3', 4, 3, level.cols, level.rows, level.exits);
  assert.ok(s2.record);
  const h3 = getTutorialHint(level, s2.vehicles, false);
  assert.equal(h3?.stepIndex, 3);
  assert.equal(h3?.vehicleId, 'v6');

  // 3. v6 right (1,0) -> (3,0)
  const s3 = applyMove(s2.vehicles, 'v6', 3, 0, level.cols, level.rows, level.exits);
  assert.ok(s3.record);
  const h4 = getTutorialHint(level, s3.vehicles, false);
  assert.equal(h4?.stepIndex, 4);
  assert.equal(h4?.vehicleId, 'v1');

  // 4. v1 up (2,1) -> (2,0)
  const s4 = applyMove(s3.vehicles, 'v1', 2, 0, level.cols, level.rows, level.exits);
  assert.ok(s4.record);
  assert.equal(isExitClear(s4.vehicles, level.cols, level.rows, level.exits), true);
  const h5 = getTutorialHint(level, s4.vehicles, false);
  assert.equal(h5?.stepIndex, 5);
  assert.equal(h5?.vehicleId, 'hero');
  assert.equal(h5?.action, 'exit');

  // 5. Hero exits East!
  const s5 = applyMove(s4.vehicles, 'hero', 0, 0, level.cols, level.rows, level.exits, { exit: true });
  assert.ok(s5.record);
  assert.equal(isWinningPosition(s5.vehicles), true);

  // Undo reverts win and tutorial step
  const history = [s1.record!, s2.record!, s3.record!, s4.record!, s5.record!];
  const u1 = undoLastMove(s5.vehicles, history);
  assert.equal(isWinningPosition(u1.vehicles), false);
  assert.equal(getTutorialHint(level, u1.vehicles, false)?.stepIndex, 5);

  // Post-tutorial intro exits
  assert.equal(getTutorialHint(LEVELS[1], LEVELS[1].vehicles, false), null);
  assert.equal(getMechanicIntroExit(LEVELS[0]), null);
  assert.equal(getMechanicIntroExit(LEVELS[1]), 'up');
  assert.equal(getMechanicIntroExit(LEVELS[3]), 'down');
  assert.equal(getMechanicIntroExit(LEVELS[5]), 'left');
});

test('star rating and time formatting behave accurately', () => {
  assert.equal(calculateStars(5, 5), 3);
  assert.equal(calculateStars(4, 5), 3);
  assert.equal(calculateStars(7, 5), 2);
  assert.equal(calculateStars(14, 5), 1);
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(59900), '0:59');
  assert.equal(formatTime(75400), '1:15');
});

test('all 9 mechanic teaching levels exist and configure progressive mechanics on single-exit boards', () => {
  const expectedTeachingIds = [11, 21, 31, 41, 51, 61, 71, 81, 91];
  for (const id of expectedTeachingIds) {
    const level = LEVELS.find((l) => l.id === id);
    assert.ok(level, `Missing teaching level ${id}`);
    assert.ok(level.teaching, `Teaching level ${id} missing teaching metadata`);
    assert.equal(level.exits.length, 1, `Teaching level ${id} must have strictly 1 exit`);
  }

  assert.ok(LEVELS[10].vehicles.some((v) => v.length === 4), 'Lot 11 has length-4 bus');
  assert.ok(LEVELS[20].exits[0].signal, 'Lot 21 has signal gate on single exit');
  assert.ok((LEVELS[30].entrances?.length ?? 0) >= 1, 'Lot 31 has parking queue entrance');
  assert.ok(
    (LEVELS[40].obstacles?.length ?? 0) >= 1 || (LEVELS[40].restrictedZones?.length ?? 0) >= 1,
    'Lot 41 has obstacles or restricted zones'
  );
  assert.ok(LEVELS[50].exits[0].signal, 'Lot 51 has signal timing on single exit');
  assert.ok(
    LEVELS.every(
      (lvl) =>
        lvl.vehicles.every((v) => v.rule !== 'heavy') &&
        (lvl.entrances ?? []).every((ent) => ent.queue.every((q) => q.rule !== 'heavy'))
    ),
    'No level or queue may contain 1-step heavy cars'
  );
  assert.ok((LEVELS[70].entrances?.length ?? 0) >= 2, 'Lot 71 has multiple parking entrances');
});

test('signal gate, obstacles, restricted zones, full-slide movement, and parking queues work cleanly', () => {
  const hero = { id: 'hero', x: 3, y: 2, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#e04632', style: 'hero' as const, isTarget: true };
  const signalExits = [{ dir: 'right' as const, index: 2, signal: { period: 3, openSteps: 1, offset: 0 } }];
  assert.equal(getMoveBounds([hero], 'hero', 6, 6, signalExits, { moveCount: 0 }).canExit, true);
  assert.equal(getMoveBounds([hero], 'hero', 6, 6, signalExits, { moveCount: 1 }).canExit, false);
  assert.equal(getMoveBounds([hero], 'hero', 6, 6, signalExits, { moveCount: 3 }).canExit, true);

  // Even a legacy 'heavy' rule slides freely across all open cells (no 1-step cap)
  const suv = { id: 'suv', x: 2, y: 4, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#b07b2b', style: 'suv' as const, rule: 'heavy' as const };
  const suvBounds = getMoveBounds([hero, suv], 'suv', 6, 6, []);
  assert.equal(suvBounds.maxSteps, 2);
  assert.equal(suvBounds.maxBackSteps, 2);
  assert.equal(suvBounds.minX, 0);
  assert.equal(suvBounds.maxX, 4);

  // Obstacles & restricted zones
  const bus = { id: 'bus', x: 0, y: 5, length: 3 as const, orientation: 'h' as const, dir: 'right' as const, color: '#2d6a8e', style: 'bus' as const };
  const ctx = {
    obstacles: [{ x: 4, y: 5, kind: 'pillar' as const }],
    restrictedZones: [{ x: 3, y: 5, allow: 'non-bus' as const }],
  };
  assert.equal(getMoveBounds([hero, bus], 'bus', 6, 6, [], ctx).maxSteps, 0);

  // Parking queue FIFO spawn + Undo rollback
  const entrances = [
    {
      id: 'e1',
      dir: 'left' as const,
      index: 1,
      queue: [{ id: 'q1', length: 2 as const, color: '#2f6d7d', style: 'sedan' as const, spawnAfterMove: 1 }],
    },
  ];
  const blocker = { id: 'blocker', x: 0, y: 1, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#4c8076', style: 'sedan' as const };
  const step1 = applyMove([hero, blocker], 'blocker', 2, 1, 6, 6, [], {
    ctx: { entrances, queueCursors: { e1: 0 }, moveCount: 0 },
  });
  assert.equal(step1.spawnedVehicles?.length, 1);
  assert.ok(step1.vehicles.some((v) => v.id === 'q1' && v.x === 0 && v.y === 1));
  const undone = undoLastMove(step1.vehicles, [step1.record!], step1.queueCursors);
  assert.equal(undone.vehicles.some((v) => v.id === 'q1'), false);
  assert.equal(undone.queueCursors?.e1, 0);
});

test('queue pre-entry warnings predict arrivals and progression stays strictly post-Lot-30', () => {
  // Zero incoming queues before Lot 31 (basic mechanics first)
  for (const level of LEVELS.slice(0, 30)) {
    assert.equal(
      level.entrances?.length ?? 0,
      0,
      `Level ${level.id} must not introduce incoming queues before Lot 31`
    );
  }

  // Multi-car FIFO queues progressively appear on Lots 35-40 and later combined levels
  const multiCarLots = LEVELS.filter((l) =>
    (l.entrances ?? []).some((e) => e.queue.length >= 2)
  );
  assert.ok(multiCarLots.length >= 12, `Expected >= 12 multi-car queue lots, got ${multiCarLots.length}`);
  assert.ok(LEVELS[34].entrances?.some((e) => e.queue.length >= 2), 'Lot 35 has multi-car FIFO queue');

  // Verify warning urgency transitions
  const ent = {
    id: 'e1',
    dir: 'left' as const,
    index: 1,
    queue: [
      { id: 'q1', length: 2 as const, color: '#2f6d7d', style: 'sedan' as const, spawnAfterMove: 3 },
    ],
  };
  const hero = { id: 'hero', x: 3, y: 2, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#e04632', style: 'hero' as const, isTarget: true };
  const blocker = { id: 'b1', x: 0, y: 1, length: 2 as const, orientation: 'h' as const, dir: 'right' as const, color: '#4c8076', style: 'sedan' as const };

  // Clear bay, 3 moves left -> 'waiting'
  const wWaiting = getEntranceWarningStatus([hero], ent, 0, 6, 6, 0);
  assert.equal(wWaiting.urgency, 'waiting');
  assert.equal(wWaiting.movesUntilReady, 3);

  // Clear bay, 2 moves left -> 'soon'
  const wSoon = getEntranceWarningStatus([hero], ent, 0, 6, 6, 1);
  assert.equal(wSoon.urgency, 'soon');
  assert.equal(wSoon.movesUntilReady, 2);

  // Clear bay, next move hits spawnAfterMove -> 'imminent'
  const wImm = getEntranceWarningStatus([hero], ent, 0, 6, 6, 2);
  assert.equal(wImm.urgency, 'imminent');
  assert.equal(wImm.willSpawnOnNextMove, true);

  // Blocked bay at moveReady without selecting blocker -> 'soon'
  const wBlocked = getEntranceWarningStatus([hero, blocker], ent, 0, 6, 6, 2, undefined, undefined, 'hero');
  assert.equal(wBlocked.urgency, 'soon');
  assert.equal(wBlocked.previewTriggeredBySelected, false);

  // Selecting blocker when moveReady -> live preview 'imminent'
  const wPreview = getEntranceWarningStatus([hero, blocker], ent, 0, 6, 6, 2, undefined, undefined, 'b1');
  assert.equal(wPreview.urgency, 'imminent');
  assert.equal(wPreview.previewTriggeredBySelected, true);

  // Exhausted cursor -> 'none'
  const wDone = getEntranceWarningStatus([hero], ent, 1, 6, 6, 5);
  assert.equal(wDone.hasWaiting, false);
  assert.equal(wDone.urgency, 'none');
});

test('difficulty system escalates smoothly across all 5 tiers and unlocks next level automatically', () => {
  const summaries = getTierProgressionSummaries(LEVELS);
  assert.equal(summaries.length, 5, 'Expected all 5 difficulty tiers');

  for (let i = 1; i < summaries.length; i++) {
    const prev = summaries[i - 1];
    const curr = summaries[i];
    assert.ok(
      curr.avgScore > prev.avgScore,
      `Expected ${curr.title} avgScore (${curr.avgScore}) > ${prev.title} (${prev.avgScore})`
    );
    assert.ok(
      curr.avgPar > prev.avgPar,
      `Expected ${curr.title} avgPar (${curr.avgPar}) > ${prev.title} (${prev.avgPar})`
    );
    assert.ok(
      curr.avgVehicles > prev.avgVehicles,
      `Expected ${curr.title} avgVehicles (${curr.avgVehicles}) > ${prev.title} (${prev.avgVehicles})`
    );
    assert.ok(
      curr.avgLongVehicles > prev.avgLongVehicles,
      `Expected ${curr.title} avgLongVehicles (${curr.avgLongVehicles}) > ${prev.title} (${prev.avgLongVehicles})`
    );
  }

  // Lots 1–10 preserved verbatim (par 4..6); Lots 11–30 match exact PAR bands;
  // Lots 31–100 use exact full-slide minimum PARs after removing 1-step heavy cars.
  assert.ok(summaries[0].minPar >= 4 && summaries[0].maxPar <= 6, `Easy PAR range ${summaries[0].minPar}..${summaries[0].maxPar}`);
  const expectedBands: [number, number, number, number][] = [
    [11, 20, 15, 20],
    [21, 30, 19, 24],
    [31, 100, 15, 50],
  ];
  for (const [lo, hi, minP, maxP] of expectedBands) {
    for (let id = lo; id <= hi; id++) {
      const level = LEVELS[id - 1];
      assert.ok(
        level.par >= minP && level.par <= maxP,
        `Level ${id} (${level.name}) expected PAR ${minP}..${maxP}, got ${level.par}`
      );
    }
  }

  // Extensibility helpers work seamlessly for levels 101+
  assert.equal(getDifficultyForLevelId(105), 'Extreme');
  assert.equal(getNextLevelId(1), 2);
  assert.equal(getNextLevelId(100), null);
  const extended = appendExtraLevels([LEVELS[99]]);
  assert.equal(extended.length, 101);
  assert.equal(extended[100].id, 101);
  assert.equal(extended[100].difficulty, 'Extreme');

  // Sorting orders easier puzzles before harder ones
  const unsorted = [LEVELS[99], LEVELS[1], LEVELS[40]];
  const sorted = sortLevelsByDifficulty(unsorted);
  assert.ok(computeLevelComplexity(sorted[0]).score <= computeLevelComplexity(sorted[1]).score);
  assert.ok(computeLevelComplexity(sorted[1]).score <= computeLevelComplexity(sorted[2]).score);

  // Automatic sequential unlock after completing current level
  const initialSave = { unlockedLevelId: 1, levels: {}, muted: false, tutorialCompleted: false };
  const after1 = recordLevelCompletion(initialSave, 1, 5, 3, 12000, 100);
  assert.equal(after1.save.unlockedLevelId, 2);
  assert.equal(after1.save.tutorialCompleted, true);
  const after2 = recordLevelCompletion(after1.save, 2, 4, 3, 9000, 100);
  assert.equal(after2.save.unlockedLevelId, 3);
  const after100 = recordLevelCompletion({ ...after2.save, unlockedLevelId: 100 }, 100, 9, 3, 30000, 100);
  assert.equal(after100.save.unlockedLevelId, 100);
});

test('vehicle motion profiles scale speed by vehicle class, curve accel/brake smoothly, and align anchors by direction', () => {
  const coupe = getVehicleMotionProfile('coupe', 2);
  const sedan = getVehicleMotionProfile('sedan', 2);
  const van = getVehicleMotionProfile('van', 3);
  const bus = getVehicleMotionProfile('bus', 4);
  const suv = getVehicleMotionProfile('suv', 2);

  // Cars are nimbler than vans and buses
  assert.ok(coupe.baseSpeedCellsPerSec > sedan.baseSpeedCellsPerSec);
  assert.ok(sedan.baseSpeedCellsPerSec > van.baseSpeedCellsPerSec);
  assert.ok(van.baseSpeedCellsPerSec > bus.baseSpeedCellsPerSec);
  assert.ok(suv.baseSpeedCellsPerSec > bus.baseSpeedCellsPerSec);

  assert.ok(computeSlideDurationMs(2, coupe) < computeSlideDurationMs(2, sedan));
  assert.ok(computeSlideDurationMs(2, sedan) < computeSlideDurationMs(2, van));
  assert.ok(computeSlideDurationMs(2, van) < computeSlideDurationMs(2, bus));

  // Motion envelope starts at 0, stays monotonic, peaks velocity mid-travel, and brakes with negative pitch -> positive dive
  const start = sampleMotionEnvelope(0, sedan);
  const launch = sampleMotionEnvelope(0.14, sedan);
  const cruise = sampleMotionEnvelope(0.45, sedan);
  const brake = sampleMotionEnvelope(0.8, sedan);
  const end = sampleMotionEnvelope(1, sedan);

  assert.equal(start.posT, 0);
  assert.equal(end.posT, 1);
  assert.ok(launch.posT > 0 && launch.posT < cruise.posT);
  assert.ok(cruise.posT < brake.posT && brake.posT < 1);
  assert.ok(launch.pitchNorm < 0, 'Launch should squat rear suspension');
  assert.ok(brake.isBraking && brake.brakeIntensity > 0.5, 'Braking phase illuminates brake lights');
  assert.ok(brake.pitchNorm > 0, 'Braking should pitch suspension forward');
  assert.equal(end.isBraking, false);

  // Wheel anchors match axle count (4 wheels for len 2/3, 6 wheels for len 4 articulated coach)
  assert.equal(getWheelLocalAnchors('right', 2, 72).length, 4);
  assert.equal(getWheelLocalAnchors('up', 3, 72).length, 4);
  assert.equal(getWheelLocalAnchors('down', 4, 72).length, 6);

  // Tailpipe always sits behind the rear edge opposite the facing direction
  assert.ok(getTailpipeLocalOffset('right', 2, 72).x < 0);
  assert.ok(getTailpipeLocalOffset('left', 2, 72).x > 0);
  assert.ok(getTailpipeLocalOffset('down', 2, 72).y < 0);
  assert.ok(getTailpipeLocalOffset('up', 2, 72).y > 0);

  // Turn indicators sit on front & rear corners of the vehicle
  const [indFront, indRear] = getIndicatorLocalAnchors('right', 2, 72, 'left');
  assert.ok(indFront.x > 0 && indRear.x < 0);
  assert.ok(indFront.y < 0 && indRear.y < 0);
});

test('opening character scene plays once on first start, transitions smoothly, and does not replay on later levels', () => {
  assert.equal(shouldPlayOpeningIntro(false, false, 1), true);
  assert.equal(shouldPlayOpeningIntro(true, false, 1), false);
  assert.equal(shouldPlayOpeningIntro(false, true, 1), false);
  assert.equal(shouldPlayOpeningIntro(false, false, 2), false);

  const freshSave = {
    unlockedLevelId: 1,
    levels: {},
    muted: false,
    tutorialCompleted: false,
    introSeen: false,
  };
  const seenSave = markIntroSeen(freshSave);
  assert.equal(seenSave.introSeen, true);
  assert.equal(shouldPlayOpeningIntro(seenSave.introSeen, false, 1), false);

  const beat1 = sampleIntroTimeline(700);
  const beat2 = sampleIntroTimeline(3100);
  const beat3 = sampleIntroTimeline(5300);
  const end = sampleIntroTimeline(INTRO_TOTAL_DURATION_MS);

  assert.equal(beat1.beat, 'establish');
  assert.equal(beat1.done, false);
  assert.equal(beat2.beat, 'closeup');
  assert.ok(beat2.portraitFocus > 0.9, 'Close-up beat highlights trapped driver face');
  assert.ok(beat2.camera.zoom > beat1.camera.zoom, 'Camera zooms in toward driver');
  assert.ok(beat2.driver.browFurrow > 0.5 && beat2.driver.mouthTension > 0.3);
  assert.equal(beat3.beat, 'exit_scan');
  assert.equal(end.beat, 'dissolve');
  assert.equal(end.overlayOpacity, 0);
  assert.equal(end.done, true);

  const reduced = sampleIntroTimeline(1200, true);
  assert.equal(reduced.done, false);
  assert.equal(sampleIntroTimeline(3000, true).done, true);
});

test('time limit equals PAR × seconds per move, reducing smoothly from 6s at Lot 11 to 3s at Lot 100', () => {
  assert.equal(getSecondsPerMove(1), 6);
  assert.equal(getSecondsPerMove(10), 6);
  assert.equal(getSecondsPerMove(11), 6);
  assert.equal(getSecondsPerMove(100), 3);

  for (let id = 12; id <= 100; id++) {
    assert.ok(
      getSecondsPerMove(id) < getSecondsPerMove(id - 1),
      `Expected seconds per move to decrease strictly from Lot ${id - 1} to ${id}`
    );
  }

  for (const lvl of LEVELS) {
    const expectedMs = Math.round(lvl.par * getSecondsPerMove(lvl.id)) * 1000;
    assert.equal(getLevelTimeLimitMs(lvl.id, lvl.par), expectedMs);
  }

  assert.equal(getLevelTimeLimitMs(1, LEVELS[0].par), LEVELS[0].par * 6 * 1000);
  assert.equal(getLevelTimeLimitMs(100, LEVELS[99].par), LEVELS[99].par * 3 * 1000);

  assert.equal(calculateTimeStars(90000, 180000), 3);
  assert.equal(calculateTimeStars(50000, 180000), 2);
  assert.equal(calculateTimeStars(10000, 180000), 1);
  assert.equal(calculateTimeStars(0, 180000), 1);
});


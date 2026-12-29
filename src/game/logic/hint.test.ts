import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyMove, initQueueCursors, isWinningPosition } from './board';
import { computeNextMoveHint, resolveNextMoveHint } from './hint';
import { LevelDefinition, VehicleState } from '../types';

const LEVELS: LevelDefinition[] = JSON.parse(
  fs.readFileSync(new URL('../data/levels.json', import.meta.url), 'utf8')
);

test('computeNextMoveHint solves Level 1 step-by-step from any live state to victory', () => {
  const lvl = LEVELS[0];
  let vehicles: VehicleState[] = lvl.vehicles.map((v) => ({ ...v, exited: false }));
  let cursors = initQueueCursors(lvl.entrances);
  let moves = 0;

  while (!isWinningPosition(vehicles) && moves < 10) {
    const hint = computeNextMoveHint(lvl, vehicles, cursors, moves);
    assert.ok(hint.kind === 'move' || hint.kind === 'exit');
    assert.ok(hint.vehicleId);
    const res = applyMove(
      vehicles,
      hint.vehicleId!,
      hint.toX ?? 0,
      hint.toY ?? 0,
      lvl.cols,
      lvl.rows,
      lvl.exits,
      { exit: hint.kind === 'exit', ctx: { queueCursors: cursors, moveCount: moves } }
    );
    assert.ok(res.record, `Hint move ${moves} should be legal`);
    vehicles = res.vehicles;
    moves += 1;
  }

  assert.equal(isWinningPosition(vehicles), true);
  assert.equal(moves, lvl.par);
});

test('resolveNextMoveHint handles delayed queue arrivals, signals, and caches full path', () => {
  const lvl95 = LEVELS[94];
  let vehicles: VehicleState[] = lvl95.vehicles.map((v) => ({ ...v, exited: false }));
  let cursors = initQueueCursors(lvl95.entrances);
  const { hint, cachedEntries } = resolveNextMoveHint(lvl95, vehicles, cursors, 0);

  assert.ok(hint.kind === 'move' || hint.kind === 'exit');
  assert.equal(cachedEntries.length, lvl95.par);

  // Follow first 6 cached moves (spanning spawns & signal steps) and confirm every single one is valid
  for (let step = 0; step < 6; step++) {
    const [, stepHint] = cachedEntries[step];
    assert.ok(stepHint.vehicleId);
    const res = applyMove(
      vehicles,
      stepHint.vehicleId!,
      stepHint.toX ?? 0,
      stepHint.toY ?? 0,
      lvl95.cols,
      lvl95.rows,
      lvl95.exits,
      {
        exit: stepHint.kind === 'exit',
        ctx: {
          obstacles: lvl95.obstacles,
          restrictedZones: lvl95.restrictedZones,
          entrances: lvl95.entrances,
          queueCursors: cursors,
          moveCount: step,
        },
      }
    );
    assert.ok(res.record, `Lot 95 hint step ${step} failed`);
    vehicles = res.vehicles;
    cursors = res.queueCursors ?? cursors;
  }
});

test('computeNextMoveHint reports dead_end when a wrong move traps the lot', () => {
  const trapLevel: LevelDefinition = {
    id: 999,
    name: 'Trap Check',
    difficulty: 'Hard',
    cols: 5,
    rows: 2,
    exits: [{ dir: 'right', index: 0 }],
    obstacles: [{ x: 4, y: 0, kind: 'pillar' }],
    par: 3,
    vehicles: [
      { id: 'hero', x: 0, y: 0, length: 2, orientation: 'h', dir: 'right', color: '#e04632', style: 'hero', isTarget: true },
      { id: 'b1', x: 2, y: 0, length: 2, orientation: 'h', dir: 'right', color: '#555e68', style: 'sedan' },
    ],
  };

  // Already blocked by solid pillar in same lane -> dead_end
  const hint = computeNextMoveHint(trapLevel, trapLevel.vehicles, {}, 0);
  assert.equal(hint.kind, 'dead_end');
});

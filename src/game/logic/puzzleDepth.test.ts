import test from 'node:test';
import assert from 'node:assert/strict';
import { LevelDefinition } from '../types';
import { analyzeLevelDepth, countDelayedEffects } from './puzzleDepth';

test('dependency chain analyzer measures sequential vehicle handoffs and chain depth', () => {
  const level: LevelDefinition = {
    id: 901,
    name: 'Chain Test',
    difficulty: 'Easy',
    cols: 6,
    rows: 6,
    exits: [{ dir: 'right', index: 2 }],
    par: 4,
    vehicles: [
      { id: 'hero', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: '#e04632', style: 'hero', isTarget: true },
      { id: 'v1', x: 3, y: 1, length: 2, orientation: 'v', dir: 'down', color: '#4f7390', style: 'sedan' },
      { id: 'v2', x: 2, y: 3, length: 2, orientation: 'h', dir: 'right', color: '#4c8076', style: 'sedan' },
      { id: 'v3', x: 4, y: 3, length: 2, orientation: 'v', dir: 'down', color: '#cf9a36', style: 'sedan' },
    ],
  };

  const depth = analyzeLevelDepth(level, { probeDepths: [0], maxProbesPerDepth: 12 });
  assert.equal(depth.solvable, true);
  assert.ok(depth.distinctVehiclesMoved >= 2);
  assert.ok(depth.longestDependencyChain >= 2);
  assert.ok(depth.thinkingScore > depth.minMoves);
});

test('dead-end analyzer detects true irreversible queue spawn locks and delayed effects', () => {
  // Hero needs v1 to slide down into (2,4..5), EXCEPT clearing entrance bay (0,0..1)
  // triggers a queued car 'trap' that slides into row 0 and locks v2 from clearing v1!
  // Let's craft a crisp deterministic 4x4 trap:
  // hero (0,2)->right len 2. Exit right@2.
  // b1 at (2,1..2) v len 2. Needs to slide UP to (2,0..1) to clear row 2.
  // Wait: if we move b2 away from (0,0..1) on move 0, queue spawns q1 at (0,0..1) blocking b1 from sliding left? No, b1 is vertical.
  // Better: hero (0,2)->right len 2, exit right@2.
  // v1 at (2,1..2) v len 2. Can only go UP if (2,0) clear, DOWN blocked by pillar (2,3).
  // blocker b1 at (2,0..3)? No, h car at (1,0..2) len 2 blocks (2,0).
  // To exit, b1 must slide LEFT to (0,0..1)!
  // Entrance at left@0 with spawnAfterMove: 1 — if you slide b1 RIGHT to (2,0..3), (0,0..1) clears and q1 (len 2) enters permanently blocking b1 from going left, while pillar at (3,0) stops b1 from leaving? Let's place hero exit at right@2 and verify exact dead end!
  const trapLevel: LevelDefinition = {
    id: 902,
    name: 'Irreversible Queue Trap',
    difficulty: 'Hard',
    cols: 5,
    rows: 4,
    exits: [{ dir: 'right', index: 2 }],
    par: 3,
    obstacles: [
      { x: 2, y: 3, kind: 'pillar' },
      { x: 4, y: 0, kind: 'pillar' },
    ],
    entrances: [
      {
        id: 'e1',
        dir: 'left',
        index: 0,
        queue: [
          { id: 'q1', length: 2, color: '#2f6d7d', style: 'sedan', spawnAfterMove: 1 },
        ],
      },
    ],
    vehicles: [
      { id: 'hero', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: '#e04632', style: 'hero', isTarget: true },
      { id: 'v1', x: 2, y: 1, length: 2, orientation: 'v', dir: 'up', color: '#4f7390', style: 'sedan' },
      { id: 'b1', x: 1, y: 0, length: 2, orientation: 'h', dir: 'right', color: '#4c8076', style: 'sedan' },
    ],
  };

  const depth = analyzeLevelDepth(trapLevel, { probeDepths: [0], maxProbesPerDepth: 12, probeMaxStates: 5000 });
  assert.equal(depth.solvable, true, 'Trap level must remain solvable by sliding b1 left first');
  assert.ok(depth.hasIntersectingQueue, 'Queue bay intersects active lane');
  assert.ok(depth.deadEndMoves >= 1, `Expected irreversible dead-end move when moving b1 right early, got ${depth.deadEndMoves}`);
});

test('delayed effect counter weights multi-move signals and delayed queue arrivals', () => {
  const level: LevelDefinition = {
    id: 903,
    name: 'Delay Test',
    difficulty: 'Hard',
    cols: 6,
    rows: 6,
    exits: [{ dir: 'right', index: 2, signal: { period: 4, openSteps: 1, offset: 0 } }],
    par: 5,
    entrances: [
      {
        id: 'e1',
        dir: 'left',
        index: 0,
        queue: [
          { id: 'q1', length: 2, color: '#2f6d7d', style: 'sedan', spawnAfterMove: 3 },
          { id: 'q2', length: 2, color: '#cf9a36', style: 'taxi', spawnAfterMove: 5 },
        ],
      },
    ],
    vehicles: [
      { id: 'hero', x: 0, y: 2, length: 2, orientation: 'h', dir: 'right', color: '#e04632', style: 'hero', isTarget: true },
    ],
  };
  const d = countDelayedEffects(level);
  assert.equal(d.delayedQueueCars, 2);
  assert.equal(d.signalPeriod, 4);
  assert.equal(d.delayedEffectCount, 5);
});

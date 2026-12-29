import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from '../data/levels';
import {
  getCanonicalLayoutOnlySignature,
  getCanonicalPatternSignature,
  getMaxPatternOverlap,
  getMaxShapeOverlap,
  transformVehiclesD4,
} from './symmetry';

test('getCanonicalPatternSignature matches rotated and mirrored copies of the same puzzle', () => {
  const base = LEVELS[0];
  const baseSig = getCanonicalPatternSignature(base);

  for (let rot = 0; rot < 4; rot++) {
    for (const flip of [false, true]) {
      const t = transformVehiclesD4(base.vehicles, base.cols, base.rows, rot as 0 | 1 | 2 | 3, flip);
      const transformed = {
        cols: t.cols,
        rows: t.rows,
        vehicles: t.rects.map((r, i) => ({
          id: `v${i}`,
          x: r.x,
          y: r.y,
          length: Math.max(r.w, r.h) as 2 | 3 | 4,
          orientation: (r.w > r.h ? 'h' : 'v') as 'h' | 'v',
          dir: (r.isTarget ? (t.heroDir ?? 'right') : r.w > r.h ? 'right' : 'down') as
            | 'left'
            | 'right'
            | 'up'
            | 'down',
          color: '#4f7390',
          style: 'sedan' as const,
          isTarget: r.isTarget,
        })),
      };
      assert.equal(getCanonicalPatternSignature(transformed), baseSig);
      assert.equal(getMaxPatternOverlap(base, transformed), 1);
      assert.equal(getMaxShapeOverlap(base, transformed), 1);
    }
  }
});

test('all 100 levels have unique patterns, distinct POVs, and no near-duplicate layouts under D4 symmetry', () => {
  const exactSigs = new Map<string, number>();
  const layoutSigs = new Map<string, number>();

  for (const lvl of LEVELS) {
    const exactSig = getCanonicalPatternSignature(lvl);
    assert.equal(
      exactSigs.has(exactSig),
      false,
      `Level ${lvl.id} repeats rotated/mirrored pattern of Level ${exactSigs.get(exactSig)}`
    );
    exactSigs.set(exactSig, lvl.id);

    const layoutSig = getCanonicalLayoutOnlySignature(lvl.vehicles, lvl.cols, lvl.rows);
    assert.equal(
      layoutSigs.has(layoutSig),
      false,
      `Level ${lvl.id} shares identical layout geometry with Level ${layoutSigs.get(layoutSig)}`
    );
    layoutSigs.set(layoutSig, lvl.id);
  }

  for (let i = 0; i < LEVELS.length; i++) {
    for (let j = i + 1; j < LEVELS.length; j++) {
      const overlap = getMaxShapeOverlap(LEVELS[i], LEVELS[j]);
      assert.ok(
        overlap < 0.6,
        `Levels ${LEVELS[i].id} and ${LEVELS[j].id} are too similar under rotation/flip (overlap=${overlap.toFixed(2)})`
      );
    }
  }
});

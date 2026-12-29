import { CardinalDir, LevelDefinition, VehicleState } from '../types';

export interface TransformedRect {
  x: number;
  y: number;
  w: number;
  h: number;
  isTarget: boolean;
}

function rotateDirCW(dir: CardinalDir): CardinalDir {
  switch (dir) {
    case 'right':
      return 'down';
    case 'down':
      return 'left';
    case 'left':
      return 'up';
    case 'up':
      return 'right';
  }
}

function flipDirX(dir: CardinalDir): CardinalDir {
  if (dir === 'left') return 'right';
  if (dir === 'right') return 'left';
  return dir;
}

/**
 * Transforms a vehicle list under one of the 8 dihedral (D4) symmetries:
 * optional horizontal flip followed by `rot * 90°` clockwise rotation.
 */
export function transformVehiclesD4(
  vehicles: readonly Pick<VehicleState, 'x' | 'y' | 'length' | 'orientation' | 'dir' | 'isTarget' | 'exited'>[],
  cols: number,
  rows: number,
  rot: 0 | 1 | 2 | 3,
  flip: boolean
): { cols: number; rows: number; rects: TransformedRect[]; heroDir: CardinalDir | null } {
  let outCols = cols;
  let outRows = rows;
  let heroDir: CardinalDir | null = null;
  const rects: TransformedRect[] = [];

  for (const v of vehicles) {
    if (v.exited) continue;
    let x = v.x;
    let y = v.y;
    let w = v.orientation === 'h' ? v.length : 1;
    let h = v.orientation === 'v' ? v.length : 1;
    let dir: CardinalDir = v.dir;
    let curC = cols;
    let curR = rows;

    if (flip) {
      x = curC - (x + w);
      dir = flipDirX(dir);
    }
    for (let k = 0; k < rot; k++) {
      const nx = curR - (y + h);
      const ny = x;
      const nw = h;
      const nh = w;
      x = nx;
      y = ny;
      w = nw;
      h = nh;
      dir = rotateDirCW(dir);
      const nextC = curR;
      const nextR = curC;
      curC = nextC;
      curR = nextR;
    }
    outCols = curC;
    outRows = curR;
    if (v.isTarget) {
      heroDir = dir;
    }
    rects.push({ x, y, w, h, isTarget: Boolean(v.isTarget) });
  }

  return { cols: outCols, rows: outRows, rects, heroDir };
}

/**
 * Canonical geometry signature invariant under all 8 rotations and reflections (D4).
 * Two levels with the same signature are identical puzzles viewed from a different angle/POV.
 */
export function getCanonicalPatternSignature(
  level: Pick<LevelDefinition, 'cols' | 'rows' | 'vehicles'>
): string {
  const variants: string[] = [];
  for (let rot = 0; rot < 4; rot++) {
    for (const flip of [false, true]) {
      const t = transformVehiclesD4(level.vehicles, level.cols, level.rows, rot as 0 | 1 | 2 | 3, flip);
      const items = t.rects
        .map((r) => `${r.isTarget ? 'H' : 'V'}:${r.x},${r.y},${r.w},${r.h}`)
        .sort();
      variants.push(`${t.cols}x${t.rows}|${t.heroDir ?? 'x'}|${items.join(';')}`);
    }
  }
  variants.sort();
  return variants[0];
}

/**
 * Computes the canonical D4 signature of a vehicle layout ignoring the hero marker and direction,
 * catching rotated copies even if the hero was swapped onto another car.
 */
export function getCanonicalLayoutOnlySignature(
  vehicles: readonly Pick<VehicleState, 'x' | 'y' | 'length' | 'orientation' | 'dir' | 'isTarget' | 'exited'>[],
  cols: number,
  rows: number
): string {
  const variants: string[] = [];
  for (let rot = 0; rot < 4; rot++) {
    for (const flip of [false, true]) {
      const t = transformVehiclesD4(vehicles, cols, rows, rot as 0 | 1 | 2 | 3, flip);
      const items = t.rects
        .map((r) => `${r.x},${r.y},${r.w},${r.h}`)
        .sort();
      variants.push(`${t.cols}x${t.rows}|${items.join(';')}`);
    }
  }
  variants.sort();
  return variants[0];
}

/**
 * Maximum Jaccard overlap of vehicle footprints across all 8 rotations & reflections (D4).
 * 1.0 = exact rotated/mirrored copy; 0.0 = completely distinct placement.
 */
export function getMaxPatternOverlap(
  a: Pick<LevelDefinition, 'cols' | 'rows' | 'vehicles'>,
  b: Pick<LevelDefinition, 'cols' | 'rows' | 'vehicles'>
): number {
  const baseA = new Set(
    a.vehicles
      .filter((v) => !v.exited)
      .map((v) => {
        const w = v.orientation === 'h' ? v.length : 1;
        const h = v.orientation === 'v' ? v.length : 1;
        return `${v.isTarget ? 'H' : 'V'}:${v.x},${v.y},${w},${h}`;
      })
  );
  if (baseA.size === 0) return 0;

  let best = 0;
  for (let rot = 0; rot < 4; rot++) {
    for (const flip of [false, true]) {
      const tB = transformVehiclesD4(b.vehicles, b.cols, b.rows, rot as 0 | 1 | 2 | 3, flip);
      if (tB.cols !== a.cols || tB.rows !== a.rows) continue;
      let inter = 0;
      for (const r of tB.rects) {
        const key = `${r.isTarget ? 'H' : 'V'}:${r.x},${r.y},${r.w},${r.h}`;
        if (baseA.has(key)) inter++;
      }
      const union = baseA.size + tB.rects.length - inter;
      if (union > 0) {
        const jac = inter / union;
        if (jac > best) best = jac;
      }
    }
  }
  return best;
}

/**
 * Checks whether a candidate layout also avoids high orientation-agnostic cell-rect overlap
 * against an existing level across all 8 rotations & reflections.
 */
export function getMaxShapeOverlap(
  a: Pick<LevelDefinition, 'cols' | 'rows' | 'vehicles'>,
  b: Pick<LevelDefinition, 'cols' | 'rows' | 'vehicles'>
): number {
  const baseA = new Set(
    a.vehicles
      .filter((v) => !v.exited)
      .map((v) => {
        const w = v.orientation === 'h' ? v.length : 1;
        const h = v.orientation === 'v' ? v.length : 1;
        return `${v.x},${v.y},${w},${h}`;
      })
  );
  if (baseA.size === 0) return 0;

  let best = 0;
  for (let rot = 0; rot < 4; rot++) {
    for (const flip of [false, true]) {
      const tB = transformVehiclesD4(b.vehicles, b.cols, b.rows, rot as 0 | 1 | 2 | 3, flip);
      if (tB.cols !== a.cols || tB.rows !== a.rows) continue;
      let inter = 0;
      for (const r of tB.rects) {
        if (baseA.has(`${r.x},${r.y},${r.w},${r.h}`)) inter++;
      }
      const union = baseA.size + tB.rects.length - inter;
      if (union > 0) {
        const jac = inter / union;
        if (jac > best) best = jac;
      }
    }
  }
  return best;
}

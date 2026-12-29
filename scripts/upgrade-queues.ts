import fs from 'fs';
import { solveLevelMinMoves, validateLevel } from '../src/game/logic/board';
import { LevelDefinition, VehicleStyle } from '../src/game/types';

const PATH = 'src/game/data/levels.json';
const levels: LevelDefinition[] = JSON.parse(fs.readFileSync(PATH, 'utf8'));

const EXTRA_COLORS = ['#6c5f7b', '#4c8076', '#c96f55', '#3e5d7a', '#6b7b66', '#e2b53e'];
const EXTRA_STYLES: VehicleStyle[] = ['coupe', 'sedan', 'van', 'suv', 'taxi'];

const targets = new Set([35, 36, 37, 38, 39, 40, 76, 77, 78, 79, 80, 81, 87, 91, 93, 95, 97, 99]);

let upgraded = 0;
let skipped = 0;

for (const lvl of levels) {
  if (!targets.has(lvl.id) || !lvl.entrances || lvl.entrances.length === 0) continue;
  const primary = lvl.entrances[0];
  if (primary.queue.length >= 2) continue;

  const existingIds = new Set([
    ...lvl.vehicles.map((v) => v.id),
    ...lvl.entrances.flatMap((e) => e.queue.map((q) => q.id)),
  ]);
  let qNum = 2;
  while (existingIds.has(`q${qNum}`)) qNum++;

  const candidateSpec = {
    id: `q${qNum}`,
    length: 2 as const,
    color: EXTRA_COLORS[lvl.id % EXTRA_COLORS.length],
    style: EXTRA_STYLES[lvl.id % EXTRA_STYLES.length],
    spawnAfterMove: lvl.id <= 40 ? 3 : 4,
  };

  const trial: LevelDefinition = {
    ...lvl,
    entrances: lvl.entrances.map((e, idx) =>
      idx === 0 ? { ...e, queue: [...e.queue, candidateSpec] } : e
    ),
  };

  const vRes = validateLevel(trial);
  if (!vRes.valid) {
    skipped++;
    continue;
  }

  const solved = solveLevelMinMoves(trial, 20000);
  if (!solved.solvable) {
    skipped++;
    continue;
  }

  lvl.entrances = trial.entrances;
  lvl.par = solved.minMoves;
  upgraded++;
  console.log(
    `Upgraded Lot ${lvl.id} (${lvl.name}): ${(lvl.entrances ?? []).map((e) => `${e.id}:${e.queue.length}`).join(', ')}, par=${lvl.par}`
  );
}

fs.writeFileSync(PATH, JSON.stringify(levels, null, 2) + '\n', 'utf8');
console.log(`Done. Upgraded: ${upgraded}, Skipped (kept original solvable): ${skipped}`);

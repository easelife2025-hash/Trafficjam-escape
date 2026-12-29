import { LevelDefinition } from '../types';
import {
  DIFFICULTY_TIERS,
  DifficultyTier,
  getDifficultyForLevelId,
  getTierForLevelId,
} from '../logic/difficulty';
import levelsJson from './levels.json';

export const GRID_SIZE = 6;
export const EXIT_ROW = 2;

export const LEVEL_TIERS: readonly DifficultyTier[] = DIFFICULTY_TIERS;

export const PALETTE = {
  plazaBg: '#dfe4df',
  plazaBgHex: 0xdfe4df,
  sidewalk: '#eceee9',
  sidewalkHex: 0xeceee9,
  curbLight: '#f6f7f3',
  curbShadow: '#b9c0ba',
  asphalt: '#353d46',
  asphaltHex: 0x353d46,
  asphaltDark: '#2c333b',
  laneLine: '#e8e4d8',
  exitStripeAmber: '#e3a52d',
  exitStripeDark: '#23282e',
  foliageDark: '#3f634c',
  foliageMid: '#557e63',
  foliageLight: '#739c7f',
  shadow: 'rgba(18, 24, 30, 0.32)',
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
} as const;

export const LEVELS: LevelDefinition[] = levelsJson as LevelDefinition[];

export function getLevelById(id: number): LevelDefinition {
  return LEVELS.find((lvl) => lvl.id === id) ?? LEVELS[0];
}

export function getNextLevelId(currentId: number): number | null {
  const idx = LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (idx === -1 || idx + 1 >= LEVELS.length) return null;
  return LEVELS[idx + 1].id;
}

export function appendExtraLevels(extra: LevelDefinition[]): LevelDefinition[] {
  const startId = LEVELS.length + 1;
  return [
    ...LEVELS,
    ...extra.map((lvl, i) => ({
      ...lvl,
      id: startId + i,
      difficulty: getDifficultyForLevelId(startId + i),
    })),
  ];
}

export { getTierForLevelId, getDifficultyForLevelId };

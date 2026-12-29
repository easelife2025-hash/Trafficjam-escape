import { DailyCompletionEntry, LevelProgress, SaveData } from '../types';

export type CrazyGamesEnvironment = 'crazygames' | 'local' | 'disabled' | 'unavailable';

export const MIDGAME_AD_COOLDOWN_MS = 120_000;
export const MIN_LEVEL_FOR_MIDGAME_AD = 2;
export const FREE_HINTS_PER_LEVEL = 2;

export interface MidgameAdPolicyInput {
  completedLevelId: number;
  lastAdAtMs: number;
  nowMs: number;
  adBusy: boolean;
  environment: CrazyGamesEnvironment;
  isDailyMode?: boolean;
}

/**
 * Determines whether a natural level transition is eligible for a CrazyGames midgame ad.
 * Keeps Lot 1 onboarding ad-free, enforces a generous cooldown, and skips unavailable environments.
 */
export function shouldShowMidgameAd(input: MidgameAdPolicyInput): boolean {
  if (input.adBusy) return false;
  if (input.environment !== 'crazygames' && input.environment !== 'local') {
    return false;
  }
  if (input.isDailyMode) return false;
  if (input.completedLevelId < MIN_LEVEL_FOR_MIDGAME_AD) return false;
  if (input.lastAdAtMs > 0 && input.nowMs - input.lastAdAtMs < MIDGAME_AD_COOLDOWN_MS) {
    return false;
  }
  return true;
}

export interface GameplayEventTracker {
  setActive: (active: boolean) => 'start' | 'stop' | null;
  isActive: () => boolean;
  reset: () => void;
}

/**
 * Deduplicates consecutive CrazyGames gameplayStart / gameplayStop events
 * so the platform receives strictly paired transitions.
 */
export function createGameplayEventTracker(): GameplayEventTracker {
  let active = false;
  return {
    setActive(next: boolean): 'start' | 'stop' | null {
      if (next === active) return null;
      active = next;
      return next ? 'start' : 'stop';
    },
    isActive(): boolean {
      return active;
    },
    reset(): void {
      active = false;
    },
  };
}

/**
 * Merges local storage progress with CrazyGames cloud save data without losing progress from either side.
 * Local UI preferences (audio/timer/selected skin) remain authoritative when local data exists.
 */
export function mergeSaveData(local: SaveData, cloud: SaveData | null): SaveData {
  if (!cloud) return local;

  const mergedLevels: Record<number, LevelProgress> = {};
  const levelKeys = new Set([
    ...Object.keys(local.levels ?? {}),
    ...Object.keys(cloud.levels ?? {}),
  ]);

  for (const key of levelKeys) {
    const id = Number(key);
    if (!Number.isFinite(id) || id < 1) continue;
    const a = local.levels?.[id];
    const b = cloud.levels?.[id];
    if (a && b) {
      mergedLevels[id] = {
        bestMoves: Math.min(a.bestMoves, b.bestMoves),
        stars: Math.max(a.stars, b.stars) as 1 | 2 | 3,
        bestTimeMs: Math.min(a.bestTimeMs, b.bestTimeMs),
      };
    } else if (a) {
      mergedLevels[id] = { ...a };
    } else if (b) {
      mergedLevels[id] = { ...b };
    }
  }

  const mergedDaily: Record<string, DailyCompletionEntry> = {};
  const localDaily = local.dailyCompletions ?? {};
  const cloudDaily = cloud.dailyCompletions ?? {};
  const dailyKeys = new Set([...Object.keys(localDaily), ...Object.keys(cloudDaily)]);

  for (const dateKey of dailyKeys) {
    const a = localDaily[dateKey];
    const b = cloudDaily[dateKey];
    if (a && b) {
      mergedDaily[dateKey] = {
        dateKey,
        levelId: a.levelId,
        moves: Math.min(a.moves, b.moves),
        timeMs: Math.min(a.timeMs, b.timeMs),
        stars: Math.max(a.stars, b.stars) as 1 | 2 | 3,
      };
    } else if (a) {
      mergedDaily[dateKey] = { ...a };
    } else if (b) {
      mergedDaily[dateKey] = { ...b };
    }
  }

  const localHasProgress =
    local.unlockedLevelId > 1 ||
    Object.keys(local.levels ?? {}).length > 0 ||
    Object.keys(localDaily).length > 0;

  return {
    unlockedLevelId: Math.max(local.unlockedLevelId ?? 1, cloud.unlockedLevelId ?? 1),
    levels: mergedLevels,
    muted: localHasProgress ? local.muted : (cloud.muted ?? local.muted),
    musicEnabled: localHasProgress
      ? local.musicEnabled
      : (cloud.musicEnabled ?? local.musicEnabled),
    sfxEnabled: localHasProgress ? local.sfxEnabled : (cloud.sfxEnabled ?? local.sfxEnabled),
    musicVolume: localHasProgress ? local.musicVolume : (cloud.musicVolume ?? local.musicVolume),
    sfxVolume: localHasProgress ? local.sfxVolume : (cloud.sfxVolume ?? local.sfxVolume),
    timerEnabled: localHasProgress
      ? local.timerEnabled
      : (cloud.timerEnabled ?? local.timerEnabled),
    selectedSkinId: localHasProgress
      ? (local.selectedSkinId ?? cloud.selectedSkinId)
      : (cloud.selectedSkinId ?? local.selectedSkinId),
    dailyCompletions: mergedDaily,
    tutorialCompleted:
      Boolean(local.tutorialCompleted) ||
      Boolean(cloud.tutorialCompleted) ||
      Boolean(mergedLevels[1]),
    introSeen:
      Boolean(local.introSeen) ||
      Boolean(cloud.introSeen) ||
      Boolean(mergedLevels[1]) ||
      Object.keys(mergedLevels).length > 0,
  };
}

export function formatAdNotice(kind: 'rewarded' | 'midgame', reason?: string): string | null {
  if (kind === 'midgame') {
    return null;
  }
  if (reason === 'adblock') {
    return 'Ad blocked — hint unlocked so you can keep playing.';
  }
  if (reason === 'unfilled') {
    return 'No ad available right now — hint unlocked.';
  }
  return 'Ad unavailable right now — hint unlocked.';
}

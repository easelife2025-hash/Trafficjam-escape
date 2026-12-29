import { DailyCompletionEntry, LevelProgress, SaveData } from '../types';
import { DEFAULT_AUDIO_SETTINGS, normalizeAudioSettings } from './audioProfiles';
import { mergeSaveData } from './crazyGamesPolicy';
import { DEFAULT_CAR_SKIN_ID } from './progression';

export const STORAGE_KEY = 'traffic_jam_save_v1';

type CloudSaveWriter = (key: string, serialized: string) => void;
let cloudSaveWriter: CloudSaveWriter | null = null;

export function setCloudSaveWriter(writer: CloudSaveWriter | null): void {
  cloudSaveWriter = writer;
}

const DEFAULT_SAVE: SaveData = {
  unlockedLevelId: 1,
  levels: {},
  muted: DEFAULT_AUDIO_SETTINGS.muted,
  musicEnabled: DEFAULT_AUDIO_SETTINGS.musicEnabled,
  sfxEnabled: DEFAULT_AUDIO_SETTINGS.sfxEnabled,
  musicVolume: DEFAULT_AUDIO_SETTINGS.musicVolume,
  sfxVolume: DEFAULT_AUDIO_SETTINGS.sfxVolume,
  timerEnabled: true,
  selectedSkinId: DEFAULT_CAR_SKIN_ID,
  dailyCompletions: {},
  tutorialCompleted: false,
  introSeen: false,
};

export function parseSaveData(raw: string | null): SaveData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return null;
    const levels = parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {};
    const unlockedLevelId =
      typeof parsed.unlockedLevelId === 'number' && parsed.unlockedLevelId >= 1
        ? Math.floor(parsed.unlockedLevelId)
        : 1;
    const hasProgress = unlockedLevelId > 1 || Object.keys(levels).length > 0;
    const audio = normalizeAudioSettings(parsed);
    const dailyCompletions =
      parsed.dailyCompletions && typeof parsed.dailyCompletions === 'object'
        ? parsed.dailyCompletions
        : {};
    return {
      unlockedLevelId,
      levels,
      ...audio,
      timerEnabled: typeof parsed.timerEnabled === 'boolean' ? parsed.timerEnabled : true,
      selectedSkinId:
        typeof parsed.selectedSkinId === 'string' && parsed.selectedSkinId.length > 0
          ? parsed.selectedSkinId
          : DEFAULT_CAR_SKIN_ID,
      dailyCompletions,
      tutorialCompleted: Boolean(parsed.tutorialCompleted) || Boolean(levels[1]),
      introSeen: Boolean(parsed.introSeen) || Boolean(parsed.tutorialCompleted) || hasProgress,
    };
  } catch {
    return null;
  }
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parseSaveData(raw) ?? { ...DEFAULT_SAVE, levels: {}, dailyCompletions: {} };
  } catch {
    return { ...DEFAULT_SAVE, levels: {}, dailyCompletions: {} };
  }
}

export function hydrateWithCloudSave(local: SaveData, cloudRaw: string | null): SaveData {
  const cloud = parseSaveData(cloudRaw);
  if (!cloud) return local;
  const merged = mergeSaveData(local, cloud);
  persistSaveData(merged);
  return merged;
}

export function persistSaveData(data: SaveData): void {
  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
  try {
    cloudSaveWriter?.(STORAGE_KEY, serialized);
  } catch {
    // Ignore cloud save errors gracefully
  }
}

export function markIntroSeen(current: SaveData): SaveData {
  if (current.introSeen) return current;
  const nextSave: SaveData = { ...current, introSeen: true };
  persistSaveData(nextSave);
  return nextSave;
}

export function recordLevelCompletion(
  current: SaveData,
  levelId: number,
  moves: number,
  stars: 1 | 2 | 3,
  timeMs: number,
  totalLevels: number
): { save: SaveData; isNewBest: boolean } {
  const prev: LevelProgress | undefined = current.levels[levelId];
  const isNewBest = !prev || moves < prev.bestMoves;
  const bestMoves = prev ? Math.min(prev.bestMoves, moves) : moves;
  const bestStars = (prev ? Math.max(prev.stars, stars) : stars) as 1 | 2 | 3;
  const bestTimeMs = prev ? Math.min(prev.bestTimeMs, timeMs) : timeMs;

  const nextUnlocked = Math.min(
    totalLevels,
    Math.max(current.unlockedLevelId, levelId + 1)
  );

  const nextSave: SaveData = {
    ...current,
    unlockedLevelId: nextUnlocked,
    tutorialCompleted: Boolean(current.tutorialCompleted) || levelId === 1,
    introSeen: true,
    levels: {
      ...current.levels,
      [levelId]: {
        bestMoves,
        stars: bestStars,
        bestTimeMs,
      },
    },
  };
  persistSaveData(nextSave);
  return { save: nextSave, isNewBest };
}

export function recordDailyCompletion(
  current: SaveData,
  dateKey: string,
  levelId: number,
  moves: number,
  stars: 1 | 2 | 3,
  timeMs: number
): { save: SaveData; isNewBest: boolean } {
  const existingMap = current.dailyCompletions ?? {};
  const prev: DailyCompletionEntry | undefined = existingMap[dateKey];
  const isNewBest = !prev || moves < prev.moves;
  const nextEntry: DailyCompletionEntry = {
    dateKey,
    levelId,
    moves: prev ? Math.min(prev.moves, moves) : moves,
    timeMs: prev ? Math.min(prev.timeMs, timeMs) : timeMs,
    stars: (prev ? Math.max(prev.stars, stars) : stars) as 1 | 2 | 3,
  };
  const nextSave: SaveData = {
    ...current,
    introSeen: true,
    dailyCompletions: {
      ...existingMap,
      [dateKey]: nextEntry,
    },
  };
  persistSaveData(nextSave);
  return { save: nextSave, isNewBest };
}

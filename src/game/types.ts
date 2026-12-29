export type Orientation = 'h' | 'v';

export type CardinalDir = 'left' | 'right' | 'up' | 'down';

export type VehicleStyle =
  | 'hero'
  | 'sedan'
  | 'coupe'
  | 'van'
  | 'bus'
  | 'taxi'
  | 'suv';

export type VehicleRule = 'normal' | 'bidirectional' | 'heavy';

export type MechanicTag =
  | 'basic'
  | 'long_vehicles'
  | 'blocked_gates'
  | 'parking_queue'
  | 'obstacles'
  | 'moving_gates'
  | 'special_vehicles'
  | 'multi_entrance'
  | 'combined'
  | 'extreme';

export interface GateSignal {
  period: number; // total moves in cycle (>= 2)
  openSteps: number; // number of open moves per cycle (1..period-1)
  offset: number; // starting phase offset
}

export interface BoundaryExit {
  dir: CardinalDir;
  index: number; // row for 'left'|'right' exits, col for 'up'|'down' exits
  blocked?: boolean; // permanently sealed gate (cannot exit)
  unlockAfterExits?: number; // opens once this many non-target vehicles have exited
  signal?: GateSignal; // move-synced moving gate / traffic light
}

export interface FixedObstacle {
  x: number;
  y: number;
  kind?: 'pillar' | 'barrier' | 'planter';
}

export interface RestrictedZone {
  x: number;
  y: number;
  allow: 'hero' | 'non-bus' | 'h' | 'v';
  label?: string;
}

export interface QueuedVehicleSpec {
  id: string;
  length: 2 | 3 | 4;
  color: string;
  accentColor?: string;
  style: VehicleStyle;
  rule?: VehicleRule;
  spawnAfterMove?: number; // optional minimum move number before entering
}

export interface ParkingEntrance {
  id: string;
  dir: CardinalDir; // board edge the vehicle arrives from ('left' enters heading 'right')
  index: number; // row for 'left'|'right', col for 'up'|'down'
  queue: QueuedVehicleSpec[];
}

export interface MechanicTeaching {
  mechanic: MechanicTag;
  badge: string;
  title: string;
  cue: string;
}

export interface VehicleState {
  id: string;
  x: number;
  y: number;
  length: 2 | 3 | 4;
  orientation: Orientation;
  dir: CardinalDir;
  color: string;
  accentColor?: string;
  style: VehicleStyle;
  rule?: VehicleRule;
  isTarget?: boolean;
  exited?: boolean;
  fromEntranceId?: string;
}

export interface LevelDefinition {
  id: number;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Very Hard' | 'Extreme';
  cols: number;
  rows: number;
  exits: BoundaryExit[];
  par: number;
  vehicles: VehicleState[];
  mechanics?: MechanicTag[];
  obstacles?: FixedObstacle[];
  restrictedZones?: RestrictedZone[];
  entrances?: ParkingEntrance[];
  teaching?: MechanicTeaching;
}

export interface MoveRecord {
  vehicleId: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  exitedOnMove?: boolean;
  exitDir?: CardinalDir;
  spawnedIds?: string[];
  prevQueueCursors?: Record<string, number>;
}

export type GamePhase = 'title' | 'intro' | 'playing' | 'paused' | 'gameover';

export interface LevelProgress {
  bestMoves: number;
  stars: 1 | 2 | 3;
  bestTimeMs: number;
}

export interface TutorialHint {
  stepIndex: number;
  totalSteps: number;
  vehicleId: string;
  action: 'move' | 'exit';
  dir: CardinalDir;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  shortCue: string;
}

export interface MoveHint {
  kind: 'move' | 'exit' | 'dead_end';
  vehicleId?: string;
  dir?: CardinalDir;
  fromX?: number;
  fromY?: number;
  toX?: number;
  toY?: number;
  steps?: number;
  shortCue: string;
}

export interface DailyCompletionEntry {
  dateKey: string;
  levelId: number;
  moves: number;
  timeMs: number;
  stars: 1 | 2 | 3;
}

export interface SaveData {
  unlockedLevelId: number;
  levels: Record<number, LevelProgress>;
  muted: boolean;
  musicEnabled?: boolean;
  sfxEnabled?: boolean;
  musicVolume?: number;
  sfxVolume?: number;
  timerEnabled?: boolean;
  selectedSkinId?: string;
  dailyCompletions?: Record<string, DailyCompletionEntry>;
  tutorialCompleted?: boolean;
  introSeen?: boolean;
}

export interface GameSnapshot {
  phase: GamePhase;
  levelId: number;
  levelName: string;
  levelDifficulty: LevelDefinition['difficulty'];
  totalLevels: number;
  moves: number;
  par: number;
  elapsedMs: number;
  timeLimitMs: number;
  remainingMs: number;
  canUndo: boolean;
  selectedVehicleId: string | null;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  timerEnabled: boolean;
  isDailyMode: boolean;
  dailyDateKey: string;
  dailyLevelId: number;
  dailyCompletedToday: boolean;
  dailyStreak: number;
  dailyBestStreak: number;
  dailyCompletions: Record<string, DailyCompletionEntry>;
  selectedSkinId: string;
  newlyUnlockedSkinIds: string[];
  won: boolean;
  timedOut: boolean;
  starsEarned: 0 | 1 | 2 | 3;
  isNewBest: boolean;
  bestMoves: number | null;
  bestTimeMs: number | null;
  unlockedLevelId: number;
  progress: Record<number, LevelProgress>;
  hasNextLevel: boolean;
  tutorial: TutorialHint | null;
  activeHint: MoveHint | null;
  teaching: MechanicTeaching | null;
  mechanics: MechanicTag[];
  queuedRemaining: number;
  queueImminent?: boolean;
  sdkReady: boolean;
  sdkEnvironment: 'crazygames' | 'local' | 'disabled' | 'unavailable';
  adBusy: boolean;
  adStatusMessage: string | null;
  freeHintsRemaining: number;
  hintAdOfferOpen: boolean;
}

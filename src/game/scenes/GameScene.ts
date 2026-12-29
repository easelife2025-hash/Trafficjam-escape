import Phaser from 'phaser';
import { getLevelById, LEVELS, PALETTE } from '../data/levels';
import {
  applyMove,
  BoardRuleContext,
  cloneVehicles,
  countExitedOthers,
  dirVector,
  getEntranceWarningStatus,
  getExitGateStatus,
  getInwardDir,
  getMoveBounds,
  getRemainingQueuedCount,
  getVehicleLaneIndex,
  initQueueCursors,
  isExitClear,
  isWinningPosition,
  MoveBounds,
  undoLastMove,
} from '../logic/board';
import { getMechanicIntroExit, getTutorialHint } from '../logic/tutorial';
import { buildHintStateKey, resolveNextMoveHint } from '../logic/hint';
import { calculateTimeStars, getLevelTimeLimitMs } from '../logic/difficulty';
import { calculateMoveStars, DEFAULT_CAR_SKIN_ID, getHeroSkin } from '../logic/progression';
import { getTailpipeLocalOffset } from '../logic/vehicleMotion';
import { gameAudio } from '../logic/audio';
import { getEngineSoundProfile } from '../logic/audioProfiles';
import { BoardMetrics, TireMarkCallback, VehicleSprite } from '../components/VehicleSprite';
import { getOrCreateVehicleTexture } from '../components/textures';
import {
  BoundaryExit,
  CardinalDir,
  LevelDefinition,
  MechanicTag,
  MechanicTeaching,
  MoveHint,
  MoveRecord,
  ParkingEntrance,
  TutorialHint,
  VehicleState,
} from '../types';

export interface GameSceneCallbacks {
  onSnapshotChange: (partial: {
    levelId: number;
    levelName: string;
    levelDifficulty: LevelDefinition['difficulty'];
    moves: number;
    par: number;
    elapsedMs: number;
    timeLimitMs: number;
    remainingMs: number;
    canUndo: boolean;
    selectedVehicleId: string | null;
    won: boolean;
    timedOut: boolean;
    starsEarned: 0 | 1 | 2 | 3;
    tutorial: TutorialHint | null;
    activeHint: MoveHint | null;
    teaching: MechanicTeaching | null;
    mechanics: MechanicTag[];
    queuedRemaining: number;
    queueImminent: boolean;
  }) => void;
  onLevelComplete: (payload: {
    levelId: number;
    moves: number;
    par: number;
    elapsedMs: number;
    timeLimitMs: number;
    remainingMs: number;
    stars: 1 | 2 | 3;
  }) => void;
  onLevelTimeout: (payload: {
    levelId: number;
    timeLimitMs: number;
  }) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onRequestHint?: () => void;
}

const EMPTY_BOUNDS: MoveBounds = {
  minX: 0,
  maxX: 0,
  minY: 0,
  maxY: 0,
  maxSteps: 0,
  maxBackSteps: 0,
  canExit: false,
  exitDir: null,
  exitBlockedReason: null,
};

export class GameScene extends Phaser.Scene {
  private level!: LevelDefinition;
  private vehiclesState: VehicleState[] = [];
  private history: MoveRecord[] = [];
  private vehicleSprites: Map<string, VehicleSprite> = new Map();

  private bgLayer!: Phaser.GameObjects.Graphics;
  private asphaltTile!: Phaser.GameObjects.TileSprite;
  private tireMarksLayer!: Phaser.GameObjects.Graphics;
  private railHighlight!: Phaser.GameObjects.Graphics;
  private exitLaneGlow!: Phaser.GameObjects.Graphics;
  private exitArrows!: Phaser.GameObjects.Graphics;
  private zonesLayer!: Phaser.GameObjects.Graphics;
  private obstaclesLayer!: Phaser.GameObjects.Graphics;
  private gatesOverlay!: Phaser.GameObjects.Graphics;
  private queueOverlay!: Phaser.GameObjects.Graphics;
  private queueBayOverlay!: Phaser.GameObjects.Graphics;
  private queueSprites: Phaser.GameObjects.Container[] = [];
  private queueFrontMarkers: {
    entId: string;
    x: number;
    y: number;
    w: number;
    h: number;
    inwardDir: CardinalDir;
    length: 2 | 3 | 4;
  }[] = [];
  private mechanicTexts: Phaser.GameObjects.Text[] = [];
  private tutorialGuideLayer!: Phaser.GameObjects.Graphics;
  private tutorialTapRing!: Phaser.GameObjects.Graphics;
  private tutorialHand!: Phaser.GameObjects.Image;
  private barrierPivot!: Phaser.GameObjects.Container;
  private barrierLed!: Phaser.GameObjects.Graphics;
  private exitSignText!: Phaser.GameObjects.Text;
  private shrubs: Phaser.GameObjects.Image[] = [];

  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private exhaustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confettiEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private tireMarks: {
    x: number;
    y: number;
    angle: number;
    trackW: number;
    alpha: number;
    ageMs: number;
    maxAgeMs: number;
  }[] = [];
  private exhaustTimerMs = 0;
  private exhaustRoundRobin = 0;

  private metrics: BoardMetrics = { originX: 0, originY: 0, cellSize: 72, cols: 6, rows: 6 };
  private selectedId: string | null = 'hero';
  private hoveredId: string | null = null;
  private queueCursors: Record<string, number> = {};

  // Drag state
  private draggingId: string | null = null;
  private dragStartPointer = { x: 0, y: 0 };
  private dragStartGrid = { x: 0, y: 0 };
  private dragBounds: MoveBounds = { ...EMPTY_BOUNDS };
  private dragMoved = false;
  private lastBumpTime = 0;

  // Timing & phase
  private moves = 0;
  private elapsedMs = 0;
  private lastClockMs = 0;
  private timeLimitMs = getLevelTimeLimitMs(1, LEVELS[0].par);
  private timerEnabled = true;
  private heroSkinId = DEFAULT_CAR_SKIN_ID;
  private paused = false;
  private won = false;
  private timedOut = false;
  private exitIsClear = false;
  private openExitKeys: Set<string> = new Set();
  private barrierOpenAngle = 0;
  private arrowPhase = 0;
  private tutorialDismissed = false;
  private currentTutorial: TutorialHint | null = null;
  private activeHint: MoveHint | null = null;
  private hintCache = new Map<string, MoveHint>();
  private tutorialPhase = 0;
  private mechanicIntroMs = 0;
  private lastReportedRemainingSec = -1;
  private winDelayTimer: Phaser.Time.TimerEvent | null = null;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private initialPaused = false;
  private callbacks!: GameSceneCallbacks;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data: { levelId?: number; startPaused?: boolean }): void {
    const callbacks = this.registry.get('callbacks') as GameSceneCallbacks;
    this.callbacks = callbacks;
    this.tutorialDismissed = Boolean(this.registry.get('tutorialCompleted'));
    this.timerEnabled = this.registry.get('timerEnabled') !== false;
    this.heroSkinId =
      (this.registry.get('heroSkinId') as string | undefined) ?? DEFAULT_CAR_SKIN_ID;
    const lvlId = data?.levelId ?? 1;
    this.initialPaused = Boolean(data?.startPaused);
    this.level = getLevelById(lvlId);
  }

  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.plazaBgHex);

    this.bgLayer = this.add.graphics().setDepth(0);
    this.asphaltTile = this.add.tileSprite(0, 0, 400, 400, 'asphalt-tile').setOrigin(0, 0).setDepth(1);
    this.tireMarksLayer = this.add.graphics().setDepth(1.8);
    this.exitLaneGlow = this.add.graphics().setDepth(2);
    this.zonesLayer = this.add.graphics().setDepth(2.5);
    this.railHighlight = this.add.graphics().setDepth(3);
    this.exitArrows = this.add.graphics().setDepth(4);
    this.obstaclesLayer = this.add.graphics().setDepth(9);
    this.gatesOverlay = this.add.graphics().setDepth(32);
    this.queueBayOverlay = this.add.graphics().setDepth(5);
    this.queueOverlay = this.add.graphics().setDepth(28);
    this.tutorialGuideLayer = this.add.graphics().setDepth(14);
    this.tutorialTapRing = this.add.graphics().setDepth(34);
    this.tutorialHand = this.add
      .image(0, 0, 'tutorial-hand')
      .setOrigin(0.27, 0.16)
      .setDepth(35)
      .setVisible(false);

    // Painted EXIT label on the target driveway
    this.exitSignText = this.add
      .text(0, 0, 'EXIT', {
        fontFamily: 'Outfit, system-ui, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e8e4d8',
        letterSpacing: 2,
      })
      .setOrigin(0.5)
      .setAlpha(0.74)
      .setDepth(4);

    // Corner courtyard foliage
    this.shrubs = [];
    for (let i = 0; i < 4; i++) {
      this.shrubs.push(this.add.image(0, 0, 'shrub-cluster').setDepth(2));
    }

    // Boom barrier gate on the hero vehicle's exit curb
    this.barrierPivot = this.add.container(0, 0).setDepth(30);
    this.barrierLed = this.add.graphics().setDepth(31);

    // Pooled particle emitters
    this.dustEmitter = this.add.particles(0, 0, 'particle-puff', {
      lifespan: { min: 220, max: 380 },
      speed: { min: 18, max: 65 },
      scale: { start: 0.9, end: 0.1 },
      alpha: { start: 0.45, end: 0 },
      emitting: false,
    }).setDepth(18);

    this.exhaustEmitter = this.add.particles(0, 0, 'exhaust-puff', {
      lifespan: { min: 560, max: 900 },
      speed: { min: 6, max: 16 },
      gravityY: -14,
      scale: { start: 0.32, end: 1.15 },
      alpha: { start: 0.28, end: 0 },
      emitting: false,
    }).setDepth(15);

    this.confettiEmitter = this.add.particles(0, 0, 'particle-rect', {
      lifespan: { min: 700, max: 1300 },
      speed: { min: 140, max: 390 },
      angle: { min: -145, max: 145 },
      gravityY: 260,
      scale: { start: 1.0, end: 0.3 },
      rotate: { min: 0, max: 360 },
      tint: [0xe04632, 0xe5b132, 0x4c8076, 0x4f7390, 0xf8f5ec],
      emitting: false,
    }).setDepth(40);

    // Global pointer handlers for smooth drag release outside vehicle bounds
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.on('pointerupoutside', this.onPointerUp, this);

    this.scale.on('resize', this.handleResize, this);

    this.keydownHandler = (e: KeyboardEvent) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.keydownHandler);

    this.events.once('shutdown', () => {
      if (this.winDelayTimer) {
        this.winDelayTimer.remove(false);
        this.winDelayTimer = null;
      }
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
      this.input.off('pointerupoutside', this.onPointerUp, this);
      this.scale.off('resize', this.handleResize, this);
      if (this.keydownHandler) {
        window.removeEventListener('keydown', this.keydownHandler);
        this.keydownHandler = null;
      }
      gameAudio.stopDragRoll();
      gameAudio.setIdleEngineMuted(true);
      this.clearQueueSprites();
    });

    this.setupLevel(this.level.id);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50);
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const wallDt = this.lastClockMs > 0 ? Math.max(0, Math.min(1000, nowMs - this.lastClockMs)) : dt;
    this.lastClockMs = nowMs;
    this.arrowPhase += (dt / 1000) * 3.6;
    this.tutorialPhase = (this.tutorialPhase + dt / 1950) % 1;

    if (this.mechanicIntroMs > 0 && !this.paused && this.moves === 0) {
      this.mechanicIntroMs = Math.max(0, this.mechanicIntroMs - wallDt);
    }

    // Gentle foliage breeze
    this.shrubs.forEach((s, idx) => {
      s.setRotation(Math.sin(this.arrowPhase * 0.3 + idx * 1.4) * 0.03);
    });

    // Smooth boom barrier arm rotation
    const openTarget = this.getBarrierOpenAngle();
    const targetAngle = this.exitIsClear || this.won ? openTarget : 0;
    this.barrierOpenAngle = Phaser.Math.Linear(this.barrierOpenAngle, targetAngle, 0.14);
    this.barrierPivot.setRotation(this.barrierOpenAngle);
    this.drawExitArrows();
    this.drawBarrierLed();
    this.drawQueueOverlay();
    this.renderTutorialVisuals();

    // Per-vehicle light/indicator animations + fading asphalt tire marks + idling exhaust wisps
    this.vehicleSprites.forEach((sp) => {
      if (sp.visible) sp.updateAnimations(dt, _time);
    });
    this.updateTireMarks(dt);

    if (!this.paused && !this.won && !this.timedOut) {
      this.tickIdlingExhaust(dt);
      this.elapsedMs += wallDt;
      if (this.timerEnabled) {
        const remainingMs = Math.max(0, this.timeLimitMs - this.elapsedMs);
        if (remainingMs <= 0) {
          this.handleTimeout();
          return;
        }
        const remainingSec = Math.ceil(remainingMs / 1000);
        if (remainingSec !== this.lastReportedRemainingSec) {
          this.lastReportedRemainingSec = remainingSec;
          this.emitSnapshot();
        }
      } else {
        const elapsedSec = Math.floor(this.elapsedMs / 1000);
        if (elapsedSec !== this.lastReportedRemainingSec) {
          this.lastReportedRemainingSec = elapsedSec;
          this.emitSnapshot();
        }
      }
    }
  }

  // ---- Public API invoked by GameController ----

  public loadLevel(levelId: number): void {
    this.setupLevel(levelId);
  }

  public restartLevel(): void {
    this.setupLevel(this.level.id);
  }

  public setTimerEnabled(enabled: boolean): void {
    this.timerEnabled = enabled;
    this.registry.set('timerEnabled', enabled);
    this.lastReportedRemainingSec = -1;
    this.emitSnapshot();
  }

  public setHeroSkin(skinId: string): void {
    this.heroSkinId = skinId;
    this.registry.set('heroSkinId', skinId);
    const skin = getHeroSkin(skinId);
    const heroState = this.vehiclesState.find((v) => v.isTarget);
    if (heroState) {
      heroState.color = skin.color;
      heroState.accentColor = skin.accentColor;
      const heroSprite = this.vehicleSprites.get(heroState.id);
      heroSprite?.setAppearance(skin.color, skin.accentColor);
    }
  }

  public skipTutorial(): void {
    this.tutorialDismissed = true;
    this.registry.set('tutorialCompleted', true);
    this.currentTutorial = null;
    this.tutorialGuideLayer.clear();
    this.tutorialTapRing.clear();
    this.tutorialHand.setVisible(false);
    this.layoutScene();
    this.emitSnapshot();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.lastClockMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (paused) {
      this.draggingId = null;
      gameAudio.stopDragRoll();
      gameAudio.setIdleEngineMuted(true);
      this.drawRailHighlight();
      this.renderTutorialVisuals();
    } else {
      gameAudio.setIdleEngineMuted(false);
    }
  }

  public requestHint(): void {
    if (this.paused || this.won || this.timedOut) return;

    if (this.currentTutorial) {
      this.tutorialPhase = 0;
      this.selectedId = this.currentTutorial.vehicleId;
      this.updateSelectionVisuals();
      this.drawRailHighlight();
      this.drawMechanicsOverlay();
      this.renderTutorialVisuals();
      gameAudio.playSelect();
      this.emitSnapshot();
      return;
    }

    if (this.activeHint) {
      this.activeHint = null;
      this.renderTutorialVisuals();
      this.emitSnapshot();
      return;
    }

    const key = buildHintStateKey(
      this.level,
      this.vehiclesState,
      this.queueCursors,
      this.moves
    );
    let hint = this.hintCache.get(key) ?? null;
    if (!hint) {
      const resolved = resolveNextMoveHint(
        this.level,
        this.vehiclesState,
        this.queueCursors,
        this.moves
      );
      hint = resolved.hint;
      for (const [k, v] of resolved.cachedEntries) {
        this.hintCache.set(k, v);
      }
      if (hint.kind === 'dead_end') {
        this.hintCache.set(key, hint);
      }
    }

    this.activeHint = hint;
    if ((hint.kind === 'move' || hint.kind === 'exit') && hint.vehicleId) {
      this.selectedId = hint.vehicleId;
      this.updateSelectionVisuals();
      this.drawRailHighlight();
      this.drawMechanicsOverlay();
    }
    gameAudio.playSelect();
    this.renderTutorialVisuals();
    this.emitSnapshot();
  }

  public dismissHint(): void {
    if (!this.activeHint) return;
    this.activeHint = null;
    this.renderTutorialVisuals();
    this.emitSnapshot();
  }

  public performUndo(): void {
    if (this.paused || this.won || this.timedOut || this.history.length === 0) return;
    const { vehicles, history, undone, queueCursors } = undoLastMove(
      this.vehiclesState,
      this.history,
      this.queueCursors
    );
    if (!undone) return;

    this.activeHint = null;

    // Destroy sprites for any queued vehicles spawned on that undone move
    if (undone.spawnedIds) {
      for (const sid of undone.spawnedIds) {
        const sp = this.vehicleSprites.get(sid);
        if (sp) {
          sp.destroy();
          this.vehicleSprites.delete(sid);
        }
      }
    }

    this.vehiclesState = vehicles;
    this.history = history;
    if (queueCursors) this.queueCursors = queueCursors;
    this.moves = Math.max(0, this.moves - 1);

    const sprite = this.vehicleSprites.get(undone.vehicleId);
    const state = this.vehiclesState.find((v) => v.id === undone.vehicleId);
    if (sprite && state) {
      sprite.syncState(state, true);
      this.selectedId = undone.vehicleId;
    }

    this.refreshExitStatus();
    this.refreshTutorialHint();
    this.updateSelectionVisuals();
    this.drawRailHighlight();
    this.drawMechanicsOverlay();
    this.renderTutorialVisuals();
    gameAudio.playUndo();
    this.emitSnapshot();
  }

  private getRuleContext(): BoardRuleContext {
    return {
      obstacles: this.level.obstacles,
      restrictedZones: this.level.restrictedZones,
      moveCount: this.moves,
      entrances: this.level.entrances,
      queueCursors: this.queueCursors,
    };
  }

  // ---- Internal Setup & Layout ----

  private getTargetExit(): BoundaryExit {
    const target = this.level.vehicles.find((v) => v.isTarget);
    if (target) {
      return { dir: target.dir, index: getVehicleLaneIndex(target) };
    }
    return this.level.exits[0] ?? { dir: 'right', index: 2 };
  }

  private getBarrierOpenAngle(): number {
    const { dir } = this.getTargetExit();
    if (dir === 'right' || dir === 'up') return -1.42;
    return 1.42;
  }

  private setupLevel(levelId: number): void {
    if (this.winDelayTimer) {
      this.winDelayTimer.remove(false);
      this.winDelayTimer = null;
    }

    this.tutorialDismissed = Boolean(this.registry.get('tutorialCompleted'));
    this.level = getLevelById(levelId);
    this.vehiclesState = cloneVehicles(this.level.vehicles);
    const heroSkin = getHeroSkin(this.heroSkinId);
    const targetVeh = this.vehiclesState.find((v) => v.isTarget);
    if (targetVeh) {
      targetVeh.color = heroSkin.color;
      targetVeh.accentColor = heroSkin.accentColor;
    }
    this.queueCursors = initQueueCursors(this.level.entrances);
    this.history = [];
    this.moves = 0;
    this.elapsedMs = 0;
    this.lastClockMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.timeLimitMs = getLevelTimeLimitMs(this.level.id, this.level.par);
    this.lastReportedRemainingSec = Math.ceil(this.timeLimitMs / 1000);
    this.paused = this.initialPaused;
    this.initialPaused = false;
    this.won = false;
    this.timedOut = false;
    this.draggingId = null;
    this.hoveredId = null;
    this.selectedId = 'hero';
    this.activeHint = null;
    this.hintCache.clear();
    this.tutorialPhase = 0;
    this.mechanicIntroMs = getMechanicIntroExit(this.level) ? 3500 : 0;
    this.refreshTutorialHint(false);

    // Clear old sprites & transient tire marks
    this.tireMarks = [];
    this.tireMarksLayer.clear();
    this.exhaustTimerMs = 0;
    this.vehicleSprites.forEach((s) => s.destroy());
    this.vehicleSprites.clear();
    this.clearQueueSprites();

    this.layoutScene();

    for (const v of this.vehiclesState) {
      this.createVehicleSprite(v);
    }

    this.refreshExitStatus();
    this.refreshTutorialHint(false);
    this.barrierOpenAngle = this.exitIsClear ? this.getBarrierOpenAngle() : 0;
    this.updateSelectionVisuals();
    this.drawRailHighlight();
    this.drawMechanicsOverlay();
    this.renderTutorialVisuals();
    const hero = this.vehiclesState.find((v) => v.id === 'hero' && !v.exited);
    if (hero) {
      gameAudio.setIdleVehicleProfile(hero.style, hero.length, hero.rule);
      if (!this.paused) {
        gameAudio.setIdleEngineMuted(false);
        gameAudio.playEngineStart(getEngineSoundProfile(hero.style, hero.length, hero.rule));
      } else {
        gameAudio.setIdleEngineMuted(true);
      }
    }
    this.emitSnapshot();
  }

  private createVehicleSprite(v: VehicleState): VehicleSprite {
    const sprite = new VehicleSprite(this, v, this.metrics);
    sprite.setDepth(v.isTarget ? 12 : 10);
    const zone = sprite.getHitZone();

    zone.on('pointerover', () => {
      if (this.paused || this.won || this.timedOut || this.draggingId) return;
      this.hoveredId = v.id;
      this.updateSelectionVisuals();
    });
    zone.on('pointerout', () => {
      if (this.hoveredId === v.id) {
        this.hoveredId = null;
        this.updateSelectionVisuals();
      }
    });
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.onVehiclePointerDown(v.id, pointer);
    });

    this.vehicleSprites.set(v.id, sprite);
    return sprite;
  }

  private refreshTutorialHint(resetCycle = true): void {
    const prevStep = this.currentTutorial?.stepIndex;
    this.currentTutorial = getTutorialHint(
      this.level,
      this.vehiclesState,
      this.tutorialDismissed
    );
    if (resetCycle && this.currentTutorial?.stepIndex !== prevStep) {
      this.tutorialPhase = 0;
    }
  }

  private refreshExitStatus(): void {
    const { cols, rows, exits } = this.level;
    const ctx = this.getRuleContext();
    this.exitIsClear = isExitClear(this.vehiclesState, cols, rows, exits, ctx);

    const openSet = new Set<string>();
    for (const v of this.vehiclesState) {
      if (v.exited) continue;
      const b = getMoveBounds(this.vehiclesState, v.id, cols, rows, exits, ctx);
      if (b.canExit && b.exitDir) {
        openSet.add(`${b.exitDir}:${getVehicleLaneIndex(v)}`);
      }
    }
    this.openExitKeys = openSet;
  }

  private handleResize(): void {
    this.layoutScene();
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const isNarrow = w < 640;
    const { cols, rows } = this.level;

    // Reserve breathing room for perimeter HUD dock(s), tutorial/teaching cue bar, and boundary exits/queues
    const hasTopEnt = Boolean(this.level.entrances?.some((e) => e.dir === 'up'));
    const hasBottomEnt = Boolean(this.level.entrances?.some((e) => e.dir === 'down'));
    const hasLeftEnt = Boolean(this.level.entrances?.some((e) => e.dir === 'left'));
    const hasRightEnt = Boolean(this.level.entrances?.some((e) => e.dir === 'right'));
    const hasTopExit = this.level.exits.some((e) => e.dir === 'up');
    const hasBottomExit = this.level.exits.some((e) => e.dir === 'down');
    const bannerSpace = this.currentTutorial || this.level.teaching ? (isNarrow ? 64 : 62) : 0;
    const topReserve =
      (isNarrow ? 94 : 96) +
      bannerSpace +
      (hasTopEnt ? (isNarrow ? 58 : 88) : hasTopExit ? (isNarrow ? 34 : 42) : 0);
    const bottomReserve =
      (isNarrow ? 104 : 62) +
      (hasBottomEnt ? (isNarrow ? 56 : 86) : hasBottomExit ? (isNarrow ? 28 : 34) : 0);
    const sideLeft = isNarrow ? (hasLeftEnt ? 70 : 36) : hasLeftEnt ? 148 : 108;
    const sideRight = isNarrow ? (hasRightEnt ? 70 : 36) : hasRightEnt ? 148 : 108;

    const availW = Math.max(220, w - sideLeft - sideRight);
    const availH = Math.max(220, h - topReserve - bottomReserve);
    const cellSize = Math.max(
      28,
      Math.floor(Math.min(availW / cols, availH / rows, 640 / Math.max(cols, rows)))
    );
    const boardW = cellSize * cols;
    const boardH = cellSize * rows;

    const originX = Math.round(sideLeft + (availW - boardW) / 2);
    const originY = Math.round(topReserve + (availH - boardH) / 2);

    this.metrics = {
      originX,
      originY,
      cellSize,
      cols,
      rows,
    };

    this.asphaltTile.setPosition(originX, originY);
    this.asphaltTile.setSize(boardW, boardH);

    this.drawCourtyard(w, h);
    this.rebuildBarrierGate();
    this.vehicleSprites.forEach((sprite) => sprite.applyMetrics(this.metrics, false));
    this.drawRailHighlight();
    this.drawExitArrows();
    this.drawMechanicsOverlay();
  }

  private drawCourtyard(w: number, h: number): void {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const boardW = cellSize * cols;
    const boardH = cellSize * rows;
    const curb = Math.max(14, Math.round(cellSize * 0.28));
    const g = this.bgLayer;
    g.clear();

    // Subtle limestone plaza paving lines
    g.lineStyle(1, 0xc9d0ca, 0.72);
    const step = Math.max(46, Math.round(cellSize * 0.92));
    for (let x = 0; x <= w; x += step) {
      g.lineBetween(x, 0, x, h);
    }
    for (let y = 0; y <= h; y += step) {
      g.lineBetween(0, y, w, y);
    }

    // Soft architectural ground shadow beneath entire lot
    g.fillStyle(0x1e252c, 0.14);
    g.fillRoundedRect(
      originX - curb + 8,
      originY - curb + 10,
      boardW + curb * 2,
      boardH + curb * 2,
      20
    );

    // Concrete sidewalk surround
    g.fillStyle(PALETTE.sidewalkHex, 1);
    g.fillRoundedRect(originX - curb, originY - curb, boardW + curb * 2, boardH + curb * 2, 18);
    g.lineStyle(2, 0xc1c8c2, 1);
    g.strokeRoundedRect(originX - curb, originY - curb, boardW + curb * 2, boardH + curb * 2, 18);

    // Subtle raised inner curb lip around the asphalt
    g.lineStyle(3, 0xb2bab3, 1);
    g.strokeRect(originX - 1.5, originY - 1.5, boardW + 3, boardH + 3);

    // Boundary exit driveways cut through the sidewalk
    const targetExit = this.getTargetExit();
    for (const ex of this.level.exits) {
      const isHeroExit = ex.dir === targetExit.dir && ex.index === targetExit.index;
      this.drawBoundaryExitDriveway(g, ex, isHeroExit, originX, originY, boardW, boardH, cellSize, curb, w, h);
    }

    // Incoming queue approach driveways (clearly styled differently from the single hero exit)
    for (const ent of this.level.entrances ?? []) {
      this.drawEntranceDriveway(g, ent, originX, originY, boardW, boardH, cellSize, curb, w, h);
    }

    // Crisp painted parking grid bays on asphalt
    g.lineStyle(1.5, 0xe8e4d8, 0.16);
    for (let i = 1; i < cols; i++) {
      g.lineBetween(originX + i * cellSize, originY + 8, originX + i * cellSize, originY + boardH - 8);
    }
    for (let j = 1; j < rows; j++) {
      g.lineBetween(originX + 8, originY + j * cellSize, originX + boardW - 8, originY + j * cellSize);
    }

    // Subtle hero lane tint guiding the player toward their exit
    const glow = this.exitLaneGlow;
    glow.clear();
    const hero = this.level.vehicles.find((v) => v.isTarget);
    if (hero) {
      if (hero.dir === 'right' || hero.dir === 'left') {
        const laneY = originY + hero.y * cellSize;
        glow.fillStyle(0xe04632, 0.08);
        glow.fillRect(originX, laneY + 2, boardW, cellSize - 4);
        glow.lineStyle(2, 0xe04632, 0.22);
        glow.lineBetween(originX + 4, laneY + 3, originX + boardW - 4, laneY + 3);
        glow.lineBetween(originX + 4, laneY + cellSize - 3, originX + boardW - 4, laneY + cellSize - 3);
      } else {
        const laneX = originX + hero.x * cellSize;
        glow.fillStyle(0xe04632, 0.08);
        glow.fillRect(laneX + 2, originY, cellSize - 4, boardH);
        glow.lineStyle(2, 0xe04632, 0.22);
        glow.lineBetween(laneX + 3, originY + 4, laneX + 3, originY + boardH - 4);
        glow.lineBetween(laneX + cellSize - 3, originY + 4, laneX + cellSize - 3, originY + boardH - 4);
      }
    }

    // Position painted EXIT label cleanly on the hero driveway when clear
    this.positionExitLabel(targetExit, originX, originY, boardW, boardH, cellSize, w, h);

    // Position courtyard trees gracefully outside the lot
    const treeScale = Math.max(0.5, Math.min(1.0, cellSize / 76));
    const showTrees = w >= 480;
    const coords = [
      { x: originX - curb - 32 * treeScale, y: originY - curb + 8 * treeScale },
      { x: originX + boardW + curb + 32 * treeScale, y: originY - curb + 8 * treeScale },
      { x: originX - curb - 30 * treeScale, y: originY + boardH + curb - 14 * treeScale },
      { x: originX + boardW + curb + 34 * treeScale, y: originY + boardH + curb - 10 * treeScale },
    ];
    this.shrubs.forEach((s, i) => {
      s.setVisible(showTrees);
      s.setPosition(coords[i].x, coords[i].y);
      s.setScale(treeScale);
    });
  }

  private drawBoundaryExitDriveway(
    g: Phaser.GameObjects.Graphics,
    ex: BoundaryExit,
    isHeroExit: boolean,
    originX: number,
    originY: number,
    boardW: number,
    boardH: number,
    cellSize: number,
    curb: number,
    w: number,
    h: number
  ): void {
    const shoulder = curb * 0.44;
    const stripeCount = 4;
    const zebraCount = 4;
    const zebraStep = cellSize / (zebraCount + 0.5);

    if (ex.dir === 'right') {
      const ey = originY + ex.index * cellSize;
      const dw = w - (originX + boardW) + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(originX + boardW - 1, ey, dw, cellSize);

      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(originX + boardW, ey - shoulder, dw, shoulder);
      g.fillRect(originX + boardW, ey + cellSize, dw, shoulder);
      g.lineStyle(2, 0xc1c8c2, 1);
      g.lineBetween(originX + boardW + curb, ey - shoulder, w + 20, ey - shoulder);
      g.lineBetween(originX + boardW + curb, ey + cellSize + shoulder, w + 20, ey + cellSize + shoulder);

      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? (isHeroExit ? 0xe04632 : 0xe3a52d) : 0x23282e, 1);
        g.fillRect(originX + boardW + i * 7, ey - 8, 7, 8);
        g.fillRect(originX + boardW + i * 7, ey + cellSize, 7, 8);
      }

      g.fillStyle(0xe8e4d8, isHeroExit ? 0.28 : 0.16);
      for (let i = 0; i < zebraCount; i++) {
        const zy = ey + zebraStep * 0.4 + i * zebraStep;
        g.fillRect(originX + boardW - 9, zy, 7, zebraStep * 0.55);
      }
    } else if (ex.dir === 'left') {
      const ey = originY + ex.index * cellSize;
      const dw = originX + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(-20, ey, dw + 1, cellSize);

      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(-20, ey - shoulder, dw, shoulder);
      g.fillRect(-20, ey + cellSize, dw, shoulder);
      g.lineStyle(2, 0xc1c8c2, 1);
      g.lineBetween(-20, ey - shoulder, originX - curb, ey - shoulder);
      g.lineBetween(-20, ey + cellSize + shoulder, originX - curb, ey + cellSize + shoulder);

      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? (isHeroExit ? 0xe04632 : 0xe3a52d) : 0x23282e, 1);
        g.fillRect(originX - (i + 1) * 7, ey - 8, 7, 8);
        g.fillRect(originX - (i + 1) * 7, ey + cellSize, 7, 8);
      }

      g.fillStyle(0xe8e4d8, isHeroExit ? 0.28 : 0.16);
      for (let i = 0; i < zebraCount; i++) {
        const zy = ey + zebraStep * 0.4 + i * zebraStep;
        g.fillRect(originX + 2, zy, 7, zebraStep * 0.55);
      }
    } else if (ex.dir === 'up') {
      const exX = originX + ex.index * cellSize;
      const dh = originY + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(exX, -20, cellSize, dh + 1);

      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(exX - shoulder, -20, shoulder, dh);
      g.fillRect(exX + cellSize, -20, shoulder, dh);
      g.lineStyle(2, 0xc1c8c2, 1);
      g.lineBetween(exX - shoulder, -20, exX - shoulder, originY - curb);
      g.lineBetween(exX + cellSize + shoulder, -20, exX + cellSize + shoulder, originY - curb);

      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? (isHeroExit ? 0xe04632 : 0xe3a52d) : 0x23282e, 1);
        g.fillRect(exX - 8, originY - (i + 1) * 7, 8, 7);
        g.fillRect(exX + cellSize, originY - (i + 1) * 7, 8, 7);
      }

      g.fillStyle(0xe8e4d8, isHeroExit ? 0.28 : 0.16);
      for (let i = 0; i < zebraCount; i++) {
        const zx = exX + zebraStep * 0.4 + i * zebraStep;
        g.fillRect(zx, originY + 2, zebraStep * 0.55, 7);
      }
    } else {
      const exX = originX + ex.index * cellSize;
      const dh = h - (originY + boardH) + 20;
      g.fillStyle(0x363e47, 1);
      g.fillRect(exX, originY + boardH - 1, cellSize, dh);

      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(exX - shoulder, originY + boardH, shoulder, dh);
      g.fillRect(exX + cellSize, originY + boardH, shoulder, dh);
      g.lineStyle(2, 0xc1c8c2, 1);
      g.lineBetween(exX - shoulder, originY + boardH + curb, exX - shoulder, h + 20);
      g.lineBetween(exX + cellSize + shoulder, originY + boardH + curb, exX + cellSize + shoulder, h + 20);

      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? (isHeroExit ? 0xe04632 : 0xe3a52d) : 0x23282e, 1);
        g.fillRect(exX - 8, originY + boardH + i * 7, 8, 7);
        g.fillRect(exX + cellSize, originY + boardH + i * 7, 8, 7);
      }

      g.fillStyle(0xe8e4d8, isHeroExit ? 0.28 : 0.16);
      for (let i = 0; i < zebraCount; i++) {
        const zx = exX + zebraStep * 0.4 + i * zebraStep;
        g.fillRect(zx, originY + boardH - 9, zebraStep * 0.55, 7);
      }
    }
  }

  private drawEntranceDriveway(
    g: Phaser.GameObjects.Graphics,
    ent: ParkingEntrance,
    originX: number,
    originY: number,
    boardW: number,
    boardH: number,
    cellSize: number,
    curb: number,
    w: number,
    h: number
  ): void {
    const shoulder = Math.max(5, curb * 0.34);
    const roadColor = 0x3b444e;
    const stripeCount = 3;

    if (ent.dir === 'left') {
      const ey = originY + ent.index * cellSize;
      const dw = originX + 20;
      g.fillStyle(roadColor, 1);
      g.fillRect(-20, ey + 2, dw + 1, cellSize - 4);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(-20, ey - shoulder, dw, shoulder + 2);
      g.fillRect(-20, ey + cellSize - 2, dw, shoulder + 2);
      g.lineStyle(1.5, 0xb8c0ba, 0.9);
      g.lineBetween(-20, ey - shoulder, originX - curb, ey - shoulder);
      g.lineBetween(-20, ey + cellSize + shoulder, originX - curb, ey + cellSize + shoulder);
      // Dashed centerline guiding incoming cars toward the curb
      g.lineStyle(2, 0x8eaeb8, 0.4);
      for (let x = originX - 18; x > 0; x -= 18) {
        g.lineBetween(x, ey + cellSize / 2, x - 9, ey + cellSize / 2);
      }
      // Subtle amber curb bollards distinguishing IN lane from the red/white hero EXIT
      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? 0xd98e1e : 0x2a3138, 1);
        g.fillRect(originX - (i + 1) * 6, ey - 4, 6, 5);
        g.fillRect(originX - (i + 1) * 6, ey + cellSize - 1, 6, 5);
      }
    } else if (ent.dir === 'right') {
      const ey = originY + ent.index * cellSize;
      const dw = w - (originX + boardW) + 20;
      g.fillStyle(roadColor, 1);
      g.fillRect(originX + boardW - 1, ey + 2, dw, cellSize - 4);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(originX + boardW, ey - shoulder, dw, shoulder + 2);
      g.fillRect(originX + boardW, ey + cellSize - 2, dw, shoulder + 2);
      g.lineStyle(1.5, 0xb8c0ba, 0.9);
      g.lineBetween(originX + boardW + curb, ey - shoulder, w + 20, ey - shoulder);
      g.lineBetween(originX + boardW + curb, ey + cellSize + shoulder, w + 20, ey + cellSize + shoulder);
      g.lineStyle(2, 0x8eaeb8, 0.4);
      for (let x = originX + boardW + 18; x < w; x += 18) {
        g.lineBetween(x, ey + cellSize / 2, x + 9, ey + cellSize / 2);
      }
      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? 0xd98e1e : 0x2a3138, 1);
        g.fillRect(originX + boardW + i * 6, ey - 4, 6, 5);
        g.fillRect(originX + boardW + i * 6, ey + cellSize - 1, 6, 5);
      }
    } else if (ent.dir === 'up') {
      const exX = originX + ent.index * cellSize;
      const dh = originY + 20;
      g.fillStyle(roadColor, 1);
      g.fillRect(exX + 2, -20, cellSize - 4, dh + 1);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(exX - shoulder, -20, shoulder + 2, dh);
      g.fillRect(exX + cellSize - 2, -20, shoulder + 2, dh);
      g.lineStyle(1.5, 0xb8c0ba, 0.9);
      g.lineBetween(exX - shoulder, -20, exX - shoulder, originY - curb);
      g.lineBetween(exX + cellSize + shoulder, -20, exX + cellSize + shoulder, originY - curb);
      g.lineStyle(2, 0x8eaeb8, 0.4);
      for (let y = originY - 18; y > 0; y -= 18) {
        g.lineBetween(exX + cellSize / 2, y, exX + cellSize / 2, y - 9);
      }
      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? 0xd98e1e : 0x2a3138, 1);
        g.fillRect(exX - 4, originY - (i + 1) * 6, 5, 6);
        g.fillRect(exX + cellSize - 1, originY - (i + 1) * 6, 5, 6);
      }
    } else {
      const exX = originX + ent.index * cellSize;
      const dh = h - (originY + boardH) + 20;
      g.fillStyle(roadColor, 1);
      g.fillRect(exX + 2, originY + boardH - 1, cellSize - 4, dh);
      g.fillStyle(PALETTE.sidewalkHex, 1);
      g.fillRect(exX - shoulder, originY + boardH, shoulder + 2, dh);
      g.fillRect(exX + cellSize - 2, originY + boardH, shoulder + 2, dh);
      g.lineStyle(1.5, 0xb8c0ba, 0.9);
      g.lineBetween(exX - shoulder, originY + boardH + curb, exX - shoulder, h + 20);
      g.lineBetween(exX + cellSize + shoulder, originY + boardH + curb, exX + cellSize + shoulder, h + 20);
      g.lineStyle(2, 0x8eaeb8, 0.4);
      for (let y = originY + boardH + 18; y < h; y += 18) {
        g.lineBetween(exX + cellSize / 2, y, exX + cellSize / 2, y + 9);
      }
      for (let i = 0; i < stripeCount; i++) {
        g.fillStyle(i % 2 === 0 ? 0xd98e1e : 0x2a3138, 1);
        g.fillRect(exX - 4, originY + boardH + i * 6, 5, 6);
        g.fillRect(exX + cellSize - 1, originY + boardH + i * 6, 5, 6);
      }
    }
  }

  private positionExitLabel(
    targetExit: BoundaryExit,
    originX: number,
    originY: number,
    boardW: number,
    boardH: number,
    cellSize: number,
    w: number,
    h: number
  ): void {
    this.exitSignText.setFontSize(Math.max(10, Math.round(cellSize * 0.17)));
    if (targetExit.dir === 'right') {
      const space = w - (originX + boardW);
      this.exitSignText.setVisible(space > cellSize * 1.45);
      this.exitSignText.setPosition(
        originX + boardW + Math.min(space * 0.62, cellSize * 1.15),
        originY + (targetExit.index + 0.5) * cellSize
      );
      this.exitSignText.setAngle(0);
    } else if (targetExit.dir === 'left') {
      const space = originX;
      this.exitSignText.setVisible(space > cellSize * 1.45);
      this.exitSignText.setPosition(
        originX - Math.min(space * 0.62, cellSize * 1.15),
        originY + (targetExit.index + 0.5) * cellSize
      );
      this.exitSignText.setAngle(0);
    } else if (targetExit.dir === 'up') {
      this.exitSignText.setVisible(false);
    } else {
      const space = h - (originY + boardH);
      this.exitSignText.setVisible(space > cellSize * 1.55);
      this.exitSignText.setPosition(
        originX + (targetExit.index + 0.5) * cellSize,
        originY + boardH + Math.min(space * 0.64, cellSize * 1.05)
      );
      this.exitSignText.setAngle(0);
    }
  }

  private rebuildBarrierGate(): void {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const { dir, index } = this.getTargetExit();
    let pivotX = 0;
    let pivotY = 0;
    let armDx = 0;
    let armDy = 0;

    const armLen = cellSize + 4;
    if (dir === 'right') {
      pivotX = originX + cols * cellSize + 8;
      pivotY = originY + index * cellSize - 2;
      armDy = armLen;
    } else if (dir === 'left') {
      pivotX = originX - 8;
      pivotY = originY + index * cellSize - 2;
      armDy = armLen;
    } else if (dir === 'up') {
      pivotX = originX + index * cellSize - 2;
      pivotY = originY - 8;
      armDx = armLen;
    } else {
      pivotX = originX + index * cellSize - 2;
      pivotY = originY + rows * cellSize + 8;
      armDx = armLen;
    }

    this.barrierPivot.setPosition(pivotX, pivotY);
    this.barrierPivot.removeAll(true);

    const arm = this.add.graphics();
    const stripes = 5;
    if (armDy > 0) {
      arm.fillStyle(0x12181e, 0.28);
      arm.fillRoundedRect(2, 2, 8, armDy, 4);
      const seg = armDy / stripes;
      for (let i = 0; i < stripes; i++) {
        arm.fillStyle(i % 2 === 0 ? 0xf8f5ec : 0xe04632, 1);
        arm.fillRect(-3.5, i * seg, 7, seg + 0.5);
      }
      arm.lineStyle(1, 0x22282e, 0.55);
      arm.strokeRect(-3.5, 0, 7, armDy);
    } else {
      arm.fillStyle(0x12181e, 0.28);
      arm.fillRoundedRect(2, 2, armDx, 8, 4);
      const seg = armDx / stripes;
      for (let i = 0; i < stripes; i++) {
        arm.fillStyle(i % 2 === 0 ? 0xf8f5ec : 0xe04632, 1);
        arm.fillRect(i * seg, -3.5, seg + 0.5, 7);
      }
      arm.lineStyle(1, 0x22282e, 0.55);
      arm.strokeRect(0, -3.5, armDx, 7);
    }
    this.barrierPivot.add(arm);

    const cap = this.add.graphics();
    cap.fillStyle(0x283038, 1);
    cap.fillCircle(0, 0, 8);
    cap.fillStyle(0xf8f5ec, 1);
    cap.fillCircle(0, 0, 3);
    this.barrierPivot.add(cap);
    this.barrierPivot.setRotation(this.barrierOpenAngle);
  }

  private drawBarrierLed(): void {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const { dir, index } = this.getTargetExit();
    let lx = 0;
    let ly = 0;
    if (dir === 'right') {
      lx = originX + cols * cellSize + 8;
      ly = originY + index * cellSize - 12;
    } else if (dir === 'left') {
      lx = originX - 8;
      ly = originY + index * cellSize - 12;
    } else if (dir === 'up') {
      lx = originX + index * cellSize - 12;
      ly = originY - 8;
    } else {
      lx = originX + index * cellSize - 12;
      ly = originY + rows * cellSize + 8;
    }

    const g = this.barrierLed;
    g.clear();
    const isOpen = this.exitIsClear || this.won;
    const color = isOpen ? 0x2ecc71 : 0xe04632;
    const pulse = (Math.sin(this.arrowPhase * 1.6) + 1) / 2;
    g.fillStyle(color, 0.25 + pulse * 0.3);
    g.fillCircle(lx, ly, 6);
    g.fillStyle(color, 1);
    g.fillCircle(lx, ly, 3);
  }

  private drawExitArrows(): void {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const g = this.exitArrows;
    g.clear();

    const targetExit = this.getTargetExit();
    const exitedOthers = countExitedOthers(this.vehiclesState);

    for (const ex of this.level.exits) {
      if (ex.blocked) continue;
      const gateStatus = getExitGateStatus(ex, this.moves, exitedOthers);
      const isHeroExit = ex.dir === targetExit.dir && ex.index === targetExit.index;
      const laneOpen = this.openExitKeys.has(`${ex.dir}:${ex.index}`);
      const heroReady = isHeroExit && (this.exitIsClear || this.won);
      const color = !gateStatus.open
        ? gateStatus.reason === 'red'
          ? 0xe04632
          : 0xcf9a36
        : heroReady
        ? 0x2ecc71
        : 0xe3a52d;

      for (let i = 0; i < 2; i++) {
        const wave = (Math.sin(this.arrowPhase - i * 1.0) + 1) / 2;
        const alpha = heroReady
          ? 0.5 + wave * 0.5
          : laneOpen
          ? 0.38 + wave * 0.48
          : isHeroExit
          ? 0.22 + wave * 0.24
          : 0.14 + wave * 0.18;

        const offset = Math.max(12, cellSize * 0.2) + i * (cellSize * 0.21);
        const sz = cellSize * 0.125;
        g.lineStyle(Math.max(2.5, cellSize * 0.048), color, alpha);

        if (ex.dir === 'right') {
          const ax = originX + cols * cellSize + offset;
          const ay = originY + (ex.index + 0.5) * cellSize;
          g.beginPath();
          g.moveTo(ax - sz * 0.45, ay - sz);
          g.lineTo(ax + sz * 0.45, ay);
          g.lineTo(ax - sz * 0.45, ay + sz);
          g.strokePath();
        } else if (ex.dir === 'left') {
          const ax = originX - offset;
          const ay = originY + (ex.index + 0.5) * cellSize;
          g.beginPath();
          g.moveTo(ax + sz * 0.45, ay - sz);
          g.lineTo(ax - sz * 0.45, ay);
          g.lineTo(ax + sz * 0.45, ay + sz);
          g.strokePath();
        } else if (ex.dir === 'up') {
          const ax = originX + (ex.index + 0.5) * cellSize;
          const ay = originY - offset;
          g.beginPath();
          g.moveTo(ax - sz, ay + sz * 0.45);
          g.lineTo(ax, ay - sz * 0.45);
          g.lineTo(ax + sz, ay + sz * 0.45);
          g.strokePath();
        } else {
          const ax = originX + (ex.index + 0.5) * cellSize;
          const ay = originY + rows * cellSize + offset;
          g.beginPath();
          g.moveTo(ax - sz, ay - sz * 0.45);
          g.lineTo(ax, ay + sz * 0.45);
          g.lineTo(ax + sz, ay - sz * 0.45);
          g.strokePath();
        }
      }
    }
  }

  private drawRailHighlight(): void {
    const g = this.railHighlight;
    g.clear();
    const activeId = this.draggingId ?? this.selectedId;
    if (!activeId || this.won || this.timedOut || this.paused) return;

    const v = this.vehiclesState.find((item) => item.id === activeId && !item.exited);
    if (!v) return;
    const bounds = getMoveBounds(
      this.vehiclesState,
      v.id,
      this.level.cols,
      this.level.rows,
      this.level.exits,
      this.getRuleContext()
    );

    const { originX, originY, cellSize } = this.metrics;
    let rx: number, ry: number, rw: number, rh: number;

    if (v.orientation === 'h') {
      rx = originX + bounds.minX * cellSize + 4;
      ry = originY + v.y * cellSize + 6;
      rw = (bounds.maxX - bounds.minX + v.length) * cellSize - 8;
      rh = cellSize - 12;
    } else {
      rx = originX + v.x * cellSize + 6;
      ry = originY + bounds.minY * cellSize + 4;
      rw = cellSize - 12;
      rh = (bounds.maxY - bounds.minY + v.length) * cellSize - 8;
    }

    const canMove = bounds.maxSteps > 0 || bounds.maxBackSteps > 0 || bounds.canExit;
    const color = v.isTarget ? 0xe04632 : bounds.canExit ? 0xe3a52d : 0xf8f5ec;
    g.fillStyle(color, canMove ? (this.draggingId ? 0.16 : 0.1) : 0.05);
    g.fillRoundedRect(rx, ry, rw, rh, 12);

    if (canMove) {
      g.lineStyle(2, color, this.draggingId ? 0.46 : 0.25);
      g.strokeRoundedRect(rx, ry, rw, rh, 12);
    }
  }

  private updateSelectionVisuals(): void {
    this.vehicleSprites.forEach((sprite, id) => {
      sprite.setInteractionState(id === this.selectedId, id === this.hoveredId);
    });
  }

  // ---- Input Handling: Mouse & Touch Drag (Forward & Backward) ----

  private onVehiclePointerDown(vehicleId: string, pointer: Phaser.Input.Pointer): void {
    if (this.paused || this.won || this.timedOut) return;
    gameAudio.unlock();

    const v = this.vehiclesState.find((item) => item.id === vehicleId && !item.exited);
    if (!v) return;

    this.selectedId = vehicleId;
    this.draggingId = vehicleId;
    this.dragMoved = false;
    this.dragStartPointer = { x: pointer.x, y: pointer.y };
    this.dragStartGrid = { x: v.x, y: v.y };
    this.dragBounds = getMoveBounds(
      this.vehiclesState,
      vehicleId,
      this.level.cols,
      this.level.rows,
      this.level.exits,
      this.getRuleContext()
    );

    const sprite = this.vehicleSprites.get(vehicleId);
    if (sprite) {
      sprite.setDepth(v.isTarget ? 22 : 20);
      sprite.playLift(true);
    }

    const profile = getEngineSoundProfile(v.style, v.length, v.rule);
    gameAudio.setIdleVehicleProfile(v.style, v.length, v.rule);
    gameAudio.playSelect(profile);
    this.updateSelectionVisuals();
    this.drawRailHighlight();
    this.drawMechanicsOverlay();
    this.emitSnapshot();
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingId || this.paused || this.won || this.timedOut) return;
    const v = this.vehiclesState.find((item) => item.id === this.draggingId && !item.exited);
    const sprite = this.vehicleSprites.get(this.draggingId);
    if (!v || !sprite) return;

    const { cellSize } = this.metrics;
    const dxPx = pointer.x - this.dragStartPointer.x;
    const dyPx = pointer.y - this.dragStartPointer.y;
    if (Math.hypot(dxPx, dyPx) > 4) {
      this.dragMoved = true;
    }

    const { dx, dy } = dirVector(v.dir);
    const extraExitCells = this.dragBounds.canExit ? 0.55 : 0;
    const minAllowed = -this.dragBounds.maxBackSteps;
    const maxAllowed = this.dragBounds.maxSteps + extraExitCells;

    const profile = getEngineSoundProfile(v.style, v.length, v.rule);
    if (v.orientation === 'h') {
      const rawGX = this.dragStartGrid.x + dxPx / cellSize;
      const forwardDelta = (rawGX - this.dragStartGrid.x) * dx;
      const clampedDelta = Phaser.Math.Clamp(forwardDelta, minAllowed, maxAllowed);
      const clampedGX = this.dragStartGrid.x + clampedDelta * dx;
      const center = sprite.getGridCenter(clampedGX, v.y);

      let resistance = 0;
      if (forwardDelta < minAllowed - 0.02) {
        resistance = Math.max(-0.14, (forwardDelta - minAllowed) * 0.25) * dx * cellSize;
        this.tryBumpSound(profile);
      } else if (!this.dragBounds.canExit && forwardDelta > this.dragBounds.maxSteps + 0.02) {
        resistance =
          Math.min(0.14, (forwardDelta - this.dragBounds.maxSteps) * 0.25) * dx * cellSize;
        this.tryBumpSound(profile);
      }
      sprite.setDragVisualPosition(center.x + resistance, center.y);
      const speedNorm = Math.min(1, Math.hypot(pointer.velocity?.x ?? 0, pointer.velocity?.y ?? 0) / 900);
      gameAudio.updateDragRoll(Math.abs(resistance) > 1 ? 0.05 : speedNorm, profile);
    } else {
      const rawGY = this.dragStartGrid.y + dyPx / cellSize;
      const forwardDelta = (rawGY - this.dragStartGrid.y) * dy;
      const clampedDelta = Phaser.Math.Clamp(forwardDelta, minAllowed, maxAllowed);
      const clampedGY = this.dragStartGrid.y + clampedDelta * dy;
      const center = sprite.getGridCenter(v.x, clampedGY);

      let resistance = 0;
      if (forwardDelta < minAllowed - 0.02) {
        resistance = Math.max(-0.14, (forwardDelta - minAllowed) * 0.25) * dy * cellSize;
        this.tryBumpSound(profile);
      } else if (!this.dragBounds.canExit && forwardDelta > this.dragBounds.maxSteps + 0.02) {
        resistance =
          Math.min(0.14, (forwardDelta - this.dragBounds.maxSteps) * 0.25) * dy * cellSize;
        this.tryBumpSound(profile);
      }
      sprite.setDragVisualPosition(center.x, center.y + resistance);
      const speedNorm = Math.min(1, Math.hypot(pointer.velocity?.x ?? 0, pointer.velocity?.y ?? 0) / 900);
      gameAudio.updateDragRoll(Math.abs(resistance) > 1 ? 0.05 : speedNorm, profile);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.draggingId) return;
    const id = this.draggingId;
    this.draggingId = null;
    gameAudio.stopDragRoll();

    const v = this.vehiclesState.find((item) => item.id === id && !item.exited);
    const sprite = this.vehicleSprites.get(id);
    if (!v || !sprite) return;

    sprite.setDepth(v.isTarget ? 12 : 10);
    sprite.playLift(false);

    if (!this.dragMoved) {
      // Tap/click on an unobstructed exit vehicle drives it right out the gate!
      if (this.dragBounds.canExit) {
        this.commitExit(id);
      } else {
        sprite.syncState(v, true);
      }
      this.drawRailHighlight();
      return;
    }

    const { cellSize } = this.metrics;
    const dxPx = pointer.x - this.dragStartPointer.x;
    const dyPx = pointer.y - this.dragStartPointer.y;
    const { dx, dy } = dirVector(v.dir);
    const forwardDelta =
      v.orientation === 'h' ? (dxPx / cellSize) * dx : (dyPx / cellSize) * dy;

    if (this.dragBounds.canExit && forwardDelta >= this.dragBounds.maxSteps + 0.3) {
      this.commitExit(id);
      this.drawRailHighlight();
      return;
    }

    const targetSteps = Phaser.Math.Clamp(
      Math.round(forwardDelta),
      -this.dragBounds.maxBackSteps,
      this.dragBounds.maxSteps
    );
    const targetX = this.dragStartGrid.x + dx * targetSteps;
    const targetY = this.dragStartGrid.y + dy * targetSteps;

    if (targetX !== v.x || targetY !== v.y) {
      this.commitMove(id, targetX, targetY);
    } else {
      sprite.syncState(v, true);
      sprite.flashBrakes(190);
      if (Math.abs(v.orientation === 'h' ? dxPx : dyPx) > cellSize * 0.22) {
        this.tryBumpSound(getEngineSoundProfile(v.style, v.length, v.rule));
      }
    }
    this.drawRailHighlight();
  }

  private tryBumpSound(profile?: ReturnType<typeof getEngineSoundProfile>): void {
    const now = this.time.now;
    if (now - this.lastBumpTime > 260) {
      this.lastBumpTime = now;
      gameAudio.playBump(profile);
      gameAudio.playBlockedHorn(profile);
    }
  }

  // ---- Input Handling: Keyboard ----

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.scene.isPaused('GameScene')) return;

    const key = e.key.toLowerCase();

    if (key === 'm') {
      this.callbacks.onToggleMute();
      return;
    }

    if (key === 'escape' || key === 'p') {
      if (!this.won && !this.timedOut) {
        e.preventDefault();
        this.callbacks.onTogglePause();
      }
      return;
    }

    if (this.paused || this.won || this.timedOut) return;

    if (key === 'z' || key === 'u') {
      e.preventDefault();
      this.performUndo();
      return;
    }

    if (key === 'h') {
      e.preventDefault();
      if (this.callbacks.onRequestHint) {
        this.callbacks.onRequestHint();
      } else {
        this.requestHint();
      }
      return;
    }

    if (key === 'r') {
      e.preventDefault();
      this.restartLevel();
      return;
    }

    if (e.key === 'Tab' || key === 'q' || key === 'e') {
      e.preventDefault();
      this.cycleSelection(e.shiftKey || key === 'q' ? -1 : 1);
      return;
    }

    let dirX = 0;
    let dirY = 0;
    if (e.key === 'ArrowLeft' || key === 'a') dirX = -1;
    else if (e.key === 'ArrowRight' || key === 'd') dirX = 1;
    else if (e.key === 'ArrowUp' || key === 'w') dirY = -1;
    else if (e.key === 'ArrowDown' || key === 's') dirY = 1;

    if (dirX !== 0 || dirY !== 0) {
      e.preventDefault();
      gameAudio.unlock();
      this.handleDirectionalKey(dirX, dirY);
    }
  }

  private cycleSelection(step: number): void {
    const ids = this.vehiclesState.filter((v) => !v.exited).map((v) => v.id);
    if (ids.length === 0) return;
    const idx = this.selectedId ? ids.indexOf(this.selectedId) : -1;
    const nextIdx = (idx + step + ids.length) % ids.length;
    this.selectedId = ids[nextIdx];
    const sel = this.vehiclesState.find((item) => item.id === this.selectedId);
    if (sel) {
      gameAudio.setIdleVehicleProfile(sel.style, sel.length, sel.rule);
      gameAudio.playSelect(getEngineSoundProfile(sel.style, sel.length, sel.rule));
    } else {
      gameAudio.playSelect();
    }
    this.updateSelectionVisuals();
    this.drawRailHighlight();
    this.drawMechanicsOverlay();
    this.emitSnapshot();
  }

  private handleDirectionalKey(dirX: number, dirY: number): void {
    const activeVehicles = this.vehiclesState.filter((v) => !v.exited);
    const selected =
      activeVehicles.find((v) => v.id === this.selectedId) ?? activeVehicles[0];
    if (!selected) return;

    const vDir = dirVector(selected.dir);
    const isForwardKey = dirX === vDir.dx && dirY === vDir.dy;
    const isReverseKey = dirX === -vDir.dx && dirY === -vDir.dy;

    if (isForwardKey) {
      const bounds = getMoveBounds(
        this.vehiclesState,
        selected.id,
        this.level.cols,
        this.level.rows,
        this.level.exits,
        this.getRuleContext()
      );
      if (bounds.canExit && bounds.maxSteps === 0) {
        this.commitExit(selected.id);
        return;
      }
      if (bounds.maxSteps >= 1) {
        this.commitMove(selected.id, selected.x + dirX, selected.y + dirY);
        return;
      }
      const sprite = this.vehicleSprites.get(selected.id);
      const profile = getEngineSoundProfile(selected.style, selected.length, selected.rule);
      sprite?.playBump(dirX, dirY);
      gameAudio.playBump(profile);
      gameAudio.playBlockedHorn(profile);
      return;
    }

    if (isReverseKey) {
      const bounds = getMoveBounds(
        this.vehiclesState,
        selected.id,
        this.level.cols,
        this.level.rows,
        this.level.exits,
        this.getRuleContext()
      );
      if (bounds.maxBackSteps >= 1) {
        this.commitMove(selected.id, selected.x + dirX, selected.y + dirY);
        return;
      }
      const sprite = this.vehicleSprites.get(selected.id);
      const profile = getEngineSoundProfile(selected.style, selected.length, selected.rule);
      sprite?.playBump(dirX, dirY);
      gameAudio.playBump(profile);
      gameAudio.playBlockedHorn(profile);
      return;
    }

    // Perpendicular arrow switches focus intuitively to nearest un-exited vehicle
    const curCX = selected.x + (selected.orientation === 'h' ? selected.length / 2 : 0.5);
    const curCY = selected.y + (selected.orientation === 'v' ? selected.length / 2 : 0.5);

    let bestId: string | null = null;
    let bestScore = Infinity;
    for (const candidate of activeVehicles) {
      if (candidate.id === selected.id) continue;
      const cX = candidate.x + (candidate.orientation === 'h' ? candidate.length / 2 : 0.5);
      const cY = candidate.y + (candidate.orientation === 'v' ? candidate.length / 2 : 0.5);
      const dx = cX - curCX;
      const dy = cY - curCY;
      const proj = dx * dirX + dy * dirY;
      if (proj <= 0.25) continue;
      const perp = Math.abs(dx * dirY - dy * dirX);
      const score = proj + perp * 1.6;
      if (score < bestScore) {
        bestScore = score;
        bestId = candidate.id;
      }
    }

    if (bestId) {
      this.selectedId = bestId;
      const sel = this.vehiclesState.find((item) => item.id === bestId);
      if (sel) {
        gameAudio.setIdleVehicleProfile(sel.style, sel.length, sel.rule);
        gameAudio.playSelect(getEngineSoundProfile(sel.style, sel.length, sel.rule));
      } else {
        gameAudio.playSelect();
      }
      this.updateSelectionVisuals();
      this.drawRailHighlight();
      this.drawMechanicsOverlay();
      this.emitSnapshot();
    } else {
      this.cycleSelection(dirX + dirY);
    }
  }

  // ---- Move Commit, Exit, & Win Celebration ----

  private commitMove(vehicleId: string, targetX: number, targetY: number): void {
    const { vehicles, record, queueCursors, spawnedVehicles } = applyMove(
      this.vehiclesState,
      vehicleId,
      targetX,
      targetY,
      this.level.cols,
      this.level.rows,
      this.level.exits,
      { ctx: this.getRuleContext() }
    );
    if (!record) return;

    this.vehiclesState = vehicles;
    if (queueCursors) this.queueCursors = queueCursors;
    this.history = [...this.history, record];
    this.moves += 1;
    this.activeHint = null;

    const updated = this.vehiclesState.find((v) => v.id === vehicleId);
    const sprite = this.vehicleSprites.get(vehicleId);
    if (sprite && updated) {
      const markCb: TireMarkCallback = (wx, wy, ang, tw, al) =>
        this.recordTireMark(wx, wy, ang, tw, al);
      if (record.exitedOnMove) {
        if (updated.isTarget) {
          sprite.syncState({ ...updated, exited: false }, true);
        } else {
          sprite.syncState(updated, true, markCb);
        }
      } else {
        sprite.syncState(updated, true);
      }

      const dist = Math.abs(record.toX - record.fromX) + Math.abs(record.toY - record.fromY);
      const profile = getEngineSoundProfile(updated.style, updated.length, updated.rule);
      const { dx, dy } = dirVector(updated.dir);
      const isReverse =
        (record.toX - record.fromX) * dx + (record.toY - record.fromY) * dy < 0;
      gameAudio.playSlide(Math.max(1, dist), profile, isReverse);

      const tailX =
        this.metrics.originX +
        (record.fromX + (updated.orientation === 'h' ? updated.length / 2 : 0.5)) *
          this.metrics.cellSize;
      const tailY =
        this.metrics.originY +
        (record.fromY + (updated.orientation === 'v' ? updated.length / 2 : 0.5)) *
          this.metrics.cellSize;
      this.dustEmitter.emitParticleAt(tailX, tailY, 4);
    }

    this.spawnQueueSprites(spawnedVehicles);
    this.refreshExitStatus();
    this.refreshTutorialHint();
    this.drawMechanicsOverlay();
    this.emitSnapshot();

    if (isWinningPosition(this.vehiclesState)) {
      this.triggerWinSequence();
    } else if (record.exitedOnMove) {
      const exitedV = this.vehiclesState.find((v) => v.id === vehicleId);
      const profile = exitedV
        ? getEngineSoundProfile(exitedV.style, exitedV.length, exitedV.rule)
        : undefined;
      gameAudio.playVehicleExit(profile, Boolean(exitedV?.isTarget));
      this.advanceSelectionAfterExit(vehicleId);
    }
  }

  private commitExit(vehicleId: string): void {
    const { vehicles, record, queueCursors, spawnedVehicles } = applyMove(
      this.vehiclesState,
      vehicleId,
      0,
      0,
      this.level.cols,
      this.level.rows,
      this.level.exits,
      { exit: true, ctx: this.getRuleContext() }
    );
    if (!record) return;

    this.vehiclesState = vehicles;
    if (queueCursors) this.queueCursors = queueCursors;
    this.history = [...this.history, record];
    this.moves += 1;
    this.activeHint = null;

    const updated = this.vehiclesState.find((v) => v.id === vehicleId);
    const sprite = this.vehicleSprites.get(vehicleId);
    if (sprite && updated) {
      const markCb: TireMarkCallback = (wx, wy, ang, tw, al) =>
        this.recordTireMark(wx, wy, ang, tw, al);
      if (updated.isTarget) {
        sprite.syncState({ ...updated, exited: false }, false);
      } else {
        sprite.syncState(updated, true, markCb);
      }

      const tailX =
        this.metrics.originX +
        (record.fromX + (updated.orientation === 'h' ? updated.length / 2 : 0.5)) *
          this.metrics.cellSize;
      const tailY =
        this.metrics.originY +
        (record.fromY + (updated.orientation === 'v' ? updated.length / 2 : 0.5)) *
          this.metrics.cellSize;
      this.dustEmitter.emitParticleAt(tailX, tailY, 5);
    }

    this.spawnQueueSprites(spawnedVehicles);
    this.refreshExitStatus();
    this.refreshTutorialHint();
    this.drawMechanicsOverlay();
    this.emitSnapshot();

    if (isWinningPosition(this.vehiclesState)) {
      this.triggerWinSequence();
    } else {
      const exitedV = this.vehiclesState.find((v) => v.id === vehicleId);
      const profile = exitedV
        ? getEngineSoundProfile(exitedV.style, exitedV.length, exitedV.rule)
        : undefined;
      gameAudio.playVehicleExit(profile, Boolean(exitedV?.isTarget));
      this.advanceSelectionAfterExit(vehicleId);
    }
  }

  private spawnQueueSprites(spawned?: VehicleState[]): void {
    if (!spawned || spawned.length === 0) return;
    const markCb: TireMarkCallback = (wx, wy, ang, tw, al) =>
      this.recordTireMark(wx, wy, ang, tw, al);
    for (const sv of spawned) {
      const sp = this.createVehicleSprite(sv);
      const ent = this.level.entrances?.find((e) => e.id === sv.fromEntranceId);
      if (ent) {
        sp.animateSpawnFromEntrance(ent.dir, 580, markCb);
      }
      const { originX, originY, cellSize } = this.metrics;
      const destX =
        originX + (sv.x + (sv.orientation === 'h' ? sv.length / 2 : 0.5)) * cellSize;
      const destY =
        originY + (sv.y + (sv.orientation === 'v' ? sv.length / 2 : 0.5)) * cellSize;
      this.time.delayedCall(380, () => {
        if (this.scene && this.dustEmitter && this.dustEmitter.active) {
          this.dustEmitter.emitParticleAt(destX, destY, 5);
        }
      });
    }
    const first = spawned[0];
    gameAudio.playQueueArrive(getEngineSoundProfile(first.style, first.length, first.rule));
  }

  private advanceSelectionAfterExit(exitedId: string): void {
    if (this.selectedId === exitedId) {
      const remaining = this.vehiclesState.find((v) => !v.exited);
      this.selectedId = remaining ? remaining.id : null;
    }
    this.updateSelectionVisuals();
    this.drawRailHighlight();
    this.emitSnapshot();
  }

  private handleTimeout(): void {
    if (this.won || this.timedOut) return;
    this.timedOut = true;
    this.activeHint = null;
    this.draggingId = null;
    this.elapsedMs = this.timeLimitMs;
    this.lastReportedRemainingSec = 0;
    this.drawRailHighlight();
    this.renderTutorialVisuals();
    gameAudio.stopDragRoll();
    gameAudio.setIdleEngineMuted(true);
    gameAudio.playTimeout();
    this.emitSnapshot();
    this.callbacks.onLevelTimeout({
      levelId: this.level.id,
      timeLimitMs: this.timeLimitMs,
    });
  }

  private triggerWinSequence(): void {
    if (this.won || this.timedOut) return;
    this.won = true;
    this.activeHint = null;
    this.draggingId = null;
    gameAudio.stopDragRoll();
    gameAudio.setIdleEngineMuted(true);
    this.drawRailHighlight();

    const hero = this.vehicleSprites.get('hero');
    const finalElapsed = this.timerEnabled
      ? Math.min(this.elapsedMs, this.timeLimitMs)
      : this.elapsedMs;
    const remainingMs = this.timerEnabled ? Math.max(0, this.timeLimitMs - finalElapsed) : 0;
    const stars = this.timerEnabled
      ? calculateTimeStars(remainingMs, this.timeLimitMs)
      : calculateMoveStars(this.moves, this.level.par);
    const finalMoves = this.moves;
    const finalLevelId = this.level.id;

    gameAudio.playVehicleExit(getEngineSoundProfile('hero', 2), true);
    this.time.delayedCall(220, () => gameAudio.playLevelComplete());

    const targetExit = this.getTargetExit();
    if (hero) {
      const { destX, destY, burstX, burstY } = this.getWinAnimationCoords(
        targetExit.dir,
        targetExit.index,
        hero
      );
      const { dx, dy } = dirVector(targetExit.dir);
      const heading = Math.atan2(dy, dx);
      this.recordTireMark(hero.x, hero.y, heading, this.metrics.cellSize * 0.66, 0.24);
      this.recordTireMark(
        hero.x + dx * this.metrics.cellSize * 0.3,
        hero.y + dy * this.metrics.cellSize * 0.3,
        heading,
        this.metrics.cellSize * 0.66,
        0.18
      );
      hero.animateTo(destX, destY, 620, 'Quad.easeIn');
      this.confettiEmitter.emitParticleAt(burstX, burstY, 34);
    }

    this.winDelayTimer = this.time.delayedCall(640, () => {
      this.winDelayTimer = null;
      this.callbacks.onLevelComplete({
        levelId: finalLevelId,
        moves: finalMoves,
        par: this.level.par,
        elapsedMs: finalElapsed,
        timeLimitMs: this.timeLimitMs,
        remainingMs,
        stars,
      });
    });
  }

  private getWinAnimationCoords(
    dir: CardinalDir,
    laneIndex: number,
    hero: VehicleSprite
  ): { destX: number; destY: number; burstX: number; burstY: number } {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const pad = cellSize * 2.2;
    if (dir === 'right') {
      return {
        destX: this.scale.width + pad,
        destY: hero.y,
        burstX: originX + cols * cellSize + 10,
        burstY: originY + (laneIndex + 0.5) * cellSize,
      };
    }
    if (dir === 'left') {
      return {
        destX: -pad,
        destY: hero.y,
        burstX: originX - 10,
        burstY: originY + (laneIndex + 0.5) * cellSize,
      };
    }
    if (dir === 'up') {
      return {
        destX: hero.x,
        destY: -pad,
        burstX: originX + (laneIndex + 0.5) * cellSize,
        burstY: originY - 10,
      };
    }
    return {
      destX: hero.x,
      destY: this.scale.height + pad,
      burstX: originX + (laneIndex + 0.5) * cellSize,
      burstY: originY + rows * cellSize + 10,
    };
  }

  private renderTutorialVisuals(): void {
    const guide = this.tutorialGuideLayer;
    const tapRing = this.tutorialTapRing;
    guide.clear();
    tapRing.clear();

    if (this.paused || this.won || this.timedOut) {
      this.tutorialHand.setVisible(false);
      return;
    }

    const drawChevronPath = (
      startPt: { x: number; y: number },
      endPt: { x: number; y: number },
      dir: CardinalDir,
      isExit: boolean
    ) => {
      const { dx, dy } = dirVector(dir);
      const { cellSize } = this.metrics;
      const chevCount = 2;
      for (let i = 0; i < chevCount; i++) {
        const frac = (i + 1) / (chevCount + 1);
        const cx = Phaser.Math.Linear(startPt.x, endPt.x, frac);
        const cy = Phaser.Math.Linear(startPt.y, endPt.y, frac);
        const sz = cellSize * 0.14;
        const cAlpha = 0.45 + 0.45 * ((Math.sin(this.arrowPhase * 1.8 - i * 1.1) + 1) / 2);
        guide.lineStyle(3, isExit ? 0x67e89b : 0xffe082, cAlpha);
        guide.beginPath();
        if (dx > 0) {
          guide.moveTo(cx - sz * 0.5, cy - sz * 0.8);
          guide.lineTo(cx + sz * 0.5, cy);
          guide.lineTo(cx - sz * 0.5, cy + sz * 0.8);
        } else if (dx < 0) {
          guide.moveTo(cx + sz * 0.5, cy - sz * 0.8);
          guide.lineTo(cx - sz * 0.5, cy);
          guide.lineTo(cx + sz * 0.5, cy + sz * 0.8);
        } else if (dy > 0) {
          guide.moveTo(cx - sz * 0.8, cy - sz * 0.5);
          guide.lineTo(cx, cy + sz * 0.5);
          guide.lineTo(cx + sz * 0.8, cy - sz * 0.5);
        } else if (dy < 0) {
          guide.moveTo(cx - sz * 0.8, cy + sz * 0.5);
          guide.lineTo(cx, cy - sz * 0.5);
          guide.lineTo(cx + sz * 0.8, cy + sz * 0.5);
        }
        guide.strokePath();
      }
    };

    const drawGuideOverlay = (
      vehicleId: string,
      action: 'move' | 'exit',
      dir: CardinalDir,
      fromX: number,
      fromY: number,
      toX: number,
      toY: number
    ): { startPt: { x: number; y: number }; endPt: { x: number; y: number } } | null => {
      const v = this.vehiclesState.find((item) => item.id === vehicleId && !item.exited);
      const sprite = v ? this.vehicleSprites.get(v.id) : undefined;
      if (!v || !sprite) return null;

      const { originX, originY, cellSize, cols, rows } = this.metrics;
      const pulse = (Math.sin(this.arrowPhase * 1.45) + 1) / 2;
      const isH = v.orientation === 'h';
      const wCells = isH ? v.length : 1;
      const hCells = isH ? 1 : v.length;

      const vx = originX + v.x * cellSize + 3;
      const vy = originY + v.y * cellSize + 3;
      const vw = wCells * cellSize - 6;
      const vh = hCells * cellSize - 6;
      const ringColor = action === 'exit' ? 0x67e89b : 0xffd257;
      guide.lineStyle(3.5, ringColor, 0.55 + pulse * 0.45);
      guide.strokeRoundedRect(vx - 2, vy - 2, vw + 4, vh + 4, 16);

      const startPt = sprite.getGridCenter(fromX, fromY);
      const endPt = sprite.getGridCenter(toX, toY);

      if (action === 'move') {
        const destX = originX + toX * cellSize + 5;
        const destY = originY + toY * cellSize + 5;
        guide.fillStyle(0xf4b63f, 0.16 + pulse * 0.08);
        guide.fillRoundedRect(destX, destY, vw - 4, vh - 4, 13);
        guide.lineStyle(2.5, 0xf8d06b, 0.65 + pulse * 0.3);
        guide.strokeRoundedRect(destX, destY, vw - 4, vh - 4, 13);
      } else {
        guide.fillStyle(0x2ecc71, 0.18 + pulse * 0.1);
        if (dir === 'right') {
          const rightEdge = originX + cols * cellSize;
          guide.fillRoundedRect(vx, vy + 4, Math.max(cellSize, rightEdge - vx + cellSize * 0.4), vh - 8, 12);
        } else if (dir === 'left') {
          const leftEdge = originX - cellSize * 0.4;
          guide.fillRoundedRect(leftEdge, vy + 4, Math.max(cellSize, vx + vw - leftEdge), vh - 8, 12);
        } else if (dir === 'down') {
          const botEdge = originY + rows * cellSize;
          guide.fillRoundedRect(vx + 4, vy, vw - 8, Math.max(cellSize, botEdge - vy + cellSize * 0.4), 12);
        } else {
          const topEdge = originY - cellSize * 0.4;
          guide.fillRoundedRect(vx + 4, topEdge, vw - 8, Math.max(cellSize, vy + vh - topEdge), 12);
        }
      }

      drawChevronPath(startPt, endPt, dir, action === 'exit');
      return { startPt, endPt };
    };

    const hint = this.currentTutorial;
    if (hint) {
      const pts = drawGuideOverlay(
        hint.vehicleId,
        hint.action,
        hint.dir,
        hint.fromX,
        hint.fromY,
        hint.toX,
        hint.toY
      );
      if (!pts) {
        this.tutorialHand.setVisible(false);
        return;
      }

      // 4. Looping animated pointer hand (hidden smoothly while player drags)
      if (this.draggingId !== null) {
        this.tutorialHand.setVisible(false);
        return;
      }

      const { startPt, endPt } = pts;
      const { cellSize } = this.metrics;
      const t = this.tutorialPhase;
      const baseScale = Math.max(0.56, Math.min(0.92, cellSize / 82));
      this.tutorialHand.setVisible(true);

      if (t < 0.16) {
        const p = t / 0.16;
        this.tutorialHand.setPosition(startPt.x, startPt.y - (1 - p) * 10);
        this.tutorialHand.setAlpha(p);
        this.tutorialHand.setScale(baseScale * (1.06 - 0.16 * p));
      } else if (t < 0.68) {
        const p = (t - 0.16) / 0.52;
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const hx = Phaser.Math.Linear(startPt.x, endPt.x, eased);
        const hy = Phaser.Math.Linear(startPt.y, endPt.y, eased);
        this.tutorialHand.setPosition(hx, hy);
        this.tutorialHand.setAlpha(1);
        this.tutorialHand.setScale(baseScale * 0.9);
      } else if (t < 0.86) {
        const p = (t - 0.68) / 0.18;
        this.tutorialHand.setPosition(endPt.x, endPt.y - p * 8);
        this.tutorialHand.setAlpha(1 - p);
        this.tutorialHand.setScale(baseScale * (0.9 + 0.14 * p));
      } else {
        this.tutorialHand.setVisible(false);
      }

      // Subtle touch ripple at vehicle press moment
      if (t >= 0.08 && t < 0.28) {
        const rp = (t - 0.08) / 0.2;
        const rRadius = cellSize * (0.16 + rp * 0.28);
        tapRing.lineStyle(2.5, 0xfff4c2, (1 - rp) * 0.85);
        tapRing.strokeCircle(startPt.x, startPt.y, rRadius);
      }
      return;
    }

    if (
      this.activeHint &&
      this.activeHint.kind !== 'dead_end' &&
      this.activeHint.vehicleId &&
      this.activeHint.dir &&
      this.activeHint.fromX !== undefined &&
      this.activeHint.fromY !== undefined &&
      this.activeHint.toX !== undefined &&
      this.activeHint.toY !== undefined
    ) {
      this.tutorialHand.setVisible(false);
      drawGuideOverlay(
        this.activeHint.vehicleId,
        this.activeHint.kind,
        this.activeHint.dir,
        this.activeHint.fromX,
        this.activeHint.fromY,
        this.activeHint.toX,
        this.activeHint.toY
      );
      return;
    }

    // Post-Level-1 subtle visual cue when a new boundary exit direction first appears
    this.tutorialHand.setVisible(false);
    const introDir = getMechanicIntroExit(this.level);
    if (introDir && this.mechanicIntroMs > 0 && this.moves === 0) {
      const hero = this.vehiclesState.find((v) => v.isTarget && !v.exited);
      if (hero) {
        const fade = Math.min(1, this.mechanicIntroMs / 800);
        const pulse = (Math.sin(this.arrowPhase * 2) + 1) / 2;
        const { originX, originY, cellSize } = this.metrics;
        const vx = originX + hero.x * cellSize + 2;
        const vy = originY + hero.y * cellSize + 2;
        const vw = (hero.orientation === 'h' ? hero.length : 1) * cellSize - 4;
        const vh = (hero.orientation === 'v' ? hero.length : 1) * cellSize - 4;
        guide.lineStyle(3, 0xffd257, fade * (0.35 + pulse * 0.45));
        guide.strokeRoundedRect(vx, vy, vw, vh, 15);
      }
    }
  }

  private clearMechanicTexts(): void {
    for (const t of this.mechanicTexts) t.destroy();
    this.mechanicTexts = [];
  }

  private clearQueueSprites(): void {
    for (const c of this.queueSprites) c.destroy();
    this.queueSprites = [];
    this.queueFrontMarkers = [];
  }

  private addMechanicText(
    x: number,
    y: number,
    label: string,
    color: string,
    fontSize: number,
    bgColor?: string
  ): Phaser.GameObjects.Text {
    const t = this.add
      .text(x, y, label, {
        fontFamily: 'Outfit, system-ui, sans-serif',
        fontSize: `${Math.max(8, Math.round(fontSize))}px`,
        fontStyle: 'bold',
        color,
        backgroundColor: bgColor,
        padding: bgColor ? { x: 4, y: 2 } : undefined,
      })
      .setOrigin(0.5)
      .setDepth(33);
    this.mechanicTexts.push(t);
    return t;
  }

  private drawMechanicsOverlay(): void {
    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const zG = this.zonesLayer;
    const oG = this.obstaclesLayer;
    const gG = this.gatesOverlay;
    zG.clear();
    oG.clear();
    gG.clear();
    this.clearMechanicTexts();

    // 1. Restricted Movement Zones (painted directly on asphalt beneath vehicles)
    for (const z of this.level.restrictedZones ?? []) {
      const rx = originX + z.x * cellSize + 3;
      const ry = originY + z.y * cellSize + 3;
      const rw = cellSize - 6;
      const rh = cellSize - 6;
      const accent = z.allow === 'hero' ? 0xe04632 : 0xe5b132;
      zG.fillStyle(accent, 0.14);
      zG.fillRoundedRect(rx, ry, rw, rh, 8);
      zG.lineStyle(2, accent, 0.65);
      zG.strokeRoundedRect(rx + 1, ry + 1, rw - 2, rh - 2, 7);

      // Crisp parallel 45-degree diagonal hatching stripes clipped inside the bay
      zG.lineStyle(1.5, accent, 0.28);
      const pad = 4;
      const xMin = rx + pad;
      const yMin = ry + pad;
      const xMax = rx + rw - pad;
      const yMax = ry + rh - pad;
      for (let d = -rh; d <= rw + rh; d += 11) {
        const offset = rx - ry + d;
        const sx1 = Math.max(xMin, yMin + offset);
        const sx2 = Math.min(xMax, yMax + offset);
        if (sx2 > sx1) {
          zG.lineBetween(sx1, sx1 - offset, sx2, sx2 - offset);
        }
      }

      if (z.label) {
        const lbl = this.addMechanicText(
          rx + rw / 2,
          ry + rh - Math.max(9, cellSize * 0.15),
          z.label,
          '#f8f5ec',
          cellSize * 0.145,
          'rgba(24, 30, 36, 0.72)'
        );
        lbl.setDepth(3.5);
      }
    }

    // 2. Fixed Obstacles (architectural concrete pillars / striped jersey barriers)
    for (const obs of this.level.obstacles ?? []) {
      const ox = originX + obs.x * cellSize + 6;
      const oy = originY + obs.y * cellSize + 6;
      const size = cellSize - 12;

      // Ground drop shadow
      oG.fillStyle(0x11171c, 0.36);
      oG.fillRoundedRect(ox + 3, oy + 4, size, size, obs.kind === 'barrier' ? 7 : 11);

      if (obs.kind === 'barrier') {
        // Jersey concrete barrier with red/white safety striping
        const by = oy + size * 0.24;
        const bh = size * 0.52;
        oG.fillStyle(0xd8dcd7, 1);
        oG.fillRoundedRect(ox, by, size, bh, 6);
        oG.lineStyle(2, 0x525b63, 0.85);
        oG.strokeRoundedRect(ox, by, size, bh, 6);
        const stripes = 4;
        const sw = (size - 8) / stripes;
        for (let i = 0; i < stripes; i++) {
          oG.fillStyle(i % 2 === 0 ? 0xe04632 : 0xf6f7f2, 1);
          oG.fillRect(ox + 4 + i * sw, by + 5, sw - 1, bh - 10);
        }
      } else {
        // Sculpted concrete parking pillar with chamfered bevel + hazard collar
        oG.fillStyle(0x9ea7a0, 1);
        oG.fillRoundedRect(ox, oy, size, size, 10);
        oG.fillStyle(0xd9ded9, 1);
        oG.fillRoundedRect(ox + 4, oy + 4, size - 8, size - 8, 7);
        oG.lineStyle(2, 0xe3a52d, 0.9);
        oG.strokeRoundedRect(ox + 2, oy + 2, size - 4, size - 4, 9);
        // Subtle center bolt ring
        oG.fillStyle(0x6c757d, 0.85);
        oG.fillCircle(ox + size / 2, oy + size / 2, Math.max(3, size * 0.09));
      }
    }

    // 3. Special Exit Gates: blocked (red X), unlockAfterExits (amber lock count), signal (traffic light)
    const exitedOthers = countExitedOthers(this.vehiclesState);
    for (const ex of this.level.exits) {
      const status = getExitGateStatus(ex, this.moves, exitedOthers);
      let gx = 0;
      let gy = 0;
      const isHorizEdge = ex.dir === 'left' || ex.dir === 'right';

      if (ex.dir === 'right') {
        gx = originX + cols * cellSize + 6;
        gy = originY + (ex.index + 0.5) * cellSize;
      } else if (ex.dir === 'left') {
        gx = originX - 6;
        gy = originY + (ex.index + 0.5) * cellSize;
      } else if (ex.dir === 'up') {
        gx = originX + (ex.index + 0.5) * cellSize;
        gy = originY - 6;
      } else {
        gx = originX + (ex.index + 0.5) * cellSize;
        gy = originY + rows * cellSize + 6;
      }

      if (ex.blocked) {
        // Steel barricade with bright red X
        gG.fillStyle(0x23282e, 0.95);
        if (isHorizEdge) {
          gG.fillRoundedRect(gx - 5, gy - cellSize * 0.44, 10, cellSize * 0.88, 3);
        } else {
          gG.fillRoundedRect(gx - cellSize * 0.44, gy - 5, cellSize * 0.88, 10, 3);
        }
        gG.fillStyle(0xe04632, 1);
        gG.fillCircle(gx, gy, Math.max(10, cellSize * 0.19));
        gG.lineStyle(2, 0xf8f5ec, 1);
        gG.strokeCircle(gx, gy, Math.max(10, cellSize * 0.19));
        this.addMechanicText(gx, gy, '✕', '#ffffff', cellSize * 0.21);
      } else if (typeof ex.unlockAfterExits === 'number' && ex.unlockAfterExits > 0) {
        if (!status.open) {
          gG.fillStyle(0x23282e, 0.9);
          if (isHorizEdge) {
            gG.fillRect(gx - 4, gy - cellSize * 0.42, 8, cellSize * 0.84);
          } else {
            gG.fillRect(gx - cellSize * 0.42, gy - 4, cellSize * 0.84, 8);
          }
          gG.fillStyle(0xcf9a36, 1);
          gG.fillCircle(gx, gy, Math.max(11, cellSize * 0.21));
          gG.lineStyle(2, 0x23282e, 1);
          gG.strokeCircle(gx, gy, Math.max(11, cellSize * 0.21));
          this.addMechanicText(gx, gy, `${status.remainingExits}`, '#1f272e', cellSize * 0.22);
        }
      }

      if (ex.signal && ex.signal.period >= 2) {
        const isOpen = status.open;
        // Position traffic signal cleanly on the shoulder curb clear of exit lane chevrons and EXIT label
        const offsetX =
          ex.dir === 'right'
            ? Math.max(46, cellSize * 0.68)
            : ex.dir === 'left'
            ? -Math.max(46, cellSize * 0.68)
            : Math.max(38, cellSize * 0.68);
        const offsetY =
          ex.dir === 'up'
            ? -Math.max(38, cellSize * 0.58)
            : ex.dir === 'down'
            ? Math.max(38, cellSize * 0.58)
            : -Math.max(32, cellSize * 0.52);
        const sx = gx + offsetX;
        const sy = gy + offsetY;

        // Traffic signal housing box
        gG.fillStyle(0x1f262c, 0.96);
        gG.fillRoundedRect(sx - 12, sy - 18, 24, 36, 7);
        gG.lineStyle(1.5, 0xcad1cb, 0.65);
        gG.strokeRoundedRect(sx - 12, sy - 18, 24, 36, 7);

        // Red lamp (top) & Green lamp (bottom)
        gG.fillStyle(isOpen ? 0x4b2421 : 0xff4b3e, 1);
        gG.fillCircle(sx, sy - 7, 5.5);
        gG.fillStyle(isOpen ? 0x2ecc71 : 0x1e402c, 1);
        gG.fillCircle(sx, sy + 7, 5.5);

        // Phase countdown label
        const phaseLabel = isOpen ? 'GO' : `W${status.movesUntilOpen}`;
        this.addMechanicText(
          sx,
          sy + 26,
          phaseLabel,
          isOpen ? '#2ecc71' : '#ff6b5e',
          10,
          'rgba(24, 30, 36, 0.88)'
        );
      }
    }

    // 4. Parking Entrances & Real Waiting Queue Vehicles (FIFO arrival order)
    this.clearQueueSprites();
    const isNarrow = this.scale.width < 640;
    const viewW = this.scale.width;
    const viewH = this.scale.height;

    for (const ent of this.level.entrances ?? []) {
      const cursor = this.queueCursors[ent.id] ?? 0;
      const status = getEntranceWarningStatus(
        this.vehiclesState,
        ent,
        cursor,
        cols,
        rows,
        this.moves,
        this.level.obstacles,
        this.level.restrictedZones,
        this.selectedId
      );
      if (!status.hasWaiting || !status.nextSpec) continue;

      const isHoriz = ent.dir === 'left' || ent.dir === 'right';
      const inwardDir = getInwardDir(ent.dir);
      const maxVisible = Math.min(3, ent.queue.length - cursor);
      const qScale = isNarrow
        ? isHoriz && maxVisible >= 2
          ? 0.46
          : 0.56
        : 0.62;
      const padRatio = 16 / 104;

      // Exact UI-safe clearance measured from viewport & active HUD/banner chrome
      const topUiClear = (isNarrow ? 80 : 78) + (this.currentTutorial || this.level.teaching ? (isNarrow ? 62 : 60) : 0);
      const bottomUiClear = isNarrow ? 82 : 42;

      const curbEdgeX = ent.dir === 'left' ? originX : originX + cols * cellSize;
      const curbEdgeY = ent.dir === 'up' ? originY : originY + rows * cellSize;
      const availSideSpace =
        ent.dir === 'left'
          ? originX - 8
          : ent.dir === 'right'
          ? viewW - (originX + cols * cellSize) - 8
          : ent.dir === 'up'
          ? Math.max(46, originY - topUiClear)
          : Math.max(46, viewH - (originY + rows * cellSize) - bottomUiClear);

      let didStagger = false;
      let lastStaggerDir = 1;

      // Draw from back of queue to front so front car overlaps cleanly if space is tight
      for (let i = maxVisible - 1; i >= 0; i--) {
        const spec = ent.queue[cursor + i];
        const wCells = isHoriz ? spec.length : 1;
        const hCells = isHoriz ? 1 : spec.length;
        const carLenPx = spec.length * cellSize * qScale;
        const carWidPx = cellSize * qScale;
        const dispW = (wCells + padRatio * 2) * cellSize * qScale;
        const dispH = (hCells + padRatio * 2) * cellSize * qScale;

        // Calculate center distance from curb edge
        const gapFromCurb = Math.max(12, cellSize * 0.24);
        const stepBetween = carLenPx + (isNarrow ? 6 : 8);
        let qx = 0;
        let qy = 0;

        if (isHoriz) {
          const laneY = originY + (ent.index + 0.5) * cellSize;
          const desiredDist = gapFromCurb + carLenPx * 0.5 + i * stepBetween;
          const maxFit = Math.max(carLenPx * 0.5 + 4, availSideSpace - carLenPx * 0.5);
          if (desiredDist > maxFit && i > 0) {
            // Queue side-by-side neatly along the approach shoulder when horizontal room is tight (e.g. mobile)
            const clampedXDist = Math.min(maxFit, gapFromCurb + carLenPx * 0.5 + 4);
            qx = ent.dir === 'left' ? curbEdgeX - clampedXDist : curbEdgeX + clampedXDist;
            const staggerDir = ent.index >= rows - 1 ? -1 : 1;
            qy = laneY + staggerDir * ((carWidPx + 4) * i);
            didStagger = true;
            lastStaggerDir = staggerDir;
          } else {
            const actualDist = Math.min(desiredDist, Math.max(carLenPx * 0.5 + 6, availSideSpace - 4));
            qx = ent.dir === 'left' ? curbEdgeX - actualDist : curbEdgeX + actualDist;
            qy = laneY;
          }
          qx = Phaser.Math.Clamp(qx, carLenPx * 0.5 + 4, viewW - carLenPx * 0.5 - 4);
        } else {
          const laneX = originX + (ent.index + 0.5) * cellSize;
          const desiredDist = gapFromCurb + carLenPx * 0.5 + i * stepBetween;
          // Available distance for the outer edge of the car to stay clear of HUD/keyboard bar
          const maxCenterDist = Math.max(carLenPx * 0.5 + 6, availSideSpace - carLenPx * 0.5 - 4);
          if (desiredDist > maxCenterDist && i > 0) {
            const clampedYDist = Math.min(maxCenterDist, gapFromCurb + carLenPx * 0.5);
            qy = ent.dir === 'up' ? curbEdgeY - clampedYDist : curbEdgeY + clampedYDist;
            const staggerDir = ent.index >= cols - 1 ? -1 : 1;
            qx = laneX + staggerDir * ((carWidPx + 5) * i);
            didStagger = true;
            lastStaggerDir = staggerDir;
          } else {
            const actualDist = Math.min(desiredDist, maxCenterDist);
            qy = ent.dir === 'up' ? curbEdgeY - actualDist : curbEdgeY + actualDist;
            qx = laneX;
          }
          const minY = ent.dir === 'up' ? topUiClear + carLenPx * 0.5 : carLenPx * 0.5 + 6;
          const maxY = ent.dir === 'down' ? viewH - bottomUiClear - carLenPx * 0.5 : viewH - carLenPx * 0.5 - 6;
          qy = Phaser.Math.Clamp(qy, Math.min(minY, maxY), Math.max(minY, maxY));
        }

        const texKey = getOrCreateVehicleTexture(
          this,
          spec.style,
          spec.length,
          inwardDir,
          spec.color,
          spec.accentColor,
          spec.rule ?? 'normal'
        );

        const cont = this.add.container(qx, qy).setDepth(i === 0 ? 27 : 26);
        const img = this.add.image(0, 0, texKey).setDisplaySize(dispW, dispH);
        if (i > 0) img.setAlpha(Math.max(0.74, 0.94 - i * 0.1));
        cont.add(img);

        // Crisp order pip ("1", "2", "3") so player reads FIFO arrival order at a glance
        const pipBg = this.add.graphics();
        const pipColor =
          i === 0 && status.urgency === 'imminent'
            ? 0xd98218
            : i === 0 && status.urgency === 'soon'
            ? 0xcf9a36
            : 0x225d6c;
        pipBg.fillStyle(pipColor, 0.96);
        pipBg.fillCircle(0, 0, isNarrow ? 7.5 : 8.5);
        pipBg.lineStyle(1.5, 0xf8f5ec, 0.95);
        pipBg.strokeCircle(0, 0, isNarrow ? 7.5 : 8.5);
        const pipLbl = this.add
          .text(0, 0.5, `${i + 1}`, {
            fontFamily: 'Outfit, system-ui, sans-serif',
            fontSize: `${isNarrow ? 9 : 10}px`,
            fontStyle: 'bold',
            color: '#ffffff',
          })
          .setOrigin(0.5);
        cont.add(pipBg);
        cont.add(pipLbl);

        this.queueSprites.push(cont);

        if (i === 0) {
          this.queueFrontMarkers.push({
            entId: ent.id,
            x: qx,
            y: qy,
            w: isHoriz ? carLenPx : carWidPx,
            h: isHoriz ? carWidPx : carLenPx,
            inwardDir,
            length: spec.length,
          });

          // Clear short status badge next to the front waiting vehicle
          const label = status.willSpawnOnNextMove
            ? 'NEXT'
            : status.previewTriggeredBySelected
            ? 'OPEN!'
            : !status.bayClear && status.moveReady
            ? 'FULL'
            : status.movesUntilReady >= 1
            ? `IN ${status.movesUntilReady}`
            : `M${status.nextSpec.spawnAfterMove ?? 0}`;

          const badgeColor =
            status.urgency === 'imminent'
              ? '#fff6e0'
              : status.urgency === 'soon'
              ? '#fef3d0'
              : '#eef6f8';
          const badgeBg =
            status.urgency === 'imminent'
              ? 'rgba(184, 102, 12, 0.94)'
              : status.urgency === 'soon'
              ? 'rgba(130, 92, 22, 0.9)'
              : 'rgba(28, 52, 62, 0.88)';

          const tagSide = didStagger ? -lastStaggerDir : 1;
          const tagX = isHoriz
            ? qx
            : qx + tagSide * (carWidPx * 0.62 + 16);
          const tagY = isHoriz
            ? qy + (didStagger ? -lastStaggerDir : -1) * (carWidPx * 0.58 + 7)
            : qy;
          const clampedTagX = Phaser.Math.Clamp(tagX, 24, viewW - 24);
          const clampedTagY = Phaser.Math.Clamp(tagY, 16, viewH - 16);
          this.addMechanicText(clampedTagX, clampedTagY, label, badgeColor, 9, badgeBg);
        }
      }
    }

    this.drawQueueOverlay();
  }

  private drawQueueOverlay(): void {
    const qG = this.queueOverlay;
    const bG = this.queueBayOverlay;
    qG.clear();
    bG.clear();
    if (!this.level.entrances || this.level.entrances.length === 0) return;

    const { originX, originY, cellSize, cols, rows } = this.metrics;
    const pulse = (Math.sin(this.arrowPhase * 2.1) + 1) / 2;
    const blink = Math.sin(this.arrowPhase * 3.4) > 0 ? 1 : 0.2;

    for (const ent of this.level.entrances) {
      const cursor = this.queueCursors[ent.id] ?? 0;
      const status = getEntranceWarningStatus(
        this.vehiclesState,
        ent,
        cursor,
        cols,
        rows,
        this.moves,
        this.level.obstacles,
        this.level.restrictedZones,
        this.selectedId
      );
      if (!status.hasWaiting || !status.nextSpec) continue;

      const isImminent = status.urgency === 'imminent';
      const isSoon = status.urgency === 'soon';
      const accent = isImminent ? 0xe59a1d : isSoon ? 0xcf9a36 : 0x2b8a9e;

      // 1. Target entry bay pre-entry warning overlay on the asphalt
      const wCells = status.orientation === 'h' ? status.nextSpec.length : 1;
      const hCells = status.orientation === 'v' ? status.nextSpec.length : 1;
      const bx = originX + status.spawnX * cellSize + 4;
      const by = originY + status.spawnY * cellSize + 4;
      const bw = wCells * cellSize - 8;
      const bh = hCells * cellSize - 8;

      if (isImminent) {
        bG.fillStyle(0xe59a1d, 0.14 + pulse * 0.2);
        bG.fillRoundedRect(bx, by, bw, bh, 10);
        bG.lineStyle(2.5, 0xffbe3d, 0.55 + pulse * 0.45);
        this.strokeDashedRoundedRect(bG, bx, by, bw, bh, 10, 7);

        // Compact hazard triangle marker in entry corner (drawn beneath moving cars or visible around blocker)
        const tx = ent.dir === 'right' ? bx + bw - 12 : bx + 12;
        const ty = ent.dir === 'down' ? by + bh - 12 : by + 12;
        qG.fillStyle(0xe59a1d, 0.72 + pulse * 0.28);
        qG.beginPath();
        qG.moveTo(tx, ty - 7);
        qG.lineTo(tx + 7, ty + 5);
        qG.lineTo(tx - 7, ty + 5);
        qG.closePath();
        qG.fillPath();
        qG.fillStyle(0x1f272e, 0.95);
        qG.fillRect(tx - 1, ty - 3, 2, 4.5);
        qG.fillCircle(tx, ty + 3, 1.1);
      } else if (isSoon) {
        bG.fillStyle(0xcf9a36, 0.08 + pulse * 0.06);
        bG.fillRoundedRect(bx, by, bw, bh, 10);
        bG.lineStyle(1.8, 0xcf9a36, 0.38 + pulse * 0.28);
        this.strokeDashedRoundedRect(bG, bx, by, bw, bh, 10, 6);
      } else {
        bG.lineStyle(1.5, 0x2b8a9e, 0.24);
        this.strokeDashedRoundedRect(bG, bx, by, bw, bh, 10, 5);
      }

      // 2. Animated inward chevron arrow at curb threshold
      const sz = Math.max(6, cellSize * 0.13);
      qG.lineStyle(isImminent ? 3 : 2.5, accent, isImminent ? 0.65 + pulse * 0.35 : 0.45 + pulse * 0.45);
      qG.beginPath();
      if (ent.dir === 'left') {
        const ax = originX - 5;
        const ay = originY + (ent.index + 0.5) * cellSize;
        qG.moveTo(ax - sz, ay - sz * 0.9);
        qG.lineTo(ax, ay);
        qG.lineTo(ax - sz, ay + sz * 0.9);
      } else if (ent.dir === 'right') {
        const ax = originX + cols * cellSize + 5;
        const ay = originY + (ent.index + 0.5) * cellSize;
        qG.moveTo(ax + sz, ay - sz * 0.9);
        qG.lineTo(ax, ay);
        qG.lineTo(ax + sz, ay + sz * 0.9);
      } else if (ent.dir === 'up') {
        const ax = originX + (ent.index + 0.5) * cellSize;
        const ay = originY - 5;
        qG.moveTo(ax - sz * 0.9, ay - sz);
        qG.lineTo(ax, ay);
        qG.lineTo(ax + sz * 0.9, ay - sz);
      } else {
        const ax = originX + (ent.index + 0.5) * cellSize;
        const ay = originY + rows * cellSize + 5;
        qG.moveTo(ax - sz * 0.9, ay + sz);
        qG.lineTo(ax, ay);
        qG.lineTo(ax + sz * 0.9, ay + sz);
      }
      qG.strokePath();

      // 3. Blinking amber hazard headlights on the front waiting car outside the curb
      if (isImminent || isSoon) {
        const marker = this.queueFrontMarkers.find((m) => m.entId === ent.id);
        if (marker) {
          const glowAlpha = isImminent ? blink * 0.9 : blink * 0.48;
          const r = isImminent ? 4.5 : 3.5;
          qG.fillStyle(0xffc94d, glowAlpha);
          if (marker.inwardDir === 'right') {
            const hx = marker.x + marker.w * 0.46;
            qG.fillCircle(hx, marker.y - marker.h * 0.28, r);
            qG.fillCircle(hx, marker.y + marker.h * 0.28, r);
          } else if (marker.inwardDir === 'left') {
            const hx = marker.x - marker.w * 0.46;
            qG.fillCircle(hx, marker.y - marker.h * 0.28, r);
            qG.fillCircle(hx, marker.y + marker.h * 0.28, r);
          } else if (marker.inwardDir === 'down') {
            const hy = marker.y + marker.h * 0.46;
            qG.fillCircle(marker.x - marker.w * 0.28, hy, r);
            qG.fillCircle(marker.x + marker.w * 0.28, hy, r);
          } else {
            const hy = marker.y - marker.h * 0.46;
            qG.fillCircle(marker.x - marker.w * 0.28, hy, r);
            qG.fillCircle(marker.x + marker.w * 0.28, hy, r);
          }
        }
      }
    }
  }

  private strokeDashedRoundedRect(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    _r: number,
    segLen: number
  ): void {
    const gap = segLen * 0.75;
    // Top & bottom
    for (let sx = x + 3; sx < x + w - 3; sx += segLen + gap) {
      const ex = Math.min(sx + segLen, x + w - 3);
      g.lineBetween(sx, y, ex, y);
      g.lineBetween(sx, y + h, ex, y + h);
    }
    // Left & right
    for (let sy = y + 3; sy < y + h - 3; sy += segLen + gap) {
      const ey = Math.min(sy + segLen, y + h - 3);
      g.lineBetween(x, sy, x, ey);
      g.lineBetween(x + w, sy, x + w, ey);
    }
  }

  private isAnyQueueImminent(): boolean {
    if (!this.level.entrances) return false;
    const { cols, rows } = this.level;
    for (const ent of this.level.entrances) {
      const cursor = this.queueCursors[ent.id] ?? 0;
      const status = getEntranceWarningStatus(
        this.vehiclesState,
        ent,
        cursor,
        cols,
        rows,
        this.moves,
        this.level.obstacles,
        this.level.restrictedZones,
        this.selectedId
      );
      if (status.urgency === 'imminent') return true;
    }
    return false;
  }

  private recordTireMark(
    x: number,
    y: number,
    angle: number,
    trackW: number,
    alpha: number
  ): void {
    if (this.tireMarks.length >= 26) {
      this.tireMarks.shift();
    }
    this.tireMarks.push({
      x,
      y,
      angle,
      trackW,
      alpha: Math.min(0.24, Math.max(0.08, alpha)),
      ageMs: 0,
      maxAgeMs: 3400,
    });
  }

  private updateTireMarks(dt: number): void {
    if (this.tireMarks.length === 0) return;

    const g = this.tireMarksLayer;
    g.clear();

    let writeIdx = 0;
    const markHalfLen = Math.max(5, this.metrics.cellSize * 0.14);
    const strokeW = Math.max(2, this.metrics.cellSize * 0.048);

    for (let i = 0; i < this.tireMarks.length; i++) {
      const m = this.tireMarks[i];
      m.ageMs += dt;
      if (m.ageMs >= m.maxAgeMs) continue;
      this.tireMarks[writeIdx++] = m;

      const lifeT = m.ageMs / m.maxAgeMs;
      const a = m.alpha * (1 - lifeT * lifeT);
      if (a <= 0.01) continue;

      const ca = Math.cos(m.angle);
      const sa = Math.sin(m.angle);
      const perpX = -sa * (m.trackW * 0.5);
      const perpY = ca * (m.trackW * 0.5);
      const segX = ca * markHalfLen;
      const segY = sa * markHalfLen;

      g.lineStyle(strokeW, 0x151a1f, a);
      g.lineBetween(m.x + perpX - segX, m.y + perpY - segY, m.x + perpX + segX, m.y + perpY + segY);
      g.lineBetween(m.x - perpX - segX, m.y - perpY - segY, m.x - perpX + segX, m.y - perpY + segY);
    }
    this.tireMarks.length = writeIdx;
  }

  private tickIdlingExhaust(dt: number): void {
    if (!this.exhaustEmitter || !this.exhaustEmitter.active) return;
    this.exhaustTimerMs += dt;
    if (this.exhaustTimerMs < 430) return;
    this.exhaustTimerMs = 0;

    const candidates: { wx: number; wy: number }[] = [];
    const { cellSize } = this.metrics;

    // 1. Player's idling car (or selected vehicle)
    const activeIds = new Set<string>(['hero']);
    if (this.selectedId) activeIds.add(this.selectedId);
    for (const id of activeIds) {
      const sp = this.vehicleSprites.get(id);
      if (!sp || !sp.visible || sp.dataState.exited) continue;
      const off = getTailpipeLocalOffset(sp.dataState.dir, sp.dataState.length, cellSize);
      candidates.push({ wx: sp.x + off.x, wy: sp.y + off.y });
    }

    // 2. Front waiting vehicle idling outside active parking queue entrances
    for (const qm of this.queueFrontMarkers) {
      const qCell = qm.inwardDir === 'right' || qm.inwardDir === 'left'
        ? qm.w / qm.length
        : qm.h / qm.length;
      const off = getTailpipeLocalOffset(qm.inwardDir, qm.length, qCell);
      candidates.push({ wx: qm.x + off.x, wy: qm.y + off.y });
    }

    if (candidates.length === 0) return;
    const pick = candidates[this.exhaustRoundRobin % candidates.length];
    this.exhaustRoundRobin = (this.exhaustRoundRobin + 1) % 10000;
    this.exhaustEmitter.emitParticleAt(pick.wx, pick.wy, 1);
    const sel = this.vehiclesState.find((v) => v.id === this.selectedId && !v.exited);
    if (sel) {
      gameAudio.playExhaustPuff(getEngineSoundProfile(sel.style, sel.length, sel.rule));
    }
  }

  private emitSnapshot(): void {
    const remainingMs = Math.max(0, this.timeLimitMs - this.elapsedMs);
    const ended = this.won || this.timedOut;
    this.callbacks.onSnapshotChange({
      levelId: this.level.id,
      levelName: this.level.name,
      levelDifficulty: this.level.difficulty,
      moves: this.moves,
      par: this.level.par,
      elapsedMs: this.elapsedMs,
      timeLimitMs: this.timeLimitMs,
      remainingMs,
      canUndo: this.history.length > 0 && !ended,
      selectedVehicleId: this.selectedId,
      won: this.won,
      timedOut: this.timedOut,
      starsEarned: this.won
        ? this.timerEnabled
          ? calculateTimeStars(remainingMs, this.timeLimitMs)
          : calculateMoveStars(this.moves, this.level.par)
        : 0,
      tutorial: ended ? null : this.currentTutorial,
      activeHint: ended ? null : this.activeHint,
      teaching: ended ? null : this.level.teaching ?? null,
      mechanics: this.level.mechanics ?? [],
      queuedRemaining: getRemainingQueuedCount(this.level.entrances, this.queueCursors),
      queueImminent: this.isAnyQueueImminent(),
    });
  }

  public static getTotalLevels(): number {
    return LEVELS.length;
  }
}

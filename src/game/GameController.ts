import Phaser from 'phaser';
import { getLevelById, LEVELS } from './data/levels';
import { gameAudio } from './logic/audio';
import { normalizeAudioSettings } from './logic/audioProfiles';
import { AdRequestResult, crazyGames } from './logic/crazyGames';
import {
  formatAdNotice,
  FREE_HINTS_PER_LEVEL,
  shouldShowMidgameAd,
} from './logic/crazyGamesPolicy';
import { getLevelTimeLimitMs } from './logic/difficulty';
import { shouldPlayOpeningIntro } from './logic/introTimeline';
import {
  computeDailyStreaks,
  computePlayerStats,
  DEFAULT_CAR_SKIN_ID,
  getDailyPuzzleLevelId,
  getHeroSkin,
  getLocalDateKey,
  getNewlyUnlockedSkins,
  isSkinUnlocked,
} from './logic/progression';
import {
  hydrateWithCloudSave,
  loadSaveData,
  markIntroSeen,
  persistSaveData,
  recordDailyCompletion,
  recordLevelCompletion,
  setCloudSaveWriter,
  STORAGE_KEY,
} from './logic/storage';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene, GameSceneCallbacks } from './scenes/GameScene';
import { GamePhase, GameSnapshot, SaveData } from './types';

type SnapshotListener = (snapshot: GameSnapshot) => void;

export class GameController {
  private game: Phaser.Game | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private listeners = new Set<SnapshotListener>();
  private save: SaveData;
  private snapshot: GameSnapshot;
  private readonly autostart: boolean;
  private isDailyMode = false;
  private readonly dailyDateKey: string;
  private readonly dailyLevelId: number;
  private modalOpen = false;
  private lastAdAtMs = 0;
  private adNoticeTimer: number | null = null;
  private destroyed = false;

  constructor(autostart: boolean) {
    this.autostart = autostart;
    this.save = loadSaveData();
    this.dailyDateKey = getLocalDateKey();
    this.dailyLevelId = getDailyPuzzleLevelId(this.dailyDateKey, LEVELS.length);
    const audio = normalizeAudioSettings(this.save);
    gameAudio.applySettings(audio);
    gameAudio.setContextMode(autostart ? 'playing' : 'title');

    const dailyMap = this.save.dailyCompletions ?? {};
    const streaks = computeDailyStreaks(dailyMap, this.dailyDateKey);
    const firstLevel = LEVELS[0];
    const firstLimitMs = getLevelTimeLimitMs(firstLevel.id, firstLevel.par);
    this.snapshot = {
      phase: autostart ? 'playing' : 'title',
      levelId: firstLevel.id,
      levelName: firstLevel.name,
      levelDifficulty: firstLevel.difficulty,
      totalLevels: LEVELS.length,
      moves: 0,
      par: firstLevel.par,
      elapsedMs: 0,
      timeLimitMs: firstLimitMs,
      remainingMs: firstLimitMs,
      canUndo: false,
      selectedVehicleId: 'hero',
      muted: audio.muted,
      musicEnabled: audio.musicEnabled,
      sfxEnabled: audio.sfxEnabled,
      musicVolume: audio.musicVolume,
      sfxVolume: audio.sfxVolume,
      timerEnabled: this.save.timerEnabled !== false,
      isDailyMode: false,
      dailyDateKey: this.dailyDateKey,
      dailyLevelId: this.dailyLevelId,
      dailyCompletedToday: Boolean(dailyMap[this.dailyDateKey]),
      dailyStreak: streaks.currentStreak,
      dailyBestStreak: streaks.bestStreak,
      dailyCompletions: { ...dailyMap },
      selectedSkinId: this.save.selectedSkinId ?? DEFAULT_CAR_SKIN_ID,
      newlyUnlockedSkinIds: [],
      won: false,
      timedOut: false,
      starsEarned: 0,
      isNewBest: false,
      bestMoves: this.save.levels[firstLevel.id]?.bestMoves ?? null,
      bestTimeMs: this.save.levels[firstLevel.id]?.bestTimeMs ?? null,
      unlockedLevelId: this.save.unlockedLevelId,
      progress: { ...this.save.levels },
      hasNextLevel: LEVELS.length > 1,
      tutorial: null,
      activeHint: null,
      teaching: firstLevel.teaching ?? null,
      mechanics: firstLevel.mechanics ?? [],
      queuedRemaining: 0,
      queueImminent: false,
      sdkReady: false,
      sdkEnvironment: 'unavailable',
      adBusy: false,
      adStatusMessage: null,
      freeHintsRemaining: FREE_HINTS_PER_LEVEL,
      hintAdOfferOpen: false,
    };
  }

  public mount(container: HTMLElement, autostart: boolean): void {
    if (this.game) return;
    gameAudio.attachAutoUnlock();
    setCloudSaveWriter((key, serialized) => {
      crazyGames.writeDataItem(key, serialized);
    });
    crazyGames.loadingStart();
    void this.initializeCrazyGames();

    const callbacks: GameSceneCallbacks = {
      onSnapshotChange: (partial) => {
        this.updateSnapshot({
          ...partial,
          bestMoves: this.save.levels[partial.levelId]?.bestMoves ?? null,
          bestTimeMs: this.save.levels[partial.levelId]?.bestTimeMs ?? null,
          hasNextLevel: partial.levelId < LEVELS.length,
        });
      },
      onLevelComplete: ({ levelId, moves, elapsedMs, timeLimitMs, remainingMs, stars }) => {
        const prevStats = computePlayerStats(this.save, LEVELS, this.dailyDateKey);
        let nextSave: SaveData;
        let isNewBest = false;

        if (this.isDailyMode) {
          const res = recordDailyCompletion(
            this.save,
            this.dailyDateKey,
            levelId,
            moves,
            stars,
            elapsedMs
          );
          nextSave = res.save;
          isNewBest = res.isNewBest;
        } else {
          const res = recordLevelCompletion(
            this.save,
            levelId,
            moves,
            stars,
            elapsedMs,
            LEVELS.length
          );
          nextSave = res.save;
          isNewBest = res.isNewBest;
        }

        const nextStats = computePlayerStats(nextSave, LEVELS, this.dailyDateKey);
        const newlyUnlockedSkinIds = getNewlyUnlockedSkins(prevStats, nextStats).map((s) => s.id);
        this.save = nextSave;
        const dailyMap = nextSave.dailyCompletions ?? {};
        const streaks = computeDailyStreaks(dailyMap, this.dailyDateKey);

        const dailyEntry = dailyMap[this.dailyDateKey];
        this.updateSnapshot({
          phase: 'gameover',
          won: true,
          timedOut: false,
          moves,
          elapsedMs,
          timeLimitMs,
          remainingMs,
          starsEarned: stars,
          isNewBest,
          newlyUnlockedSkinIds,
          bestMoves: this.isDailyMode
            ? dailyEntry?.moves ?? moves
            : nextSave.levels[levelId]?.bestMoves ?? moves,
          bestTimeMs: this.isDailyMode
            ? dailyEntry?.timeMs ?? elapsedMs
            : nextSave.levels[levelId]?.bestTimeMs ?? elapsedMs,
          unlockedLevelId: nextSave.unlockedLevelId,
          progress: { ...nextSave.levels },
          dailyCompletedToday: Boolean(dailyMap[this.dailyDateKey]),
          dailyStreak: streaks.currentStreak,
          dailyBestStreak: streaks.bestStreak,
          dailyCompletions: { ...dailyMap },
          hasNextLevel: !this.isDailyMode && levelId < LEVELS.length,
          tutorial: null,
          activeHint: null,
        });
        gameAudio.setContextMode('gameover');
      },
      onLevelTimeout: ({ levelId, timeLimitMs }) => {
        this.updateSnapshot({
          phase: 'gameover',
          won: false,
          timedOut: true,
          elapsedMs: timeLimitMs,
          timeLimitMs,
          remainingMs: 0,
          starsEarned: 0,
          isNewBest: false,
          bestMoves: this.save.levels[levelId]?.bestMoves ?? null,
          bestTimeMs: this.save.levels[levelId]?.bestTimeMs ?? null,
          tutorial: null,
          activeHint: null,
          teaching: null,
          canUndo: false,
        });
        gameAudio.setContextMode('gameover');
      },
      onTogglePause: () => this.togglePause(),
      onToggleMute: () => this.toggleMute(),
      onRequestHint: () => this.requestHint(),
    };

    const rect = container.getBoundingClientRect();
    const width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    const height = Math.max(320, Math.floor(rect.height || window.innerHeight));

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width,
      height,
      backgroundColor: '#dfe4df',
      antialias: true,
      audio: { noAudio: true },
      scale: {
        mode: Phaser.Scale.NONE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      scene: [BootScene, MenuScene, GameScene],
    });

    this.game.registry.set('callbacks', callbacks);
    this.game.registry.set('autostart', autostart);
    this.game.registry.set('initialLevelId', 1);
    this.game.registry.set('tutorialCompleted', Boolean(this.save.tutorialCompleted));
    this.game.registry.set('timerEnabled', this.save.timerEnabled !== false);
    this.game.registry.set('heroSkinId', this.save.selectedSkinId ?? DEFAULT_CAR_SKIN_ID);

    this.resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !this.game) return;
      const rw = Math.max(240, Math.floor(entry.contentRect.width));
      const rh = Math.max(240, Math.floor(entry.contentRect.height));
      this.game.scale.resize(rw, rh);
    });
    this.resizeObserver.observe(container);

    if (autostart) {
      requestAnimationFrame(() => this.focusCanvas());
    }

    this.syncBodyState();
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.adNoticeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.adNoticeTimer);
      this.adNoticeTimer = null;
    }
    crazyGames.setGameplayActive(false);
    setCloudSaveWriter(null);
    gameAudio.setAdMuted(false);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
    this.listeners.clear();
  }

  private async initializeCrazyGames(): Promise<void> {
    const env = await crazyGames.init();
    if (this.destroyed) return;

    const ready = crazyGames.isReady();
    if (ready) {
      const cloudRaw = crazyGames.readDataItem(STORAGE_KEY);
      if (cloudRaw) {
        const merged = hydrateWithCloudSave(this.save, cloudRaw);
        this.save = merged;
        const audio = normalizeAudioSettings(merged);
        gameAudio.applySettings(audio);
        this.game?.registry.set('tutorialCompleted', Boolean(merged.tutorialCompleted));
        this.game?.registry.set('timerEnabled', merged.timerEnabled !== false);
        this.game?.registry.set('heroSkinId', merged.selectedSkinId ?? DEFAULT_CAR_SKIN_ID);
        const gs = this.getGameScene();
        gs?.setTimerEnabled(merged.timerEnabled !== false);
        gs?.setHeroSkin(merged.selectedSkinId ?? DEFAULT_CAR_SKIN_ID);
      }
    }

    const dailyMap = this.save.dailyCompletions ?? {};
    const streaks = computeDailyStreaks(dailyMap, this.dailyDateKey);
    const audio = normalizeAudioSettings(this.save);
    crazyGames.loadingStop();
    this.updateSnapshot({
      sdkReady: ready,
      sdkEnvironment: env,
      unlockedLevelId: this.save.unlockedLevelId,
      progress: { ...this.save.levels },
      muted: audio.muted,
      musicEnabled: audio.musicEnabled,
      sfxEnabled: audio.sfxEnabled,
      musicVolume: audio.musicVolume,
      sfxVolume: audio.sfxVolume,
      timerEnabled: this.save.timerEnabled !== false,
      selectedSkinId: this.save.selectedSkinId ?? DEFAULT_CAR_SKIN_ID,
      dailyCompletedToday: Boolean(dailyMap[this.dailyDateKey]),
      dailyStreak: streaks.currentStreak,
      dailyBestStreak: streaks.bestStreak,
      dailyCompletions: { ...dailyMap },
      bestMoves: this.save.levels[this.snapshot.levelId]?.bestMoves ?? this.snapshot.bestMoves,
      bestTimeMs: this.save.levels[this.snapshot.levelId]?.bestTimeMs ?? this.snapshot.bestTimeMs,
    });
    this.syncGameplayLifecycle();
  }

  public setModalOpen(open: boolean): void {
    if (this.modalOpen === open) return;
    this.modalOpen = open;
    this.syncGameplayLifecycle();
  }

  public subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): GameSnapshot {
    return this.snapshot;
  }

  public startGame(levelId?: number): void {
    this.isDailyMode = false;
    gameAudio.unlock();
    const targetLevelId = levelId ?? this.snapshot.levelId ?? 1;
    const clampedLevelId = Math.max(1, Math.min(this.save.unlockedLevelId, targetLevelId));
    const showIntro = shouldPlayOpeningIntro(
      this.save.introSeen,
      this.autostart,
      clampedLevelId
    );
    this.launchLevel(clampedLevelId, showIntro, false);
  }

  public startDailyPuzzle(): void {
    this.isDailyMode = true;
    gameAudio.unlock();
    this.launchLevel(this.dailyLevelId, false, true);
  }

  private launchLevel(levelId: number, showIntro: boolean, isDaily: boolean): void {
    const nextPhase: GamePhase = showIntro ? 'intro' : 'playing';
    gameAudio.setContextMode(nextPhase);

    const targetLvl = getLevelById(levelId);
    const nextLimitMs = getLevelTimeLimitMs(targetLvl.id, targetLvl.par);
    const dailyEntry = (this.save.dailyCompletions ?? {})[this.dailyDateKey];
    this.updateSnapshot({
      phase: nextPhase,
      isDailyMode: isDaily,
      levelId,
      won: false,
      timedOut: false,
      elapsedMs: 0,
      timeLimitMs: nextLimitMs,
      remainingMs: nextLimitMs,
      starsEarned: 0,
      isNewBest: false,
      newlyUnlockedSkinIds: [],
      bestMoves: isDaily
        ? dailyEntry?.moves ?? null
        : this.save.levels[levelId]?.bestMoves ?? null,
      bestTimeMs: isDaily
        ? dailyEntry?.timeMs ?? null
        : this.save.levels[levelId]?.bestTimeMs ?? null,
      hasNextLevel: !isDaily && levelId < LEVELS.length,
      activeHint: null,
      freeHintsRemaining: FREE_HINTS_PER_LEVEL,
      hintAdOfferOpen: false,
    });
    if (!showIntro) {
      this.focusCanvas();
    }

    if (!this.game) return;
    if (this.game.scene.isActive('MenuScene')) {
      this.game.scene.stop('MenuScene');
      this.game.scene.start('GameScene', {
        levelId,
        startPaused: showIntro,
      });
    } else if (this.game.scene.isActive('GameScene')) {
      const gs = this.game.scene.getScene('GameScene') as GameScene;
      gs.loadLevel(levelId);
      gs.setPaused(showIntro);
    } else {
      this.game.scene.start('GameScene', {
        levelId,
        startPaused: showIntro,
      });
    }
  }

  public completeIntro(): void {
    if (this.snapshot.phase !== 'intro') return;
    this.save = markIntroSeen(this.save);
    gameAudio.setContextMode('playing');
    this.updateSnapshot({ phase: 'playing' });
    const gs = this.getGameScene();
    gs?.setPaused(false);
    this.focusCanvas();
  }

  public goToTitle(): void {
    gameAudio.stopDragRoll();
    gameAudio.setContextMode('title');
    this.updateSnapshot({
      phase: 'title',
      won: false,
      timedOut: false,
      hintAdOfferOpen: false,
    });
    if (!this.game) return;
    if (this.game.scene.isActive('GameScene')) {
      this.game.scene.stop('GameScene');
    }
    if (!this.game.scene.isActive('MenuScene')) {
      this.game.scene.start('MenuScene');
    }
  }

  public setPaused(paused: boolean): void {
    if (
      this.snapshot.phase === 'title' ||
      this.snapshot.phase === 'intro' ||
      this.snapshot.phase === 'gameover'
    ) {
      return;
    }
    const phase: GamePhase = paused ? 'paused' : 'playing';
    if (paused) {
      gameAudio.stopDragRoll();
    }
    gameAudio.setContextMode(phase);
    this.updateSnapshot({ phase, hintAdOfferOpen: false });
    const gs = this.getGameScene();
    gs?.setPaused(paused);
    if (!paused) this.focusCanvas();
  }

  public togglePause(): void {
    if (this.snapshot.phase === 'intro') return;
    this.setPaused(this.snapshot.phase !== 'paused');
  }

  public restartLevel(): void {
    gameAudio.unlock();
    gameAudio.setContextMode('playing');
    const resetLvl = getLevelById(this.snapshot.levelId);
    const resetLimitMs = getLevelTimeLimitMs(resetLvl.id, resetLvl.par);
    this.updateSnapshot({
      phase: 'playing',
      won: false,
      timedOut: false,
      starsEarned: 0,
      isNewBest: false,
      moves: 0,
      elapsedMs: 0,
      timeLimitMs: resetLimitMs,
      remainingMs: resetLimitMs,
      canUndo: false,
      activeHint: null,
      freeHintsRemaining: FREE_HINTS_PER_LEVEL,
      hintAdOfferOpen: false,
    });
    const gs = this.getGameScene();
    gs?.restartLevel();
    this.focusCanvas();
  }

  public nextLevel(): void {
    if (this.snapshot.adBusy) return;
    const completedLevelId = this.snapshot.levelId;
    const nextId = Math.min(LEVELS.length, completedLevelId + 1);
    const shouldShowAd = shouldShowMidgameAd({
      completedLevelId,
      lastAdAtMs: this.lastAdAtMs,
      nowMs: Date.now(),
      adBusy: this.snapshot.adBusy,
      environment: crazyGames.getEnvironment(),
      isDailyMode: this.isDailyMode,
    });

    if (shouldShowAd) {
      void this.playAdWithGuard('midgame', () => {
        if (!this.destroyed) {
          this.startGame(nextId);
        }
      });
      return;
    }

    this.startGame(nextId);
  }

  public undo(): void {
    if (this.snapshot.adBusy) return;
    this.getGameScene()?.performUndo();
  }

  public requestHint(): void {
    if (this.snapshot.adBusy || this.snapshot.phase !== 'playing') return;
    gameAudio.unlock();

    // Tutorial guidance and dismissing an already-shown hint are always instant and free.
    if (this.snapshot.tutorial || this.snapshot.activeHint) {
      this.getGameScene()?.requestHint();
      this.focusCanvas();
      return;
    }

    if (this.snapshot.hintAdOfferOpen) {
      this.dismissHintAdOffer();
      return;
    }

    if (this.snapshot.freeHintsRemaining > 0) {
      this.updateSnapshot({
        freeHintsRemaining: Math.max(0, this.snapshot.freeHintsRemaining - 1),
      });
      this.getGameScene()?.requestHint();
      this.focusCanvas();
      return;
    }

    // Optional rewarded ad flow only when ads are supported; otherwise keep hints playable immediately.
    if (crazyGames.canRequestAds()) {
      gameAudio.stopDragRoll();
      this.getGameScene()?.setPaused(true);
      this.updateSnapshot({ hintAdOfferOpen: true });
      return;
    }

    this.getGameScene()?.requestHint();
    this.focusCanvas();
  }

  public watchAdForHint(): void {
    if (this.snapshot.adBusy || !this.snapshot.hintAdOfferOpen) return;
    this.updateSnapshot({ hintAdOfferOpen: false, adBusy: true });
    void this.playAdWithGuard('rewarded', (result) => {
      if (this.destroyed) return;
      if (this.snapshot.phase === 'playing') {
        this.getGameScene()?.setPaused(false);
        this.getGameScene()?.requestHint();
        this.focusCanvas();
      }
      if (!result.completed) {
        this.showAdNotice(formatAdNotice('rewarded', result.reason));
      }
    });
  }

  public dismissHintAdOffer(): void {
    if (!this.snapshot.hintAdOfferOpen) return;
    this.updateSnapshot({ hintAdOfferOpen: false });
    if (this.snapshot.phase === 'playing' && !this.modalOpen && !this.snapshot.adBusy) {
      this.getGameScene()?.setPaused(false);
      this.focusCanvas();
    }
  }

  public dismissHint(): void {
    this.getGameScene()?.dismissHint();
  }

  private async playAdWithGuard(
    adType: 'midgame' | 'rewarded',
    onDone: (result: AdRequestResult) => void
  ): Promise<void> {
    const shouldRestorePlaying = this.snapshot.phase === 'playing' && !this.modalOpen;
    this.updateSnapshot({ adBusy: true });
    gameAudio.stopDragRoll();
    gameAudio.setAdMuted(true);
    this.getGameScene()?.setPaused(true);

    const result = await crazyGames.requestAd(adType, {
      onStart: () => {
        gameAudio.setAdMuted(true);
        this.getGameScene()?.setPaused(true);
      },
    });

    if (this.destroyed) return;
    if (result.completed) {
      this.lastAdAtMs = Date.now();
    }

    gameAudio.setAdMuted(false);
    this.updateSnapshot({ adBusy: false });
    if (shouldRestorePlaying && adType === 'rewarded') {
      this.getGameScene()?.setPaused(false);
    }
    onDone(result);
  }

  private showAdNotice(message: string | null): void {
    if (this.adNoticeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.adNoticeTimer);
      this.adNoticeTimer = null;
    }
    this.updateSnapshot({ adStatusMessage: message });
    if (message && typeof window !== 'undefined') {
      this.adNoticeTimer = window.setTimeout(() => {
        this.adNoticeTimer = null;
        if (!this.destroyed) {
          this.updateSnapshot({ adStatusMessage: null });
        }
      }, 4200);
    }
  }

  public skipTutorial(): void {
    this.save = { ...this.save, tutorialCompleted: true };
    persistSaveData(this.save);
    this.game?.registry.set('tutorialCompleted', true);
    this.getGameScene()?.skipTutorial();
    this.updateSnapshot({ tutorial: null });
    this.focusCanvas();
  }

  public playButtonClick(): void {
    gameAudio.playButtonClick();
  }

  private applyAudioUpdate(partial: Partial<{
    muted: boolean;
    musicEnabled: boolean;
    sfxEnabled: boolean;
    musicVolume: number;
    sfxVolume: number;
  }>): void {
    const nextAudio = normalizeAudioSettings({
      muted: this.save.muted,
      musicEnabled: this.save.musicEnabled,
      sfxEnabled: this.save.sfxEnabled,
      musicVolume: this.save.musicVolume,
      sfxVolume: this.save.sfxVolume,
      ...partial,
    });
    this.save = { ...this.save, ...nextAudio };
    persistSaveData(this.save);
    gameAudio.unlock();
    gameAudio.applySettings(nextAudio);
    this.updateSnapshot(nextAudio);
  }

  public toggleMute(): void {
    this.applyAudioUpdate({ muted: !this.save.muted });
  }

  public toggleMusic(): void {
    const current = normalizeAudioSettings(this.save);
    this.applyAudioUpdate({
      musicEnabled: !current.musicEnabled,
      muted: !current.musicEnabled ? false : current.muted,
    });
    gameAudio.playButtonClick();
  }

  public toggleSfx(): void {
    const current = normalizeAudioSettings(this.save);
    const nextEnabled = !current.sfxEnabled;
    this.applyAudioUpdate({
      sfxEnabled: nextEnabled,
      muted: nextEnabled ? false : current.muted,
    });
    if (nextEnabled) {
      gameAudio.playButtonClick();
    }
  }

  public setMusicVolume(volume: number): void {
    this.applyAudioUpdate({ musicVolume: volume, musicEnabled: volume > 0.01 });
  }

  public setSfxVolume(volume: number): void {
    this.applyAudioUpdate({ sfxVolume: volume, sfxEnabled: volume > 0.01 });
  }

  public toggleTimer(): void {
    const nextEnabled = !(this.save.timerEnabled !== false);
    this.save = { ...this.save, timerEnabled: nextEnabled };
    persistSaveData(this.save);
    this.game?.registry.set('timerEnabled', nextEnabled);
    this.getGameScene()?.setTimerEnabled(nextEnabled);
    this.updateSnapshot({ timerEnabled: nextEnabled });
    gameAudio.playButtonClick();
  }

  public selectSkin(skinId: string): void {
    const skin = getHeroSkin(skinId);
    const stats = computePlayerStats(this.save, LEVELS, this.dailyDateKey);
    if (!isSkinUnlocked(skin, stats)) return;
    this.save = { ...this.save, selectedSkinId: skin.id };
    persistSaveData(this.save);
    this.game?.registry.set('heroSkinId', skin.id);
    this.getGameScene()?.setHeroSkin(skin.id);
    this.updateSnapshot({ selectedSkinId: skin.id });
    gameAudio.playButtonClick();
  }

  private getGameScene(): GameScene | null {
    if (!this.game || !this.game.scene.isActive('GameScene')) return null;
    return this.game.scene.getScene('GameScene') as GameScene;
  }

  private focusCanvas(): void {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const canvas = this.game?.canvas;
    if (canvas) {
      canvas.setAttribute('tabindex', '0');
      canvas.focus({ preventScroll: true });
    }
  }

  private updateSnapshot(partial: Partial<GameSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...partial };
    this.syncGameplayLifecycle();
    this.syncBodyState();
    this.listeners.forEach((listener) => listener(this.snapshot));
  }

  private syncGameplayLifecycle(): void {
    const isPlaying =
      this.snapshot.phase === 'playing' &&
      !this.modalOpen &&
      !this.snapshot.adBusy &&
      !this.snapshot.hintAdOfferOpen;
    crazyGames.setGameplayActive(isPlaying);
  }

  private syncBodyState(): void {
    document.body.dataset.state = this.snapshot.phase;
    document.body.dataset.level = String(this.snapshot.levelId);
    document.body.dataset.moves = String(this.snapshot.moves);
    document.body.dataset.remainingSec = String(Math.ceil(Math.max(0, this.snapshot.remainingMs) / 1000));
    document.body.dataset.sdkEnv = this.snapshot.sdkEnvironment;
    document.body.dataset.adBusy = this.snapshot.adBusy ? '1' : '0';
  }
}

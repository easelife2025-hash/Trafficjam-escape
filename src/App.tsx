import { useEffect, useMemo, useRef, useState } from 'react';
import { GameController } from './game/GameController';
import { LEVELS } from './game/data/levels';
import { computePlayerStats } from './game/logic/progression';
import { GameSnapshot } from './game/types';
import { TitleOverlay } from './components/TitleOverlay';
import { HudDock } from './components/HudDock';
import { PauseModal } from './components/PauseModal';
import { VictoryModal } from './components/VictoryModal';
import { TimeOutModal } from './components/TimeOutModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { StatsModal } from './components/StatsModal';
import { GarageModal } from './components/GarageModal';
import { TutorialBanner } from './components/TutorialBanner';
import { HintBanner } from './components/HintBanner';
import {
  AdLoadingOverlay,
  AdStatusToast,
  HintAdOfferBanner,
} from './components/HintAdOfferBanner';
import { TeachingBanner } from './components/TeachingBanner';
import { OpeningIntroScene } from './components/OpeningIntroScene';

function shouldAutostart(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<GameController | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [garageOpen, setGarageOpen] = useState(false);
  const [dismissedTeachingIds, setDismissedTeachingIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const autostart = shouldAutostart();
    const controller = new GameController(autostart);
    controllerRef.current = controller;

    const unsubscribe = controller.subscribe((next) => {
      setSnapshot(next);
    });

    if (mountRef.current) {
      controller.mount(mountRef.current, autostart);
    }

    return () => {
      unsubscribe();
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  const stats = useMemo(() => {
    if (!snapshot) return null;
    return computePlayerStats(
      {
        levels: snapshot.progress,
        dailyCompletions: snapshot.dailyCompletions,
      },
      LEVELS,
      snapshot.dailyDateKey
    );
  }, [snapshot?.progress, snapshot?.dailyCompletions, snapshot?.dailyDateKey]);

  const anyModalOpen = levelsOpen || statsOpen || garageOpen;

  useEffect(() => {
    controllerRef.current?.setModalOpen(anyModalOpen);
  }, [anyModalOpen]);

  const handleOpenLevels = () => {
    setStatsOpen(false);
    setGarageOpen(false);
    if (snapshot?.phase === 'playing') {
      controllerRef.current?.setPaused(true);
    }
    setLevelsOpen(true);
  };

  const handleOpenStats = () => {
    setLevelsOpen(false);
    setGarageOpen(false);
    if (snapshot?.phase === 'playing') {
      controllerRef.current?.setPaused(true);
    }
    setStatsOpen(true);
  };

  const handleOpenGarage = () => {
    setLevelsOpen(false);
    setStatsOpen(false);
    if (snapshot?.phase === 'playing') {
      controllerRef.current?.setPaused(true);
    }
    setGarageOpen(true);
  };

  const handleCloseLevels = () => setLevelsOpen(false);

  const handleSelectLevel = (levelId: number) => {
    setLevelsOpen(false);
    setDismissedTeachingIds((prev) => {
      if (!prev[levelId]) return prev;
      const next = { ...prev };
      delete next[levelId];
      return next;
    });
    controllerRef.current?.startGame(levelId);
  };

  const handleStartDaily = () => {
    setLevelsOpen(false);
    setStatsOpen(false);
    setGarageOpen(false);
    controllerRef.current?.startDailyPuzzle();
  };

  const showHint = Boolean(
    snapshot &&
      snapshot.phase === 'playing' &&
      snapshot.activeHint &&
      !snapshot.tutorial &&
      !anyModalOpen
  );

  const showTeaching = Boolean(
    snapshot &&
      snapshot.phase === 'playing' &&
      snapshot.teaching &&
      !snapshot.tutorial &&
      !showHint &&
      !anyModalOpen &&
      !dismissedTeachingIds[snapshot.levelId]
  );

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#dfe4df]">
      {/* Isolated Phaser canvas mount — never re-rendered by HUD updates */}
      <div
        ref={mountRef}
        data-testid="game-canvas-mount"
        className="h-full w-full"
      />

      {snapshot?.phase === 'title' && (
        <TitleOverlay
          totalLevels={snapshot.totalLevels}
          unlockedLevelId={snapshot.unlockedLevelId}
          progress={snapshot.progress}
          dailyDateKey={snapshot.dailyDateKey}
          dailyCompletedToday={snapshot.dailyCompletedToday}
          dailyStreak={snapshot.dailyStreak}
          selectedSkinId={snapshot.selectedSkinId}
          muted={snapshot.muted}
          onToggleMute={() => controllerRef.current?.toggleMute()}
          levelsOpen={levelsOpen}
          modalOpen={anyModalOpen}
          onStart={(id) => controllerRef.current?.startGame(id)}
          onStartDaily={handleStartDaily}
          onOpenLevels={handleOpenLevels}
          onOpenStats={handleOpenStats}
          onOpenGarage={handleOpenGarage}
        />
      )}

      {snapshot?.phase === 'intro' && (
        <OpeningIntroScene
          muted={snapshot.muted}
          onToggleMute={() => controllerRef.current?.toggleMute()}
          onComplete={() => controllerRef.current?.completeIntro()}
        />
      )}

      {snapshot && snapshot.phase !== 'title' && snapshot.phase !== 'intro' && (
        <>
          <HudDock
            levelId={snapshot.levelId}
            levelName={snapshot.levelName}
            levelDifficulty={snapshot.levelDifficulty}
            moves={snapshot.moves}
            remainingMs={snapshot.remainingMs}
            timeLimitMs={snapshot.timeLimitMs}
            timerEnabled={snapshot.timerEnabled}
            isDailyMode={snapshot.isDailyMode}
            canUndo={snapshot.canUndo}
            canHint={snapshot.phase === 'playing' && !snapshot.won && !snapshot.timedOut}
            hintActive={Boolean(snapshot.activeHint)}
            muted={snapshot.muted}
            musicEnabled={snapshot.musicEnabled}
            sfxEnabled={snapshot.sfxEnabled}
            musicVolume={snapshot.musicVolume}
            sfxVolume={snapshot.sfxVolume}
            queuedRemaining={snapshot.queuedRemaining}
            queueImminent={snapshot.queueImminent}
            onHint={() => controllerRef.current?.requestHint()}
            onUndo={() => controllerRef.current?.undo()}
            onRestart={() => controllerRef.current?.restartLevel()}
            onToggleMute={() => controllerRef.current?.toggleMute()}
            onToggleMusic={() => controllerRef.current?.toggleMusic()}
            onToggleSfx={() => controllerRef.current?.toggleSfx()}
            onMusicVolumeChange={(v) => controllerRef.current?.setMusicVolume(v)}
            onSfxVolumeChange={(v) => controllerRef.current?.setSfxVolume(v)}
            onToggleTimer={() => controllerRef.current?.toggleTimer()}
            onPause={() => controllerRef.current?.togglePause()}
            onOpenLevels={handleOpenLevels}
            isPaused={snapshot.phase === 'paused' || anyModalOpen}
          />

          {snapshot.phase === 'playing' && snapshot.tutorial && !anyModalOpen && (
            <TutorialBanner
              hint={snapshot.tutorial}
              onSkip={() => controllerRef.current?.skipTutorial()}
            />
          )}

          {showHint && snapshot.activeHint && (
            <HintBanner
              hint={snapshot.activeHint}
              canUndo={snapshot.canUndo}
              onUndo={() => controllerRef.current?.undo()}
              onDismiss={() => controllerRef.current?.dismissHint()}
            />
          )}

          {snapshot.phase === 'playing' &&
            snapshot.hintAdOfferOpen &&
            !anyModalOpen &&
            !snapshot.adBusy && (
              <HintAdOfferBanner
                onWatchAd={() => controllerRef.current?.watchAdForHint()}
                onDismiss={() => controllerRef.current?.dismissHintAdOffer()}
              />
            )}

          {showTeaching && snapshot.teaching && (
            <TeachingBanner
              teaching={snapshot.teaching}
              onDismiss={() =>
                setDismissedTeachingIds((prev) => ({
                  ...prev,
                  [snapshot.levelId]: true,
                }))
              }
            />
          )}

          {/* Quiet keyboard hint on desktop playing view */}
          {snapshot.phase === 'playing' && (
            <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-10 hidden justify-center sm:flex">
              <p className="rounded-lg border border-[#c7cec7] bg-[#f6f7f2]/95 px-3 py-1 text-center text-xs font-medium text-[#3b4752] shadow-xs">
                Drag cars · Tab cycle · Arrow keys move · H hint · Z undo · R reset · P pause
              </p>
            </div>
          )}
        </>
      )}

      {snapshot?.phase === 'paused' && !anyModalOpen && (
        <PauseModal
          levelId={snapshot.levelId}
          levelName={snapshot.levelName}
          isDailyMode={snapshot.isDailyMode}
          timerEnabled={snapshot.timerEnabled}
          muted={snapshot.muted}
          musicEnabled={snapshot.musicEnabled}
          sfxEnabled={snapshot.sfxEnabled}
          musicVolume={snapshot.musicVolume}
          sfxVolume={snapshot.sfxVolume}
          onToggleTimer={() => controllerRef.current?.toggleTimer()}
          onToggleMute={() => controllerRef.current?.toggleMute()}
          onToggleMusic={() => controllerRef.current?.toggleMusic()}
          onToggleSfx={() => controllerRef.current?.toggleSfx()}
          onMusicVolumeChange={(v) => controllerRef.current?.setMusicVolume(v)}
          onSfxVolumeChange={(v) => controllerRef.current?.setSfxVolume(v)}
          onOpenStats={handleOpenStats}
          onOpenGarage={handleOpenGarage}
          onResume={() => controllerRef.current?.setPaused(false)}
          onRestart={() => controllerRef.current?.restartLevel()}
          onOpenLevels={handleOpenLevels}
          onTitle={() => controllerRef.current?.goToTitle()}
        />
      )}

      {snapshot?.phase === 'gameover' && snapshot.won && !anyModalOpen && (
        <VictoryModal
          levelId={snapshot.levelId}
          levelName={snapshot.levelName}
          isDailyMode={snapshot.isDailyMode}
          dailyStreak={snapshot.dailyStreak}
          timerEnabled={snapshot.timerEnabled}
          moves={snapshot.moves}
          bestMoves={snapshot.bestMoves}
          isNewBest={snapshot.isNewBest}
          newlyUnlockedSkinIds={snapshot.newlyUnlockedSkinIds}
          elapsedMs={snapshot.elapsedMs}
          remainingMs={snapshot.remainingMs}
          bestTimeMs={snapshot.bestTimeMs}
          stars={snapshot.starsEarned === 0 ? 1 : snapshot.starsEarned}
          hasNextLevel={snapshot.hasNextLevel}
          onNextLevel={() => controllerRef.current?.nextLevel()}
          onReplay={() => controllerRef.current?.restartLevel()}
          onOpenGarage={handleOpenGarage}
          onTitle={() => controllerRef.current?.goToTitle()}
        />
      )}

      {snapshot?.phase === 'gameover' && !snapshot.won && snapshot.timedOut && !anyModalOpen && (
        <TimeOutModal
          levelId={snapshot.levelId}
          levelName={snapshot.levelName}
          timeLimitMs={snapshot.timeLimitMs}
          onRetry={() => controllerRef.current?.restartLevel()}
          onOpenLevels={handleOpenLevels}
          onTitle={() => controllerRef.current?.goToTitle()}
        />
      )}

      {snapshot && levelsOpen && (
        <LevelSelectModal
          currentLevelId={snapshot.levelId}
          unlockedLevelId={snapshot.unlockedLevelId}
          progress={snapshot.progress}
          onSelect={handleSelectLevel}
          onClose={handleCloseLevels}
        />
      )}

      {stats && statsOpen && (
        <StatsModal stats={stats} onClose={() => setStatsOpen(false)} />
      )}

      {snapshot && stats && garageOpen && (
        <GarageModal
          selectedSkinId={snapshot.selectedSkinId}
          stats={stats}
          onSelectSkin={(id) => controllerRef.current?.selectSkin(id)}
          onClose={() => setGarageOpen(false)}
        />
      )}

      <AdLoadingOverlay visible={Boolean(snapshot?.adBusy)} />
      <AdStatusToast message={snapshot?.adStatusMessage ?? null} />
    </main>
  );
}

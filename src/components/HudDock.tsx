import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  LayoutGrid,
  Lightbulb,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatTime } from '../game/logic/board';
import { gameAudio } from '../game/logic/audio';
import { LevelDefinition } from '../game/types';
import { AudioSettingsPanel } from './AudioSettingsPanel';

interface HudDockProps {
  levelId: number;
  levelName: string;
  levelDifficulty: LevelDefinition['difficulty'];
  moves: number;
  remainingMs: number;
  timeLimitMs: number;
  timerEnabled: boolean;
  isDailyMode?: boolean;
  canUndo: boolean;
  canHint?: boolean;
  hintActive?: boolean;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  queuedRemaining?: number;
  queueImminent?: boolean;
  onHint?: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onMusicVolumeChange: (volume: number) => void;
  onSfxVolumeChange: (volume: number) => void;
  onToggleTimer: () => void;
  onPause: () => void;
  onOpenLevels: () => void;
  isPaused?: boolean;
}

const DIFFICULTY_STYLES: Record<
  LevelDefinition['difficulty'],
  { bg: string; fg: string; short: string }
> = {
  Easy: { bg: '#e3f0e9', fg: '#2b614b', short: 'Easy' },
  Medium: { bg: '#e2eef4', fg: '#235878', short: 'Med' },
  Hard: { bg: '#f8ecd7', fg: '#995c0f', short: 'Hard' },
  'Very Hard': { bg: '#f6e4df', fg: '#9c3725', short: 'V.Hard' },
  Extreme: { bg: '#eee3e6', fg: '#7d2232', short: 'Extreme' },
};

export function HudDock({
  levelId,
  levelName,
  levelDifficulty,
  moves,
  remainingMs,
  timeLimitMs,
  timerEnabled,
  isDailyMode = false,
  canUndo,
  canHint = true,
  hintActive = false,
  muted,
  musicEnabled,
  sfxEnabled,
  musicVolume,
  sfxVolume,
  queuedRemaining = 0,
  queueImminent = false,
  onHint,
  onUndo,
  onRestart,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onToggleTimer,
  onPause,
  onOpenLevels,
  isPaused = false,
}: HudDockProps) {
  const [audioMenuSide, setAudioMenuSide] = useState<'desktop' | 'mobile' | null>(null);
  const desktopMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isPaused && audioMenuSide !== null) {
      setAudioMenuSide(null);
    }
  }, [isPaused, audioMenuSide]);

  useEffect(() => {
    if (audioMenuSide === null) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (desktopMenuRef.current?.contains(target)) return;
      if (mobileMenuRef.current?.contains(target)) return;
      setAudioMenuSide(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        setAudioMenuSide(null);
      }
    };
    const onResize = () => {
      const isDesktop = window.innerWidth >= 640;
      if (audioMenuSide === 'desktop' && !isDesktop) setAudioMenuSide(null);
      if (audioMenuSide === 'mobile' && isDesktop) setAudioMenuSide(null);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [audioMenuSide]);

  const clampedRemaining = Math.max(0, remainingMs);
  const displayRemainingMs = Math.ceil(clampedRemaining / 1000) * 1000;
  const isCritical = timerEnabled && clampedRemaining <= 10000;
  const isWarning =
    timerEnabled &&
    !isCritical &&
    (clampedRemaining <= 20000 || (timeLimitMs > 0 && clampedRemaining / timeLimitMs <= 0.2));

  const timerColorClass = isCritical
    ? 'text-[#c93424] animate-pulse'
    : isWarning
    ? 'text-[#b86e0c]'
    : 'text-[#1f272e]';

  const diffStyle = DIFFICULTY_STYLES[levelDifficulty];

  const iconBtnClass =
    'flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#cdd3cd] bg-[#f8f9f5] text-[#28323b] transition-colors duration-150 hover:bg-white hover:text-[#14191e] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10';

  const renderUtilityButtons = (isMobile: boolean) => (
    <>
      {onHint && (
        <button
          type="button"
          tabIndex={-1}
          disabled={!canHint}
          data-testid="hint-btn"
          aria-label={hintActive ? 'Hide hint' : 'Show hint'}
          aria-pressed={hintActive}
          title="Hint (H)"
          onClick={(e) => {
            e.currentTarget.blur();
            gameAudio.playButtonClick();
            onHint();
          }}
          className={`${iconBtnClass} ${
            hintActive ? '!border-[#e0a832] !bg-[#fff5d9] !text-[#9e6308]' : ''
          }`}
        >
          <Lightbulb className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        tabIndex={-1}
        disabled={!canUndo}
        aria-label="Undo last move"
        title="Undo (Z)"
        onClick={(e) => {
          e.currentTarget.blur();
          gameAudio.playButtonClick();
          onUndo();
        }}
        className={iconBtnClass}
      >
        <Undo2 className="h-4 w-4" />
      </button>

      <button
        type="button"
        tabIndex={-1}
        aria-label="Restart lot"
        title="Restart (R)"
        onClick={(e) => {
          e.currentTarget.blur();
          gameAudio.playButtonClick();
          onRestart();
        }}
        className={iconBtnClass}
      >
        <RotateCcw className="h-4 w-4" />
      </button>

      <button
        type="button"
        tabIndex={-1}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        title={muted ? 'Unmute (M)' : 'Mute (M)'}
        onClick={(e) => {
          e.currentTarget.blur();
          onToggleMute();
        }}
        className={iconBtnClass}
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <div ref={isMobile ? mobileMenuRef : desktopMenuRef} className="relative">
        <button
          type="button"
          tabIndex={-1}
          data-testid={isMobile ? 'audio-mixer-btn-mobile' : 'audio-mixer-btn'}
          aria-label="Settings"
          aria-expanded={audioMenuSide === (isMobile ? 'mobile' : 'desktop')}
          title="Audio & timer settings"
          onClick={(e) => {
            e.currentTarget.blur();
            gameAudio.playButtonClick();
            const side = isMobile ? 'mobile' : 'desktop';
            setAudioMenuSide((prev) => (prev === side ? null : side));
          }}
          className={`${iconBtnClass} ${
            audioMenuSide === (isMobile ? 'mobile' : 'desktop')
              ? '!border-[#7ca3ad] !bg-[#e6f0f2] !text-[#1d4e5a]'
              : ''
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        {audioMenuSide === (isMobile ? 'mobile' : 'desktop') && (
          <div
            data-testid="audio-mixer-popover"
            className={`absolute z-30 w-60 rounded-2xl border border-[#c7cec7] p-3.5 ${
              isMobile ? 'right-[-52px] bottom-full mb-3' : 'top-full right-0 mt-2.5'
            }`}
            style={{
              backgroundColor: 'rgba(246, 247, 242, 0.98)',
              boxShadow: '0 16px 38px rgba(18, 24, 30, 0.24)',
            }}
          >
            <AudioSettingsPanel
              compact
              muted={muted}
              musicEnabled={musicEnabled}
              sfxEnabled={sfxEnabled}
              musicVolume={musicVolume}
              sfxVolume={sfxVolume}
              onToggleMute={onToggleMute}
              onToggleMusic={onToggleMusic}
              onToggleSfx={onToggleSfx}
              onMusicVolumeChange={onMusicVolumeChange}
              onSfxVolumeChange={onSfxVolumeChange}
            />
            <div className="mt-2.5 border-t border-[#d8ded7] pt-2.5">
              <button
                type="button"
                data-testid="timer-toggle-popover"
                aria-pressed={timerEnabled}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleTimer();
                }}
                className={`flex min-h-[34px] w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-95 ${
                  timerEnabled
                    ? 'border-[#d89b3c] bg-[#fdf2df] text-[#8d5a0b]'
                    : 'border-[#cfd5cf] bg-white text-[#52606b]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Countdown Timer
                </span>
                <span className="text-[10px] font-bold uppercase">
                  {timerEnabled ? 'On' : 'Off'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        tabIndex={-1}
        aria-label="Pause game"
        title="Pause (P)"
        onClick={(e) => {
          e.currentTarget.blur();
          gameAudio.playButtonClick();
          setAudioMenuSide(null);
          onPause();
        }}
        className={iconBtnClass}
      >
        <Pause className="h-4 w-4" />
      </button>
    </>
  );

  return (
    <>
      {/* Top unified dock: Lot + difficulty badge | Move counter + optional Timer (+ Queue) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex justify-center px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          className="pointer-events-auto flex w-full max-w-[840px] items-center justify-between gap-2 rounded-2xl border border-[#c7cec7] px-3 py-2 sm:gap-4 sm:px-4 sm:py-2"
          style={{
            backgroundColor: 'rgba(246, 247, 242, 0.96)',
            boxShadow: '0 8px 24px rgba(24, 31, 38, 0.12)',
          }}
        >
          {/* Left: Level Selector Trigger + Difficulty Indicator */}
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              gameAudio.playButtonClick();
              setAudioMenuSide(null);
              onOpenLevels();
            }}
            aria-label={`Select lot, currently ${isDailyMode ? 'Daily Puzzle' : `Lot ${levelId}`} ${levelName} (${levelDifficulty})`}
            className="flex min-w-0 cursor-pointer items-center gap-2 rounded-xl px-1.5 py-1 text-left transition-colors duration-150 hover:bg-[#e8ece6] sm:px-2"
          >
            <LayoutGrid className="h-4 w-4 shrink-0 text-[#e04632]" />
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-display whitespace-nowrap text-sm font-bold text-[#1f272e] sm:text-[15px]">
                  {isDailyMode ? 'Daily' : `Lot ${levelId}`}
                </span>
                <span
                  data-testid="hud-difficulty"
                  className="rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide uppercase"
                  style={{ backgroundColor: diffStyle.bg, color: diffStyle.fg }}
                >
                  <span className="sm:hidden">{diffStyle.short}</span>
                  <span className="hidden sm:inline">{levelDifficulty}</span>
                </span>
              </div>
              <div className="hidden truncate text-[11px] font-medium text-[#52606b] sm:block">
                {levelName}
              </div>
            </div>
          </button>

          {/* Center / Right-mobile: Moves counter + Optional Countdown Timer (+ Queue) */}
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex flex-col items-center leading-none">
              <span className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
                Moves
              </span>
              <span
                data-testid="hud-moves"
                className="font-display mt-0.5 text-lg font-extrabold text-[#1f272e] tabular-nums sm:text-xl"
              >
                {moves}
              </span>
            </div>

            {timerEnabled && (
              <>
                <div className="h-6 w-px bg-[#d5dbd5]" aria-hidden="true" />
                <div className="flex flex-col items-center leading-none">
                  <span
                    className={`text-[10px] font-bold tracking-wider uppercase ${
                      isCritical ? 'text-[#c93424]' : isWarning ? 'text-[#b86e0c]' : 'text-[#62707c]'
                    }`}
                  >
                    Time
                  </span>
                  <span
                    data-testid="hud-timer"
                    className={`font-display mt-0.5 text-lg font-extrabold tabular-nums sm:text-xl ${timerColorClass}`}
                  >
                    {formatTime(displayRemainingMs)}
                  </span>
                </div>
              </>
            )}

            {queuedRemaining > 0 && (
              <>
                <div className="h-6 w-px bg-[#d5dbd5]" aria-hidden="true" />
                <div className="flex flex-col items-center leading-none">
                  <span
                    className={`flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase ${
                      queueImminent ? 'text-[#b86e0c]' : 'text-[#225d6c]'
                    }`}
                  >
                    {queueImminent && (
                      <span
                        className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#d98218]"
                        aria-hidden="true"
                      />
                    )}
                    Queue
                  </span>
                  <span
                    data-testid="hud-queue"
                    className={`font-display mt-0.5 text-lg font-extrabold tabular-nums sm:text-xl ${
                      queueImminent ? 'text-[#b86e0c]' : 'text-[#225d6c]'
                    }`}
                  >
                    {queuedRemaining}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right: Desktop utility controls inline */}
          <div className="hidden items-center gap-1.5 sm:flex">{renderUtilityButtons(false)}</div>
        </div>
      </div>

      {/* Mobile bottom thumb-friendly utility bar (keeps top bar sleek single-row!) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-4 sm:hidden">
        <div
          className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-[#c7cec7] px-2.5 py-2"
          style={{
            backgroundColor: 'rgba(246, 247, 242, 0.96)',
            boxShadow: '0 8px 24px rgba(24, 31, 38, 0.14)',
          }}
        >
          {renderUtilityButtons(true)}
        </div>
      </div>
    </>
  );
}

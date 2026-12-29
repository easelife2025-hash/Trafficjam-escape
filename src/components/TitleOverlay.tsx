import { useEffect } from 'react';
import { BarChart3, Calendar, Car, Check, Flame, Volume2, VolumeX } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { getDailyPuzzleLabel, getHeroSkin } from '../game/logic/progression';
import { LevelProgress } from '../game/types';

interface TitleOverlayProps {
  totalLevels: number;
  unlockedLevelId: number;
  progress: Record<number, LevelProgress>;
  dailyDateKey: string;
  dailyCompletedToday: boolean;
  dailyStreak: number;
  selectedSkinId: string;
  muted?: boolean;
  onToggleMute?: () => void;
  onStart: (levelId?: number) => void;
  onStartDaily: () => void;
  onOpenLevels: () => void;
  onOpenStats: () => void;
  onOpenGarage: () => void;
  levelsOpen: boolean;
  modalOpen: boolean;
}

export function TitleOverlay({
  totalLevels,
  unlockedLevelId,
  progress,
  dailyDateKey,
  dailyCompletedToday,
  dailyStreak,
  selectedSkinId,
  muted = false,
  onToggleMute,
  onStart,
  onStartDaily,
  onOpenLevels,
  onOpenStats,
  onOpenGarage,
  levelsOpen,
  modalOpen,
}: TitleOverlayProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (levelsOpen || modalOpen) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        gameAudio.playButtonClick();
        onStart(unlockedLevelId > 1 ? Math.min(unlockedLevelId, totalLevels) : 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [levelsOpen, modalOpen, onStart, totalLevels, unlockedLevelId]);

  const completedCount = Object.keys(progress).length;
  const totalStars = Object.values(progress).reduce((sum, p) => sum + p.stars, 0);
  const skin = getHeroSkin(selectedSkinId);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-5 sm:py-8"
      style={{ backgroundColor: 'rgba(28, 35, 42, 0.22)' }}
    >
      {/* Top-right sound toggle */}
      <div className="flex w-full max-w-[920px] items-center justify-end">
        {onToggleMute ? (
          <button
            type="button"
            onClick={() => {
              gameAudio.unlock();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#c7cec7] bg-[#f7f8f4]/95 text-[#1f272e] shadow-sm transition-colors hover:bg-white active:scale-95"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        ) : (
          <div className="h-2" />
        )}
      </div>

      {/* Center focal title plaque */}
      <div
        className="pointer-events-auto animate-modal-enter flex w-full max-w-[366px] flex-col items-center rounded-2xl border border-[#c7cec7] px-6 py-6 text-center sm:max-w-[396px] sm:px-8 sm:py-7"
        style={{
          backgroundColor: 'rgba(247, 248, 244, 0.97)',
          boxShadow: '0 24px 60px rgba(18, 24, 30, 0.30)',
        }}
      >
        {/* Custom inline SVG brand emblem reflecting equipped car appearance */}
        <svg
          viewBox="0 0 120 56"
          className="mb-2 h-15 w-36 sm:h-[66px] sm:w-40"
          aria-hidden="true"
        >
          <rect x="6" y="14" width="108" height="28" rx="8" fill="#353d46" />
          <line
            x1="16"
            y1="28"
            x2="96"
            y2="28"
            stroke="#e8e4d8"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.4"
          />
          <rect x="92" y="8" width="6" height="40" rx="2" fill="#23282e" />
          <rect x="93" y="9" width="4" height="8" fill="#e04632" />
          <rect x="93" y="17" width="4" height="8" fill="#f8f5ec" />
          <rect x="93" y="25" width="4" height="8" fill="#e04632" />
          <rect x="93" y="33" width="4" height="8" fill="#f8f5ec" />
          <g>
            <rect
              x="20"
              y="19"
              width="54"
              height="20"
              rx="7"
              fill="#182026"
              opacity="0.35"
              transform="translate(2, 2)"
            />
            <rect x="20" y="18" width="54" height="20" rx="7" fill={skin.color} />
            <rect x="24" y="25.5" width="46" height="5" fill={skin.accentColor} />
            <rect x="49" y="20.5" width="9" height="15" rx="2.5" fill="#1f2b37" />
            <rect x="28" y="21.5" width="7" height="13" rx="2" fill="#1f2b37" />
            <rect x="71" y="20.5" width="3" height="5" rx="1" fill="#fff4d4" />
            <rect x="71" y="30.5" width="3" height="5" rx="1" fill="#fff4d4" />
          </g>
          <path
            d="M104 22 L111 28 L104 34"
            fill="none"
            stroke="#e3a52d"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#1f272e] sm:text-5xl">
          Traffic Jam
        </h1>

        <p className="mt-1.5 text-sm text-[#52606b] sm:text-[15px]">
          Clear blocked lots and drive out through the single exit.
        </p>

        {completedCount > 0 && (
          <p className="mt-2.5 text-xs font-semibold text-[#3f4e5a] tabular-nums">
            {completedCount}/{totalLevels} cleared · {totalStars}/{totalLevels * 3} stars
            {dailyStreak > 0 ? ` · ${dailyStreak}d streak` : ''}
          </p>
        )}

        <div className="mt-5 flex w-full flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={() => {
              gameAudio.playButtonClick();
              onStart(completedCount > 0 ? Math.min(unlockedLevelId, totalLevels) : 1);
            }}
            className="font-display w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#e04632] px-6 py-3.5 text-base font-bold tracking-wide text-white shadow-sm transition-colors duration-150 hover:bg-[#c83927] active:scale-[0.98]"
          >
            {completedCount > 0 && completedCount < totalLevels
              ? `Continue Lot ${unlockedLevelId}`
              : 'Play'}
          </button>

          {/* Daily Traffic Puzzle trigger */}
          <button
            type="button"
            data-testid="daily-puzzle-btn"
            onClick={() => {
              gameAudio.playButtonClick();
              onStartDaily();
            }}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#7ca3ad] bg-[#e6f0f2] px-4 py-2.5 text-left transition-colors duration-150 hover:bg-[#d7e8ec] active:scale-[0.98]"
          >
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#1d4e5a]" />
              <span className="font-display text-sm font-bold text-[#1a434e]">
                Daily Puzzle
              </span>
              <span className="text-[11px] font-semibold text-[#366571]">
                {getDailyPuzzleLabel(dailyDateKey)}
              </span>
            </span>
            {dailyCompletedToday ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#4c8076] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                <Check className="h-3 w-3 stroke-[3]" />
                Done
              </span>
            ) : dailyStreak > 0 ? (
              <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[#b86e0c] tabular-nums">
                <Flame className="h-3.5 w-3.5" />
                {dailyStreak}
              </span>
            ) : (
              <span className="rounded-md bg-[#1d4e5a] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                Play
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playButtonClick();
              onOpenLevels();
            }}
            className="w-full cursor-pointer whitespace-nowrap rounded-xl border border-[#cfd5cf] bg-white px-5 py-2.5 text-sm font-semibold text-[#2e3841] transition-colors duration-150 hover:bg-[#eef1ec] active:scale-[0.98]"
          >
            Select Lot
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="open-stats-btn"
              onClick={() => {
                gameAudio.playButtonClick();
                onOpenStats();
              }}
              className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#cfd5cf] bg-white px-3 text-xs font-semibold text-[#2e3841] transition-colors hover:bg-[#eef1ec] active:scale-[0.98]"
            >
              <BarChart3 className="h-4 w-4 text-[#225d6c]" />
              Stats
            </button>
            <button
              type="button"
              data-testid="open-garage-btn"
              onClick={() => {
                gameAudio.playButtonClick();
                onOpenGarage();
              }}
              className="flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#cfd5cf] bg-white px-3 text-xs font-semibold text-[#2e3841] transition-colors hover:bg-[#eef1ec] active:scale-[0.98]"
            >
              <Car className="h-4 w-4 text-[#e04632]" />
              Garage
            </button>
          </div>
        </div>
      </div>

      {/* Control hint in bottom safe margin */}
      <p className="rounded-lg border border-[#c7cec7] bg-[#f6f7f2]/95 px-3 py-1 text-center text-xs font-semibold tracking-wide text-[#1f272e] shadow-xs sm:text-[13px]">
        Drag cars · Arrow keys move · H hint · Z undo · R reset
      </p>
    </div>
  );
}

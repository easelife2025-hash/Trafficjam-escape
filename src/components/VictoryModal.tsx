import { Car, Flame, Sparkles } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { formatTime } from '../game/logic/board';
import { getHeroSkin } from '../game/logic/progression';

interface VictoryModalProps {
  levelId: number;
  levelName: string;
  isDailyMode?: boolean;
  dailyStreak?: number;
  timerEnabled: boolean;
  moves: number;
  bestMoves: number | null;
  isNewBest: boolean;
  newlyUnlockedSkinIds: string[];
  elapsedMs: number;
  remainingMs: number;
  bestTimeMs: number | null;
  stars: 1 | 2 | 3;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenGarage: () => void;
  onTitle: () => void;
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden="true">
      <path
        d="M12 2.4l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.29l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
        fill={filled ? '#e5b132' : '#d5dbd5'}
        stroke={filled ? '#a87616' : '#b7beb7'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function VictoryModal({
  levelId,
  levelName,
  isDailyMode = false,
  dailyStreak = 0,
  timerEnabled,
  moves,
  bestMoves,
  isNewBest,
  newlyUnlockedSkinIds,
  elapsedMs,
  remainingMs,
  bestTimeMs,
  stars,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onOpenGarage,
  onTitle,
}: VictoryModalProps) {
  const displayLeftMs = Math.ceil(Math.max(0, remainingMs) / 1000) * 1000;
  const firstUnlock =
    newlyUnlockedSkinIds.length > 0 ? getHeroSkin(newlyUnlockedSkinIds[0]) : null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-4"
      style={{ backgroundColor: 'rgba(20, 26, 32, 0.54)' }}
      role="dialog"
      aria-modal="true"
      aria-label={isDailyMode ? 'Daily puzzle cleared' : `Lot ${levelId} cleared`}
    >
      <div
        className="animate-modal-enter flex w-full max-w-[390px] flex-col items-center rounded-2xl border border-[#c7cec7] p-6 text-center sm:p-7"
        style={{
          backgroundColor: '#f6f7f2',
          boxShadow: '0 24px 60px rgba(15, 22, 28, 0.34)',
        }}
      >
        <div className="flex items-center gap-2">
          <p className="text-xs font-bold tracking-wider text-[#4c8076] uppercase">
            {isDailyMode
              ? `Daily Cleared · ${levelName}`
              : `Lot ${levelId} Cleared · ${levelName}`}
          </p>
        </div>

        <h2 className="font-display mt-1 text-3xl font-extrabold text-[#1f272e]">
          {isDailyMode ? 'Daily Complete' : hasNextLevel ? 'Exit Clear' : 'All Lots Clear'}
        </h2>

        <div className="mt-2.5 flex items-center gap-2" aria-label={`${stars} out of 3 stars`}>
          <StarIcon filled={stars >= 1} />
          <StarIcon filled={stars >= 2} />
          <StarIcon filled={stars >= 3} />
        </div>

        {(isNewBest || (isDailyMode && dailyStreak > 0)) && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {isNewBest && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#e8f1ee] px-2.5 py-0.5 text-[11px] font-bold text-[#2b614b]">
                <Sparkles className="h-3 w-3" />
                New Best Moves
              </span>
            )}
            {isDailyMode && dailyStreak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#fdf2df] px-2.5 py-0.5 text-[11px] font-bold text-[#995c0f] tabular-nums">
                <Flame className="h-3 w-3" />
                {dailyStreak}-Day Streak
              </span>
            )}
          </div>
        )}

        {/* Moves + optional Time + Personal Best metrics */}
        <div className="mt-4 grid w-full grid-cols-3 gap-2 rounded-xl border border-[#d6dcd6] bg-white p-3">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Moves
            </span>
            <span className="font-display mt-0.5 text-xl font-extrabold text-[#1f272e] tabular-nums">
              {moves}
            </span>
          </div>

          <div className="flex flex-col items-center border-x border-[#e5eae5]">
            <span className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              {timerEnabled ? 'Time Left' : 'Solved In'}
            </span>
            <span className="font-display mt-0.5 text-xl font-bold text-[#3f4d59] tabular-nums">
              {formatTime(timerEnabled ? displayLeftMs : elapsedMs)}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Best
            </span>
            <span className="font-display mt-0.5 text-xl font-bold text-[#3f4d59] tabular-nums">
              {bestMoves !== null
                ? `${bestMoves}m`
                : bestTimeMs !== null
                ? formatTime(bestTimeMs)
                : '—'}
            </span>
          </div>
        </div>

        {/* Unlockable car skin celebration banner */}
        {firstUnlock && (
          <button
            type="button"
            onClick={() => {
              gameAudio.playButtonClick();
              onOpenGarage();
            }}
            className="mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#d89b3c] bg-[#fdf2df] px-3.5 py-2.5 text-left transition-colors hover:bg-[#fae9cb]"
          >
            <span className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: firstUnlock.color }}
              >
                <Car className="h-4 w-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-[10px] font-bold tracking-wider text-[#995c0f] uppercase">
                  New Car Unlocked
                </span>
                <span className="font-display text-sm font-bold text-[#1f272e]">
                  {firstUnlock.name}
                </span>
              </span>
            </span>
            <span className="text-xs font-bold text-[#8d5a0b]">View</span>
          </button>
        )}

        <div className="mt-5 flex w-full flex-col gap-2.5">
          {hasNextLevel ? (
            <button
              type="button"
              data-start="true"
              onClick={() => {
                gameAudio.playButtonClick();
                onNextLevel();
              }}
              className="font-display w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#e04632] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#c83927]"
            >
              Next Lot
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={() => {
                gameAudio.playButtonClick();
                onReplay();
              }}
              className="font-display w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#e04632] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#c83927]"
            >
              Play Again
            </button>
          )}

          <div className="flex w-full gap-2">
            {hasNextLevel && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playButtonClick();
                  onReplay();
                }}
                className="flex-1 cursor-pointer whitespace-nowrap rounded-xl border border-[#cfd5cf] bg-white px-4 py-2.5 text-sm font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
              >
                Replay
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                gameAudio.playButtonClick();
                onTitle();
              }}
              className="flex-1 cursor-pointer whitespace-nowrap rounded-xl border border-[#cfd5cf] bg-white px-4 py-2.5 text-sm font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
            >
              Title
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

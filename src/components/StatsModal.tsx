import { Flame, Star, Trophy, X } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { formatTime } from '../game/logic/board';
import { PlayerStatsSummary } from '../game/logic/progression';

interface StatsModalProps {
  stats: PlayerStatsSummary;
  onClose: () => void;
}

export function StatsModal({ stats, onClose }: StatsModalProps) {
  const completionPct = Math.round((stats.clearedCount / Math.max(1, stats.totalLevels)) * 100);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center px-3 py-4 sm:px-4"
      style={{ backgroundColor: 'rgba(20, 26, 32, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Player statistics"
    >
      <div
        data-testid="stats-modal"
        className="animate-modal-enter flex w-full max-w-[440px] flex-col rounded-2xl border border-[#c7cec7] p-5 sm:p-6"
        style={{
          backgroundColor: '#f6f7f2',
          boxShadow: '0 24px 60px rgba(15, 22, 28, 0.34)',
          maxHeight: '88vh',
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1f272e]">Statistics</h2>
            <p className="text-xs text-[#52606b] tabular-nums">
              {stats.clearedCount} of {stats.totalLevels} lots cleared ({completionPct}%)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close statistics"
            onClick={() => {
              gameAudio.playButtonClick();
              onClose();
            }}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#cfd5cf] bg-white text-[#28323b] transition-colors hover:bg-[#eef1ec]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary KPI tiles */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-[#d6dcd5] bg-white p-3 text-center">
            <Trophy className="mx-auto h-4 w-4 text-[#e04632]" />
            <div className="font-display mt-1 text-lg font-extrabold text-[#1f272e] tabular-nums">
              {stats.clearedCount}
            </div>
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Cleared
            </div>
          </div>

          <div className="rounded-xl border border-[#d6dcd5] bg-white p-3 text-center">
            <Star className="mx-auto h-4 w-4 fill-[#e5b132] text-[#a87616]" />
            <div className="font-display mt-1 text-lg font-extrabold text-[#1f272e] tabular-nums">
              {stats.totalStars}
            </div>
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Stars
            </div>
          </div>

          <div className="rounded-xl border border-[#d6dcd5] bg-white p-3 text-center">
            <Flame className="mx-auto h-4 w-4 text-[#d97706]" />
            <div className="font-display mt-1 text-lg font-extrabold text-[#1f272e] tabular-nums">
              {stats.dailyStreak}
            </div>
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Streak
            </div>
          </div>

          <div className="rounded-xl border border-[#d6dcd5] bg-white p-3 text-center">
            <div className="mx-auto flex h-4 items-center justify-center text-[10px] font-black text-[#225d6c]">
              BEST
            </div>
            <div className="font-display mt-1 text-lg font-extrabold text-[#1f272e] tabular-nums">
              {stats.fastestTimeMs !== null ? formatTime(stats.fastestTimeMs) : '—'}
            </div>
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Fastest
            </div>
          </div>
        </div>

        {/* Personal best row */}
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-[#d6dcd5] bg-[#eef1ec]/80 p-3 text-center">
          <div>
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Best Move
            </div>
            <div className="font-display mt-0.5 text-sm font-extrabold text-[#1f272e] tabular-nums">
              {stats.bestMovesSingle !== null ? stats.bestMovesSingle : '—'}
            </div>
          </div>
          <div className="border-x border-[#d3d9d3]">
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Avg Best
            </div>
            <div className="font-display mt-0.5 text-sm font-extrabold text-[#1f272e] tabular-nums">
              {stats.avgBestMoves !== null ? stats.avgBestMoves : '—'}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold tracking-wider text-[#62707c] uppercase">
              Dailies
            </div>
            <div className="font-display mt-0.5 text-sm font-extrabold text-[#1f272e] tabular-nums">
              {stats.dailyCompletedCount}
            </div>
          </div>
        </div>

        {/* Per-difficulty completion breakdown */}
        <div className="modal-scroll mt-4 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {stats.byDifficulty.map((bucket) => {
            const pct = Math.round((bucket.cleared / Math.max(1, bucket.total)) * 100);
            return (
              <div
                key={bucket.difficulty}
                className="rounded-xl border border-[#d6dcd5] bg-white px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-bold text-[#1f272e]">
                    {bucket.difficulty}
                  </span>
                  <span className="font-semibold text-[#52606b] tabular-nums">
                    {bucket.cleared} / {bucket.total}
                    {bucket.avgBestMoves !== null ? ` · Avg ${bucket.avgBestMoves}` : ''}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e3e8e2]">
                  <div
                    className="h-full rounded-full bg-[#4c8076] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

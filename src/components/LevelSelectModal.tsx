import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { LEVELS } from '../game/data/levels';
import { gameAudio } from '../game/logic/audio';
import { formatTime } from '../game/logic/board';
import {
  DIFFICULTY_TIERS,
  getLevelTimeLimitMs,
  getTierForLevelId,
} from '../game/logic/difficulty';
import { LevelProgress, MechanicTag } from '../game/types';

const MECHANIC_CHIP_META: Partial<
  Record<MechanicTag, { label: string; bg: string; fg: string }>
> = {
  long_vehicles: { label: 'Long', bg: '#e2eef4', fg: '#235878' },
  blocked_gates: { label: 'Gates', bg: '#f6e4df', fg: '#9c3725' },
  parking_queue: { label: 'Queue', bg: '#e1eff2', fg: '#225d6c' },
  obstacles: { label: 'Zones', bg: '#e8eae3', fg: '#4b5046' },
  moving_gates: { label: 'Signals', bg: '#f8ecd7', fg: '#995c0f' },
  special_vehicles: { label: 'Special', bg: '#dff0f2', fg: '#176270' },
  multi_entrance: { label: '2-Entry', bg: '#e1eff2', fg: '#225d6c' },
  combined: { label: 'Combo', bg: '#ebe7f4', fg: '#4e3f6e' },
  extreme: { label: 'Extreme', bg: '#f6e4df', fg: '#9c3725' },
};

interface LevelSelectModalProps {
  currentLevelId: number;
  unlockedLevelId: number;
  progress: Record<number, LevelProgress>;
  onSelect: (levelId: number) => void;
  onClose: () => void;
}

export function LevelSelectModal({
  currentLevelId,
  unlockedLevelId,
  progress,
  onSelect,
  onClose,
}: LevelSelectModalProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>(() =>
    getTierForLevelId(currentLevelId).id
  );

  const activeTier =
    DIFFICULTY_TIERS.find((t) => t.id === selectedTierId) ?? DIFFICULTY_TIERS[0];
  const visibleLevels = LEVELS.filter(
    (lvl) => lvl.id >= activeTier.minId && lvl.id <= activeTier.maxId
  );
  const clearedCount = Object.keys(progress).length;
  const progressPct = Math.min(100, Math.round((clearedCount / LEVELS.length) * 100));

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center px-3 py-4 sm:px-4"
      style={{ backgroundColor: 'rgba(20, 26, 32, 0.54)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Select Lot"
    >
      <div
        className="animate-modal-enter flex w-full max-w-[460px] flex-col rounded-2xl border border-[#c7cec7] p-5 sm:p-6"
        style={{
          backgroundColor: '#f6f7f2',
          boxShadow: '0 24px 60px rgba(15, 22, 28, 0.34)',
          maxHeight: '88vh',
        }}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1f272e]">
              Select Lot
            </h2>
            <p className="text-xs text-[#52606b] tabular-nums">
              {clearedCount} / {LEVELS.length} cleared · Clear each lot to unlock the next
            </p>
          </div>
          <button
            type="button"
            aria-label="Close level selector"
            onClick={() => {
              gameAudio.playButtonClick();
              onClose();
            }}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#cfd5cf] bg-white text-[#28323b] transition-colors hover:bg-[#eef1ec]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quiet linear progression bar */}
        <div
          className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e1e6e1]"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-[#4c8076] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Consecutive progression tier tabs */}
        <div
          className="mb-3 grid grid-cols-5 gap-1.5"
          role="tablist"
          aria-label="Difficulty tiers"
        >
          {DIFFICULTY_TIERS.map((tier) => {
            const active = tier.id === activeTier.id;
            const hasUnlocked = unlockedLevelId >= tier.minId;
            return (
              <button
                key={tier.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  gameAudio.playButtonClick();
                  setSelectedTierId(tier.id);
                }}
                className={`flex cursor-pointer flex-col items-center rounded-lg border px-1.5 py-2 text-center ${
                  active
                    ? 'border-[#e04632] bg-[#e04632] text-white shadow-sm'
                    : hasUnlocked
                    ? 'border-[#d2d8d2] bg-white text-[#3a4650] hover:border-[#aeb7af]'
                    : 'border-[#dce1dc] bg-[#e9ede8] text-[#7c8892]'
                }`}
              >
                <span className="font-display text-[11px] font-extrabold leading-tight tabular-nums">
                  {tier.rangeLabel === '71+' ? `71–${LEVELS.length}` : tier.rangeLabel}
                </span>
                <span className="mt-0.5 text-[10px] font-semibold leading-tight">
                  {tier.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="modal-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
          {visibleLevels.map((level) => {
            const locked = level.id > unlockedLevelId;
            const info = progress[level.id];
            const isCurrent = level.id === currentLevelId;
            const tags = (level.mechanics ?? [])
              .filter((m) => m in MECHANIC_CHIP_META)
              .slice(0, 2);

            return (
              <button
                key={level.id}
                type="button"
                disabled={locked}
                onClick={() => onSelect(level.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors sm:px-4 sm:py-3 ${
                  locked
                    ? 'cursor-not-allowed border-[#dde2dd] bg-[#edf0eb] opacity-65'
                    : isCurrent
                    ? 'cursor-pointer border-[#e04632] bg-white shadow-sm'
                    : 'cursor-pointer border-[#d2d8d2] bg-white hover:border-[#adb6ae]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums ${
                      locked
                        ? 'bg-[#dde2dd] text-[#7c8892]'
                        : info
                        ? 'bg-[#4c8076] text-white'
                        : 'bg-[#e04632] text-white'
                    }`}
                  >
                    {locked ? <Lock className="h-4 w-4" /> : level.id}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display truncate text-sm font-bold text-[#1f272e]">
                        {level.name}
                      </span>
                      {tags.map((tag) => {
                        const meta = MECHANIC_CHIP_META[tag];
                        if (!meta) return null;
                        return (
                          <span
                            key={tag}
                            className="rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide uppercase"
                            style={{ backgroundColor: meta.bg, color: meta.fg }}
                          >
                            {meta.label}
                          </span>
                        );
                      })}
                    </div>
                    <div className="text-xs text-[#52606b] tabular-nums">
                      {level.vehicles.length} cars · {level.cols}×{level.rows} · Time {formatTime(getLevelTimeLimitMs(level.id, level.par))}
                      {info ? ` · Best ${formatTime(info.bestTimeMs)}` : ''}
                    </div>
                  </div>
                </div>

                {/* Compact star indicators */}
                {!locked && (
                  <div
                    className="flex shrink-0 items-center gap-0.5"
                    aria-label={info ? `${info.stars} stars` : 'Not cleared'}
                  >
                    {[1, 2, 3].map((n) => (
                      <svg key={n} viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                        <path
                          d="M12 2.4l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.29l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
                          fill={info && info.stars >= n ? '#e5b132' : '#d9dfd9'}
                        />
                      </svg>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

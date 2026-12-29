import { Clock } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { formatTime } from '../game/logic/board';

interface TimeOutModalProps {
  levelId: number;
  levelName: string;
  timeLimitMs: number;
  onRetry: () => void;
  onOpenLevels: () => void;
  onTitle: () => void;
}

export function TimeOutModal({
  levelId,
  levelName,
  timeLimitMs,
  onRetry,
  onOpenLevels,
  onTitle,
}: TimeOutModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-4"
      style={{ backgroundColor: 'rgba(20, 26, 32, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-label={`Time's up on Lot ${levelId}`}
    >
      <div
        className="animate-modal-enter flex w-full max-w-[360px] flex-col items-center rounded-2xl border border-[#c7cec7] p-7 text-center"
        style={{
          backgroundColor: '#f6f7f2',
          boxShadow: '0 24px 60px rgba(15, 22, 28, 0.34)',
        }}
      >
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#fae4e0] text-[#c93424]">
          <Clock className="h-6 w-6" />
        </div>

        <p className="text-xs font-bold tracking-wider text-[#c93424] uppercase">
          Lot {levelId} · {levelName}
        </p>

        <h2 className="font-display mt-1 text-3xl font-extrabold text-[#1f272e]">
          Time&apos;s Up
        </h2>

        <p className="mt-2 text-sm text-[#52606b] tabular-nums">
          Time limit: {formatTime(timeLimitMs)}
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={() => {
              gameAudio.playButtonClick();
              onRetry();
            }}
            className="font-display w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#e04632] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#c83927]"
          >
            Try Again
          </button>

          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={() => {
                gameAudio.playButtonClick();
                onOpenLevels();
              }}
              className="flex-1 cursor-pointer whitespace-nowrap rounded-xl border border-[#cfd5cf] bg-white px-4 py-2.5 text-sm font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
            >
              Select Lot
            </button>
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

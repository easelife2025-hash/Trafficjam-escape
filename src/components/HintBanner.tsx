import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Lightbulb,
  Undo2,
  X,
} from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { MoveHint } from '../game/types';

interface HintBannerProps {
  hint: MoveHint;
  canUndo: boolean;
  onUndo: () => void;
  onDismiss: () => void;
}

export function HintBanner({
  hint,
  canUndo,
  onUndo,
  onDismiss,
}: HintBannerProps) {
  const isDeadEnd = hint.kind === 'dead_end';
  const isExit = hint.kind === 'exit';

  const DirIcon =
    hint.dir === 'right'
      ? ArrowRight
      : hint.dir === 'left'
      ? ArrowLeft
      : hint.dir === 'up'
      ? ArrowUp
      : hint.dir === 'down'
      ? ArrowDown
      : Lightbulb;

  const badgeBg = isDeadEnd
    ? 'bg-[#c93424]'
    : isExit
    ? 'bg-[#4c8076]'
    : 'bg-[#d98c16]';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[74px] z-10 flex justify-center px-3 sm:top-[76px]">
      <div
        data-testid="hint-banner"
        className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#c7cec7] px-3 py-1.5 sm:gap-3"
        style={{
          backgroundColor: 'rgba(246, 247, 242, 0.97)',
          boxShadow: '0 8px 22px rgba(24, 31, 38, 0.14)',
        }}
      >
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white ${badgeBg}`}
          aria-hidden="true"
        >
          {isDeadEnd ? (
            <AlertTriangle className="h-3.5 w-3.5 stroke-[2.4]" />
          ) : (
            <DirIcon className="h-3.5 w-3.5 stroke-[2.5]" />
          )}
        </span>

        <span className="font-display text-xs font-bold tracking-wide text-[#1f272e] sm:text-sm">
          {hint.shortCue}
        </span>

        {isDeadEnd && canUndo && (
          <button
            type="button"
            tabIndex={-1}
            data-testid="hint-undo"
            onClick={(e) => {
              e.currentTarget.blur();
              gameAudio.playButtonClick();
              onUndo();
            }}
            className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#cfd5cf] bg-white px-2.5 py-1 text-xs font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec] active:scale-95"
          >
            <Undo2 className="h-3.5 w-3.5 text-[#c93424]" />
            Undo
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          data-testid="dismiss-hint"
          aria-label="Dismiss hint"
          onClick={(e) => {
            e.currentTarget.blur();
            gameAudio.playButtonClick();
            onDismiss();
          }}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#cfd5cf] bg-white text-[#4a5763] transition-colors hover:bg-[#eef1ec] hover:text-[#1f272e] active:scale-95"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

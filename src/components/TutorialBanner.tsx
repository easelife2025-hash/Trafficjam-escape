import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, FastForward } from 'lucide-react';
import { TutorialHint } from '../game/types';

interface TutorialBannerProps {
  hint: TutorialHint;
  onSkip: () => void;
}

function DirectionBadge({ dir, isExit }: { dir: TutorialHint['dir']; isExit: boolean }) {
  const Icon =
    dir === 'right'
      ? ArrowRight
      : dir === 'left'
      ? ArrowLeft
      : dir === 'up'
      ? ArrowUp
      : ArrowDown;

  return (
    <span
      className={`flex h-6 w-6 items-center justify-center rounded-md text-white ${
        isExit ? 'bg-[#4c8076]' : 'bg-[#e04632]'
      }`}
      aria-hidden="true"
    >
      <Icon className="h-3.5 w-3.5 stroke-[2.5]" />
    </span>
  );
}

export function TutorialBanner({ hint, onSkip }: TutorialBannerProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[74px] z-10 flex justify-center px-3 sm:top-[76px]">
      <div
        data-testid="tutorial-banner"
        className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#c7cec7] px-3 py-1.5"
        style={{
          backgroundColor: 'rgba(246, 247, 242, 0.96)',
          boxShadow: '0 6px 18px rgba(24, 31, 38, 0.12)',
        }}
      >
        <DirectionBadge dir={hint.dir} isExit={hint.action === 'exit'} />

        <div className="flex items-center gap-2">
          <span className="font-display text-xs font-bold tracking-wide text-[#1f272e] sm:text-sm">
            {hint.shortCue}
          </span>
          <div className="flex items-center gap-1" aria-label={`Step ${hint.stepIndex} of ${hint.totalSteps}`}>
            {Array.from({ length: hint.totalSteps }, (_, idx) => {
              const step = idx + 1;
              const active = step === hint.stepIndex;
              const done = step < hint.stepIndex;
              return (
                <span
                  key={step}
                  className={`h-1.5 rounded-full transition-all ${
                    active
                      ? 'w-4 bg-[#e04632]'
                      : done
                      ? 'w-1.5 bg-[#4c8076]'
                      : 'w-1.5 bg-[#cfd5cf]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          tabIndex={-1}
          data-testid="skip-tutorial"
          onClick={(e) => {
            e.currentTarget.blur();
            onSkip();
          }}
          className="ml-1 flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-[#cfd5cf] bg-white px-2.5 py-1 text-xs font-semibold text-[#3f4d59] transition-colors hover:bg-[#eef1ec] hover:text-[#1f272e] active:scale-95"
        >
          <FastForward className="h-3 w-3" />
          Skip
        </button>
      </div>
    </div>
  );
}

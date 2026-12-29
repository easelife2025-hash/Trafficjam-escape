import {
  BusFront,
  Check,
  Construction,
  Layers,
  LogIn,
  ShieldBan,
  Shuffle,
  Sparkles,
  TrafficCone,
  Zap,
} from 'lucide-react';
import { MechanicTag, MechanicTeaching } from '../game/types';

interface TeachingBannerProps {
  teaching: MechanicTeaching;
  onDismiss: () => void;
}

const MECHANIC_ICON: Record<MechanicTag, typeof BusFront> = {
  basic: Sparkles,
  long_vehicles: BusFront,
  blocked_gates: ShieldBan,
  parking_queue: LogIn,
  obstacles: Construction,
  moving_gates: TrafficCone,
  special_vehicles: Shuffle,
  multi_entrance: LogIn,
  combined: Layers,
  extreme: Zap,
};

const MECHANIC_ACCENT: Record<MechanicTag, string> = {
  basic: '#4c8076',
  long_vehicles: '#2d6a8e',
  blocked_gates: '#b4432f',
  parking_queue: '#2f6d7d',
  obstacles: '#6b6f63',
  moving_gates: '#c27a1d',
  special_vehicles: '#1f7a8c',
  multi_entrance: '#2f6d7d',
  combined: '#5c4d7d',
  extreme: '#b4432f',
};

export function TeachingBanner({ teaching, onDismiss }: TeachingBannerProps) {
  const Icon = MECHANIC_ICON[teaching.mechanic] ?? Sparkles;
  const accent = MECHANIC_ACCENT[teaching.mechanic] ?? '#4c8076';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[74px] z-10 flex justify-center px-3 sm:top-[76px]">
      <div
        data-testid="teaching-banner"
        className="pointer-events-auto flex max-w-[680px] items-center gap-2.5 rounded-xl border border-[#c7cec7] px-3 py-1.5 sm:gap-3 sm:px-3.5 sm:py-2"
        style={{
          backgroundColor: 'rgba(246, 247, 242, 0.97)',
          boxShadow: '0 8px 22px rgba(24, 31, 38, 0.14)',
        }}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white sm:h-8 sm:w-8"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4 stroke-[2.2]" />
        </span>

        <div className="min-w-0 flex-1 leading-snug">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase"
              style={{ backgroundColor: accent }}
            >
              {teaching.badge}
            </span>
            <span className="font-display text-xs font-extrabold text-[#1f272e] sm:text-sm">
              {teaching.title}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-medium text-[#4a5763] sm:text-xs">
            {teaching.cue}
          </p>
        </div>

        <button
          type="button"
          tabIndex={-1}
          data-testid="dismiss-teaching"
          onClick={(e) => {
            e.currentTarget.blur();
            onDismiss();
          }}
          className="flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#cfd5cf] bg-white px-2.5 py-1 text-xs font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec] active:scale-95"
        >
          <Check className="h-3.5 w-3.5 text-[#4c8076]" />
          Got it
        </button>
      </div>
    </div>
  );
}

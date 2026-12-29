import {
  AlertCircle,
  Loader2,
  Play,
  X,
} from 'lucide-react';
import { gameAudio } from '../game/logic/audio';

interface HintAdOfferBannerProps {
  onWatchAd: () => void;
  onDismiss: () => void;
}

/**
 * Optional, non-blocking rewarded-ad prompt shown only after free hints for the
 * current lot are used and CrazyGames ads are available. Players can always decline
 * and continue solving normally without watching an ad.
 */
export function HintAdOfferBanner({
  onWatchAd,
  onDismiss,
}: HintAdOfferBannerProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[68px] z-20 flex justify-center px-3 sm:top-[68px]">
      <div
        data-testid="hint-ad-offer"
        role="dialog"
        aria-label="Optional rewarded hint"
        className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-[#c7cec7] px-3.5 py-2 sm:gap-3"
        style={{
          backgroundColor: 'rgba(246, 247, 242, 0.98)',
          boxShadow: '0 10px 26px rgba(24, 31, 38, 0.18)',
        }}
      >
        <span className="font-display text-xs font-bold text-[#1f272e] sm:text-sm">
          Free hints used — optional short ad for another hint?
        </span>

        <button
          type="button"
          tabIndex={-1}
          data-testid="hint-watch-ad-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            gameAudio.playButtonClick();
            onWatchAd();
          }}
          className="flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#e04632] px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-[#c83927] active:scale-95"
        >
          <Play className="h-3 w-3 fill-current" />
          Watch Ad
        </button>

        <button
          type="button"
          tabIndex={-1}
          data-testid="hint-skip-ad-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            gameAudio.playButtonClick();
            onDismiss();
          }}
          className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-[#cfd5cf] bg-white px-2.5 py-1 text-xs font-semibold text-[#3b4752] transition-colors hover:bg-[#eef1ec] active:scale-95"
        >
          <X className="h-3.5 w-3.5" />
          Keep Playing
        </button>
      </div>
    </div>
  );
}

interface AdLoadingOverlayProps {
  visible: boolean;
}

export function AdLoadingOverlay({ visible }: AdLoadingOverlayProps) {
  if (!visible) return null;
  return (
    <div
      data-testid="ad-loading-overlay"
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#182026]/55 backdrop-blur-[2px]"
    >
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#cfd5cf] bg-[#f6f7f2] px-5 py-3 shadow-lg">
        <Loader2 className="h-4 w-4 animate-spin text-[#e04632]" />
        <span className="font-display text-sm font-bold text-[#1f272e]">
          Loading break…
        </span>
      </div>
    </div>
  );
}

interface AdStatusToastProps {
  message: string | null;
}

export function AdStatusToast({ message }: AdStatusToastProps) {
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-3 sm:bottom-12">
      <div
        data-testid="ad-status-toast"
        role="status"
        className="flex items-center gap-2 rounded-xl border border-[#d6c9b2] bg-[#fdf6e8] px-3.5 py-2 text-xs font-semibold text-[#6e4609] shadow-md"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#b86e0c]" />
        <span>{message}</span>
      </div>
    </div>
  );
}

import { Check, Lock, X } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import {
  CAR_SKINS,
  CarSkin,
  isSkinUnlocked,
  PlayerStatsSummary,
} from '../game/logic/progression';

interface GarageModalProps {
  selectedSkinId: string;
  stats: PlayerStatsSummary;
  onSelectSkin: (skinId: string) => void;
  onClose: () => void;
}

function SkinCarPreview({ skin }: { skin: CarSkin }) {
  return (
    <svg viewBox="0 0 112 52" className="h-12 w-24 shrink-0" aria-hidden="true">
      <rect x="10" y="9" width="92" height="36" rx="12" fill="#182026" opacity="0.20" />
      <rect x="8" y="6" width="92" height="36" rx="12" fill={skin.color} />
      <rect x="13" y="21" width="82" height="6" fill={skin.accentColor} />
      <rect x="59" y="10" width="16" height="28" rx="4" fill="#1f2b37" />
      <rect x="22" y="11" width="13" height="26" rx="3.5" fill="#1f2b37" />
      <rect x="94" y="11" width="5" height="9" rx="1.5" fill="#fff4d4" />
      <rect x="94" y="28" width="5" height="9" rx="1.5" fill="#fff4d4" />
      <rect x="8" y="11" width="3.5" height="8" rx="1" fill="#c93424" />
      <rect x="8" y="29" width="3.5" height="8" rx="1" fill="#c93424" />
    </svg>
  );
}

export function GarageModal({
  selectedSkinId,
  stats,
  onSelectSkin,
  onClose,
}: GarageModalProps) {
  const unlockedCount = CAR_SKINS.filter((s) => isSkinUnlocked(s, stats)).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center px-3 py-4 sm:px-4"
      style={{ backgroundColor: 'rgba(20, 26, 32, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Car garage"
    >
      <div
        data-testid="garage-modal"
        className="animate-modal-enter flex w-full max-w-[440px] flex-col rounded-2xl border border-[#c7cec7] p-5 sm:p-6"
        style={{
          backgroundColor: '#f6f7f2',
          boxShadow: '0 24px 60px rgba(15, 22, 28, 0.34)',
          maxHeight: '88vh',
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1f272e]">Car Garage</h2>
            <p className="text-xs text-[#52606b] tabular-nums">
              {unlockedCount} / {CAR_SKINS.length} appearances unlocked
            </p>
          </div>
          <button
            type="button"
            aria-label="Close garage"
            onClick={() => {
              gameAudio.playButtonClick();
              onClose();
            }}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#cfd5cf] bg-white text-[#28323b] transition-colors hover:bg-[#eef1ec]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="modal-scroll grid min-h-0 flex-1 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {CAR_SKINS.map((skin) => {
            const unlocked = isSkinUnlocked(skin, stats);
            const equipped = skin.id === selectedSkinId;

            return (
              <button
                key={skin.id}
                type="button"
                disabled={!unlocked}
                data-testid={`skin-card-${skin.id}`}
                onClick={() => onSelectSkin(skin.id)}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                  equipped
                    ? 'cursor-pointer border-[#e04632] bg-white shadow-sm ring-1 ring-[#e04632]/30'
                    : unlocked
                    ? 'cursor-pointer border-[#cfd5cf] bg-white hover:border-[#98a399]'
                    : 'cursor-not-allowed border-[#dde2dd] bg-[#ebefea] opacity-75'
                }`}
              >
                <div className="relative flex w-full items-center justify-center py-1">
                  <div className={unlocked ? '' : 'opacity-45 grayscale-[35%]'}>
                    <SkinCarPreview skin={skin} />
                  </div>
                  {!unlocked && (
                    <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#3a4650] text-white">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                  {equipped && (
                    <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#e04632] text-white">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                <div className="font-display mt-1 text-sm font-bold text-[#1f272e]">
                  {skin.name}
                </div>
                <div
                  className={`mt-0.5 text-[11px] font-semibold ${
                    equipped
                      ? 'text-[#e04632]'
                      : unlocked
                      ? 'text-[#4c8076]'
                      : 'text-[#62707c]'
                  }`}
                >
                  {equipped ? 'Equipped' : unlocked ? 'Tap to equip' : skin.unlockLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

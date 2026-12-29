import { BarChart3, Car, Clock } from 'lucide-react';
import { gameAudio } from '../game/logic/audio';
import { AudioSettingsPanel } from './AudioSettingsPanel';

interface PauseModalProps {
  levelId: number;
  levelName: string;
  isDailyMode?: boolean;
  timerEnabled: boolean;
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  onToggleTimer: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onMusicVolumeChange: (volume: number) => void;
  onSfxVolumeChange: (volume: number) => void;
  onOpenStats: () => void;
  onOpenGarage: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenLevels: () => void;
  onTitle: () => void;
}

export function PauseModal({
  levelId,
  levelName,
  isDailyMode = false,
  timerEnabled,
  muted,
  musicEnabled,
  sfxEnabled,
  musicVolume,
  sfxVolume,
  onToggleTimer,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onOpenStats,
  onOpenGarage,
  onResume,
  onRestart,
  onOpenLevels,
  onTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-4"
      style={{ backgroundColor: 'rgba(20, 26, 32, 0.52)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Game Paused"
    >
      <div
        className="animate-modal-enter flex w-full max-w-[360px] flex-col items-center rounded-2xl border border-[#c7cec7] p-6 text-center sm:p-6"
        style={{
          backgroundColor: '#f6f7f2',
          boxShadow: '0 24px 60px rgba(15, 22, 28, 0.34)',
        }}
      >
        <p className="text-xs font-bold tracking-wider text-[#62707c] uppercase">
          {isDailyMode ? `Daily · ${levelName}` : `Lot ${levelId} · ${levelName}`}
        </p>
        <h2 className="font-display mt-1 text-3xl font-extrabold text-[#1f272e]">Paused</h2>

        <div className="mt-4 flex w-full flex-col gap-2.5">
          <AudioSettingsPanel
            muted={muted}
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            musicVolume={musicVolume}
            sfxVolume={sfxVolume}
            onToggleMute={onToggleMute}
            onToggleMusic={onToggleMusic}
            onToggleSfx={onToggleSfx}
            onMusicVolumeChange={onMusicVolumeChange}
            onSfxVolumeChange={onSfxVolumeChange}
          />

          <button
            type="button"
            data-testid="timer-toggle-pause"
            aria-pressed={timerEnabled}
            onClick={onToggleTimer}
            className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 text-xs font-bold transition-colors active:scale-[0.99] ${
              timerEnabled
                ? 'border-[#d89b3c] bg-[#fdf2df] text-[#8d5a0b]'
                : 'border-[#cfd5cf] bg-white text-[#52606b]'
            }`}
          >
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Countdown Timer
            </span>
            <span className="text-[10px] font-extrabold uppercase">
              {timerEnabled ? 'On' : 'Off'}
            </span>
          </button>
        </div>

        <div className="mt-4 flex w-full flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              gameAudio.playButtonClick();
              onResume();
            }}
            className="font-display w-full cursor-pointer whitespace-nowrap rounded-xl bg-[#e04632] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#c83927]"
          >
            Resume
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                gameAudio.playButtonClick();
                onOpenStats();
              }}
              className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#cfd5cf] bg-white px-3 text-xs font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
            >
              <BarChart3 className="h-3.5 w-3.5 text-[#225d6c]" />
              Stats
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playButtonClick();
                onOpenGarage();
              }}
              className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#cfd5cf] bg-white px-3 text-xs font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
            >
              <Car className="h-3.5 w-3.5 text-[#e04632]" />
              Garage
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                gameAudio.playButtonClick();
                onRestart();
              }}
              className="cursor-pointer whitespace-nowrap rounded-xl border border-[#cfd5cf] bg-white px-3 py-2.5 text-sm font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playButtonClick();
                onOpenLevels();
              }}
              className="cursor-pointer whitespace-nowrap rounded-xl border border-[#cfd5cf] bg-white px-3 py-2.5 text-sm font-semibold text-[#28323b] transition-colors hover:bg-[#eef1ec]"
            >
              Select Lot
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              gameAudio.playButtonClick();
              onTitle();
            }}
            className="w-full cursor-pointer whitespace-nowrap rounded-xl px-5 py-2 text-sm font-semibold text-[#52606b] transition-colors hover:bg-[#e8ece6] hover:text-[#1f272e]"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
}

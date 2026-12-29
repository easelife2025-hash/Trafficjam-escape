import { Music, Volume2, VolumeX, Waves } from 'lucide-react';

interface AudioSettingsPanelProps {
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onMusicVolumeChange: (volume: number) => void;
  onSfxVolumeChange: (volume: number) => void;
  compact?: boolean;
}

export function AudioSettingsPanel({
  muted,
  musicEnabled,
  sfxEnabled,
  musicVolume,
  sfxVolume,
  onToggleMute,
  onToggleMusic,
  onToggleSfx,
  onMusicVolumeChange,
  onSfxVolumeChange,
  compact = false,
}: AudioSettingsPanelProps) {
  const effectiveMusicPct = muted || !musicEnabled ? 0 : Math.round(musicVolume * 100);
  const effectiveSfxPct = muted || !sfxEnabled ? 0 : Math.round(sfxVolume * 100);

  return (
    <div
      data-testid="audio-settings-panel"
      className={`flex w-full flex-col gap-2.5 text-left ${
        compact ? '' : 'rounded-xl border border-[#d6dcd5] bg-[#eef1ec]/80 p-3'
      }`}
    >
      {/* Master Mute row */}
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#52606b] uppercase">
          {muted ? (
            <VolumeX className="h-3.5 w-3.5 text-[#c93424]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#225d6c]" />
          )}
          Audio
        </span>
        <button
          type="button"
          data-testid="audio-mute-toggle"
          aria-pressed={muted}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors active:scale-95 ${
            muted
              ? 'border-[#e04632] bg-[#fbe9e6] text-[#b43020]'
              : 'border-[#c7cec7] bg-white text-[#1f272e] hover:bg-[#e8ece6]'
          }`}
        >
          {muted ? 'Muted' : 'Mute All'}
        </button>
      </div>

      {/* Music toggle + slider */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="audio-music-toggle"
            aria-pressed={!muted && musicEnabled}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMusic();
            }}
            className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-95 ${
              !muted && musicEnabled
                ? 'border-[#7ca3ad] bg-[#e6f0f2] text-[#1d4e5a]'
                : 'border-[#cfd5cf] bg-white/70 text-[#687580]'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span>Music</span>
            <span className="ml-0.5 text-[10px] font-bold uppercase opacity-80">
              {!muted && musicEnabled ? 'On' : 'Off'}
            </span>
          </button>
          <span className="text-[11px] font-bold tabular-nums text-[#52606b]">
            {effectiveMusicPct}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          aria-label="Music volume"
          data-testid="audio-music-slider"
          value={effectiveMusicPct}
          onChange={(e) => onMusicVolumeChange(Number(e.target.value) / 100)}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#d4dad3] accent-[#225d6c]"
        />
      </div>

      {/* Sound Effects toggle + slider */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="audio-sfx-toggle"
            aria-pressed={!muted && sfxEnabled}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleSfx();
            }}
            className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors active:scale-95 ${
              !muted && sfxEnabled
                ? 'border-[#df9b8e] bg-[#fbece9] text-[#a53526]'
                : 'border-[#cfd5cf] bg-white/70 text-[#687580]'
            }`}
          >
            <Waves className="h-3.5 w-3.5" />
            <span>Sound FX</span>
            <span className="ml-0.5 text-[10px] font-bold uppercase opacity-80">
              {!muted && sfxEnabled ? 'On' : 'Off'}
            </span>
          </button>
          <span className="text-[11px] font-bold tabular-nums text-[#52606b]">
            {effectiveSfxPct}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          aria-label="Sound effects volume"
          data-testid="audio-sfx-slider"
          value={effectiveSfxPct}
          onChange={(e) => onSfxVolumeChange(Number(e.target.value) / 100)}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#d4dad3] accent-[#e04632]"
        />
      </div>
    </div>
  );
}

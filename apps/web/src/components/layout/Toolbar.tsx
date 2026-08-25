import { useVoices } from '../../features/tts/useVoices';

interface ToolbarProps {
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onReset: () => void;
  viewMode: 'table' | 'card';
  onViewModeChange: (mode: 'table' | 'card') => void;
  isSoundOn: boolean;
  onToggleSound: () => void;
  onTestVoice: () => void;
  rate: number;
  onRateChange: (rate: number) => void;
  pauseMs: number;
  onPauseChange: (pauseMs: number) => void;
  selectedVoice: string;
  onVoiceChange: (voice: string) => void;
  voicesLoading: boolean;
  voicesError: string | null;
}

export function Toolbar({
  isPlaying,
  onPlay,
  onPause,
  onNext,
  onPrevious,
  onReset,
  viewMode,
  onViewModeChange,
  isSoundOn,
  onToggleSound,
  onTestVoice,
  rate,
  onRateChange,
  pauseMs,
  onPauseChange,
  selectedVoice,
  onVoiceChange,
  voicesLoading,
  voicesError,
}: ToolbarProps) {
  const { voices } = useVoices(selectedVoice);

  return (
    <section className="toolbar" role="toolbar" aria-label="Karaoke controls">
      <button
        className="btn primary"
        onClick={isPlaying ? onPause : onPlay}
        aria-pressed={isPlaying}
      >
        {isPlaying ? '⏸ Tạm dừng' : '▶ Bắt đầu'}
      </button>
      <button onClick={onPrevious} aria-label="Previous">← Lùi</button>
      <button onClick={onNext} aria-label="Next">Tiếp →</button>
      <button onClick={onReset} aria-label="Reset">↺ Từ đầu</button>
      <div className="sep" aria-hidden="true" />

      <button
        className={`btn mode ${viewMode === 'table' ? 'active' : ''}`}
        onClick={() => onViewModeChange('table')}
        aria-pressed={viewMode === 'table'}
      >
        ▦ Bảng
      </button>
      <button
        className={`btn mode ${viewMode === 'card' ? 'active' : ''}`}
        onClick={() => onViewModeChange('card')}
        aria-pressed={viewMode === 'card'}
      >
        ▢ Thẻ lật
      </button>
      <div className="sep" aria-hidden="true" />

      <button
        className={`btn ${isSoundOn ? 'green' : ''}`}
        onClick={onToggleSound}
        aria-pressed={isSoundOn}
      >
        {isSoundOn ? '🔊 Edge TTS Việt' : '🔇 Tắt tiếng'}
      </button>
      <button onClick={onTestVoice} disabled={voicesLoading} aria-label="Test voice">
        🎙️ Thử giọng Việt
      </button>

      <div className="control-group">
        <label htmlFor="voiceSelect">Giọng</label>
        <select
          id="voiceSelect"
          value={selectedVoice}
          onChange={(e) => onVoiceChange(e.target.value)}
          disabled={voicesLoading}
          aria-describedby={voicesError ? 'voice-error' : undefined}
        >
          {voices.map((voice) => (
            <option key={voice.id} value={voice.id}>
              🇻🇳 {voice.name}
            </option>
          ))}
        </select>
        {voicesError && <span id="voice-error" className="voice-error">{voicesError}</span>}
        {voicesLoading && <span className="loading-indicator" aria-live="polite">Đang tải...</span>}
      </div>

      <div className="control-group">
        <label htmlFor="rate">Tốc độ</label>
        <input
          id="rate"
          type="range"
          min="0.55"
          max="1.15"
          step="0.05"
          value={rate}
          onChange={(e) => onRateChange(Number(e.target.value))}
          aria-valuetext={`${rate}×`}
        />
        <span id="rateValue">{rate.toFixed(2)}×</span>
      </div>

      <div className="control-group">
        <label htmlFor="pause">Nghỉ</label>
        <select
          id="pause"
          value={pauseMs}
          onChange={(e) => onPauseChange(Number(e.target.value))}
        >
          <option value="350">Ngắn</option>
          <option value="700">Vừa</option>
          <option value="1100">Dài</option>
        </select>
      </div>
    </section>
  );
}
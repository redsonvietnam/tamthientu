interface VoiceWarningProps {
  visible: boolean;
  message?: string;
}

export function VoiceWarning({ visible, message }: VoiceWarningProps) {
  if (!visible) return null;

  return (
    <div className="voice-warning show" role="alert" aria-live="assertive">
      {message || (
        <>
          ⚠️ Không kết nối được Edge TTS server. Hãy chắc chắn server đang chạy tại
          <code> http://localhost:8001</code>.
          <br />
          Chạy: <code>python -m uvicorn app.main:app --port 8001 --host 0.0.0.0</code>
        </>
      )}
    </div>
  );
}
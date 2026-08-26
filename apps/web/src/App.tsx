import { useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Toolbar } from './components/layout/Toolbar';
import { StatusBar } from './components/layout/StatusBar';
import { VoiceWarning } from './components/tts/VoiceWarning';
import { TableView } from './components/karaoke/TableView';
import { FlashcardView } from './components/flashcards/FlashcardView';
import { useKaraoke } from './features/karaoke/useKaraoke';
import { useKeyboardShortcuts, useInputFocus } from './features/karaoke/useKeyboardShortcuts';
import { characters, blocks } from '@tamthientu/data';
import { ttsClient } from './features/tts/client';

function App() {
  const karaoke = useKaraoke({
    characters,
    blocks,
    initialVoice: 'vi-VN-HoaiMyNeural',
    initialRate: 0.82,
    initialPauseMs: 700,
  });

  const [voiceWarning, setVoiceWarning] = useState<{ visible: boolean; message?: string }>({
    visible: false,
  });

  const isInputFocused = useInputFocus();
  const { state, actions, dispatch, currentCharacter, currentBlockIndex } = karaoke;

  // Keyboard shortcuts
  useKeyboardShortcuts({
    enabled: true,
    onAction: (action) => dispatch(action),
    isPlaying: state.isPlaying,
    isInputFocused,
  });

  // Check TTS server health on mount
  useEffect(() => {
    let mounted = true;
    ttsClient.health()
      .then(() => {
        if (mounted) setVoiceWarning({ visible: false });
      })
      .catch(() => {
        if (mounted) {
          setVoiceWarning({
            visible: true,
            message: '⚠️ Không kết nối được Edge TTS server. Hãy chắc chắn server đang chạy tại <code>http://localhost:8001</code>. Chạy: <code>python -m uvicorn app.main:app --port 8001 --host 0.0.0.0</code>',
          });
        }
      });
    return () => { mounted = false; };
  }, []);

  const handleTestVoice = async () => {
    try {
      await ttsClient.speak('Xin chào. Đây là giọng đọc tiếng Việt Microsoft. Thiên, trời.', state.selectedVoice);
      setVoiceWarning({ visible: false });
    } catch (error) {
      console.error('Test voice failed:', error);
      setVoiceWarning({ visible: true, message: '⚠️ Không thể phát giọng test. Kiểm tra server TTS.' });
    }
  };

  return (
    <div className="app">
      <Header />

      <Toolbar
        isPlaying={state.isPlaying}
        onPlay={actions.play}
        onPause={actions.pause}
        onNext={actions.next}
        onPrevious={actions.previous}
        onReset={actions.reset}
        viewMode={state.viewMode}
        onViewModeChange={actions.setViewMode}
        isSoundOn={state.isSoundOn}
        onToggleSound={actions.toggleSound}
        onTestVoice={handleTestVoice}
        rate={state.rate}
        onRateChange={actions.setRate}
        pauseMs={state.pauseMs}
        onPauseChange={actions.setPause}
        selectedVoice={state.selectedVoice}
        onVoiceChange={actions.setVoice}
        voicesLoading={false}
        voicesError={null}
      />

      <StatusBar
        currentIndex={state.currentIndex}
        totalCount={characters.length}
        currentCharacter={currentCharacter ? { hanViet: currentCharacter.hanViet, meaningVi: currentCharacter.meaningVi } : null}
      />

      <VoiceWarning visible={voiceWarning.visible} message={voiceWarning.message} />

      {state.viewMode === 'table' ? (
        <TableView
          blocks={blocks}
          currentIndex={state.currentIndex}
          onCellClick={actions.jumpTo}
        />
      ) : (
        <FlashcardView
          blocks={blocks}
          currentIndex={state.currentIndex}
          currentBlockIndex={currentBlockIndex}
          onCardClick={actions.jumpTo}
          onPreviousBlock={() => actions.shiftBlock(-1)}
          onNextBlock={() => actions.shiftBlock(1)}
          hasPreviousBlock={currentBlockIndex > 0}
          hasNextBlock={currentBlockIndex < blocks.length - 1}
        />
      )}

      <div className="help">
        Mẹo: bấm trực tiếp vào một ô hoặc một thẻ để nhảy đến từ đó và nghe lại.
      </div>
    </div>
  );
}

export default App;
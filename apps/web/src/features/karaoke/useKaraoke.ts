/**
 * Karaoke State Management Hook
 * Encapsulates all karaoke playback logic
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  KaraokeState,
  KaraokeAction,
  HanCharacter,
} from '@tamthientu/types';
import { ttsClient } from '../tts/client';

const CHARACTERS_PER_BLOCK = 8;
const STORAGE_KEY = 'tamthientu-karaoke-progress';
const STORAGE_VERSION = 1;

interface LessonBlock {
  id: string;
  title: string;
  order: number;
  characters: HanCharacter[];
}

interface PersistedProgress {
  version: number;
  currentIndex: number;
  isSoundOn: boolean;
  rate: number;
  pauseMs: number;
  selectedVoice: string;
}

interface UseKaraokeOptions {
  characters: HanCharacter[];
  blocks: LessonBlock[];
  initialVoice?: string;
  initialRate?: number;
  initialPauseMs?: number;
}

function loadPersistedProgress(): PersistedProgress | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored);

    if (parsed.version !== STORAGE_VERSION) {
      console.warn('Storage version mismatch');
      return null;
    }

    if (
      typeof parsed.currentIndex !== 'number' ||
      typeof parsed.isSoundOn !== 'boolean' ||
      typeof parsed.rate !== 'number' ||
      typeof parsed.pauseMs !== 'number' ||
      typeof parsed.selectedVoice !== 'string'
    ) {
      console.warn('Invalid storage schema');
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn('Failed to parse persisted progress:', error);
    return null;
  }
}

function saveProgress(progress: PersistedProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.warn('Failed to save progress:', error);
  }
}

function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear progress:', error);
  }
}

function normalizeIndex(index: number, length: number): number {
  if (length === 0) return 0;
  if (index < 0) return 0;
  if (index >= length) return length - 1;
  return index;
}

export function useKaraoke({
  characters,
  blocks,
  initialVoice = 'vi-VN-HoaiMyNeural',
  initialRate = 0.82,
  initialPauseMs = 700,
}: UseKaraokeOptions) {
  const persisted = loadPersistedProgress();
  const initialIndex = persisted
    ? normalizeIndex(persisted.currentIndex, characters.length)
    : 0;

  const [state, setState] = useState<KaraokeState>({
    currentIndex: initialIndex,
    isPlaying: false,
    isSoundOn: persisted?.isSoundOn ?? true,
    viewMode: 'table',
    currentBlockIndex: Math.floor(initialIndex / CHARACTERS_PER_BLOCK),
    rate: persisted?.rate ?? initialRate,
    pauseMs: persisted?.pauseMs ?? initialPauseMs,
    selectedVoice: persisted?.selectedVoice ?? initialVoice,
  });

  const generationRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dispatchRef = useRef<(action: KaraokeAction) => void>();
  const isMountedRef = useRef(true);

  const currentBlockIndex = Math.floor(state.currentIndex / CHARACTERS_PER_BLOCK);
  const currentCharacter = characters[state.currentIndex];
  const isLastItem = state.currentIndex === characters.length - 1;

  // Persist progress when relevant state changes
  useEffect(() => {
    if (!isMountedRef.current) return;

    const progress: PersistedProgress = {
      version: STORAGE_VERSION,
      currentIndex: state.currentIndex,
      isSoundOn: state.isSoundOn,
      rate: state.rate,
      pauseMs: state.pauseMs,
      selectedVoice: state.selectedVoice,
    };
    saveProgress(progress);
  }, [state.currentIndex, state.isSoundOn, state.rate, state.pauseMs, state.selectedVoice]);

  const cancelSpeech = useCallback(() => {
    generationRef.current++;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const dispatch = useCallback((action: KaraokeAction) => {
    dispatchRef.current = dispatch;
    setState((prev) => {
      const nextState = { ...prev };

      switch (action.type) {
        case 'PLAY':
          nextState.isPlaying = true;
          break;
        case 'PAUSE':
          nextState.isPlaying = false;
          break;
        case 'NEXT': {
          if (prev.currentIndex < characters.length - 1) {
            nextState.currentIndex = prev.currentIndex + 1;
            nextState.currentBlockIndex = Math.floor(nextState.currentIndex / CHARACTERS_PER_BLOCK);
          }
          break;
        }
        case 'PREVIOUS': {
          if (prev.currentIndex > 0) {
            nextState.currentIndex = prev.currentIndex - 1;
            nextState.currentBlockIndex = Math.floor(nextState.currentIndex / CHARACTERS_PER_BLOCK);
          }
          break;
        }
        case 'RESET':
          nextState.currentIndex = 0;
          nextState.currentBlockIndex = 0;
          break;
        case 'JUMP_TO': {
          const targetIndex = normalizeIndex(action.payload, characters.length);
          nextState.currentIndex = targetIndex;
          nextState.currentBlockIndex = Math.floor(targetIndex / CHARACTERS_PER_BLOCK);
          break;
        }
        case 'SET_VOICE':
          nextState.selectedVoice = action.payload;
          break;
        case 'SET_RATE':
          nextState.rate = action.payload;
          break;
        case 'SET_PAUSE':
          nextState.pauseMs = action.payload;
          break;
        case 'TOGGLE_SOUND':
          nextState.isSoundOn = !prev.isSoundOn;
          break;
        case 'SET_VIEW_MODE':
          nextState.viewMode = action.payload;
          break;
        case 'SHIFT_BLOCK': {
          const newBlockIndex = Math.min(
            blocks.length - 1,
            Math.max(0, prev.currentBlockIndex + action.payload)
          );
          nextState.currentBlockIndex = newBlockIndex;
          nextState.currentIndex = newBlockIndex * CHARACTERS_PER_BLOCK;
          break;
        }
      }

      return nextState;
    });
  }, [characters.length, blocks.length]);

  // Initialize dispatchRef
  dispatchRef.current = dispatch;

  const speakCurrent = useCallback(async () => {
    if (!state.isSoundOn || !state.isPlaying || !currentCharacter) return;

    const myGen = ++generationRef.current;
    const text = `${currentCharacter.hanViet}. ${currentCharacter.meaningVi}.`;

    try {
      await ttsClient.speak(text, state.selectedVoice);
    } catch (error) {
      console.error('TTS error:', error);
      if (myGen !== generationRef.current || !state.isPlaying) return;
    }

    if (myGen !== generationRef.current || !state.isPlaying) return;

    // At last item: stop auto-advance
    if (isLastItem) {
      // Auto-pause at the end
      dispatchRef.current?.({ type: 'PAUSE' });
      return;
    }

    timeoutRef.current = setTimeout(() => {
      if (myGen !== generationRef.current || !state.isPlaying) return;
      dispatchRef.current?.({ type: 'NEXT' });
    }, state.pauseMs);
  }, [state.isSoundOn, state.isPlaying, state.selectedVoice, state.pauseMs, currentCharacter, isLastItem]);

  // Auto-speak when playing state changes or index changes
  useEffect(() => {
    if (!isMountedRef.current) return;

    if (state.isPlaying) {
      speakCurrent();
    } else {
      cancelSpeech();
    }
    return cancelSpeech;
  }, [state.isPlaying, state.currentIndex, speakCurrent, cancelSpeech]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelSpeech();
    };
  }, [cancelSpeech]);

  // Handle character changes (dataset changes)
  useEffect(() => {
    // Normalize current index if dataset changed
    const normalizedIndex = normalizeIndex(state.currentIndex, characters.length);
    if (normalizedIndex !== state.currentIndex) {
      setState((prev) => ({
        ...prev,
        currentIndex: normalizedIndex,
        currentBlockIndex: Math.floor(normalizedIndex / CHARACTERS_PER_BLOCK),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [characters.length]);

  const actions = {
    play: () => dispatch({ type: 'PLAY' }),
    pause: () => dispatch({ type: 'PAUSE' }),
    togglePlay: () => dispatch({ type: state.isPlaying ? 'PAUSE' : 'PLAY' }),
    next: () => dispatch({ type: 'NEXT' }),
    previous: () => dispatch({ type: 'PREVIOUS' }),
    reset: () => dispatch({ type: 'RESET' }),
    jumpTo: (index: number) => dispatch({ type: 'JUMP_TO', payload: index }),
    setVoice: (voice: string) => dispatch({ type: 'SET_VOICE', payload: voice }),
    setRate: (rate: number) => dispatch({ type: 'SET_RATE', payload: rate }),
    setPause: (pauseMs: number) => dispatch({ type: 'SET_PAUSE', payload: pauseMs }),
    toggleSound: () => dispatch({ type: 'TOGGLE_SOUND' }),
    setViewMode: (mode: 'table' | 'card') => dispatch({ type: 'SET_VIEW_MODE', payload: mode }),
    shiftBlock: (delta: number) => dispatch({ type: 'SHIFT_BLOCK', payload: delta }),
    clearProgress: () => {
      clearProgress();
      dispatch({ type: 'RESET' });
    },
  };

  return {
    state,
    currentCharacter,
    currentBlockIndex,
    isLastItem,
    actions,
    dispatch,
  };
}

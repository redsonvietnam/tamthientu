/**
 * Karaoke State Management Hook
 * Encapsulates all karaoke playback logic
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  KaraokeState,
  KaraokeAction,
  HanCharacter,
  LessonBlock,
} from '@tamthientu/types';
import { ttsClient } from '../tts/client';

const CHARACTERS_PER_BLOCK = 8;

interface UseKaraokeOptions {
  characters: HanCharacter[];
  blocks: LessonBlock[];
  initialVoice?: string;
  initialRate?: number;
  initialPauseMs?: number;
}

export function useKaraoke({
  characters,
  blocks,
  initialVoice = 'vi-VN-HoaiMyNeural',
  initialRate = 0.82,
  initialPauseMs = 700,
}: UseKaraokeOptions) {
  const [state, setState] = useState<KaraokeState>({
    currentIndex: 0,
    isPlaying: false,
    isSoundOn: true,
    viewMode: 'table',
    currentBlockIndex: 0,
    rate: initialRate,
    pauseMs: initialPauseMs,
    selectedVoice: initialVoice,
  });

  const generationRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dispatchRef = useRef<(action: KaraokeAction) => void>();

  const currentBlockIndex = Math.floor(state.currentIndex / CHARACTERS_PER_BLOCK);
  const currentCharacter = characters[state.currentIndex];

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
        case 'NEXT':
          nextState.currentIndex = (prev.currentIndex + 1) % characters.length;
          nextState.currentBlockIndex = Math.floor(nextState.currentIndex / CHARACTERS_PER_BLOCK);
          break;
        case 'PREVIOUS':
          nextState.currentIndex = (prev.currentIndex - 1 + characters.length) % characters.length;
          nextState.currentBlockIndex = Math.floor(nextState.currentIndex / CHARACTERS_PER_BLOCK);
          break;
        case 'RESET':
          nextState.currentIndex = 0;
          nextState.currentBlockIndex = 0;
          break;
        case 'JUMP_TO':
          nextState.currentIndex = action.payload;
          nextState.currentBlockIndex = Math.floor(action.payload / CHARACTERS_PER_BLOCK);
          break;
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

    timeoutRef.current = setTimeout(() => {
      if (myGen !== generationRef.current || !state.isPlaying) return;
      dispatchRef.current?.({ type: 'NEXT' });
    }, state.pauseMs);
  }, [state.isSoundOn, state.isPlaying, state.selectedVoice, state.pauseMs, currentCharacter]);

  // Auto-speak when playing state changes or index changes
  useEffect(() => {
    if (state.isPlaying) {
      speakCurrent();
    } else {
      cancelSpeech();
    }
    return cancelSpeech;
  }, [state.isPlaying, state.currentIndex, speakCurrent, cancelSpeech]);

  // Cleanup on unmount
  useEffect(() => {
    return () => cancelSpeech();
  }, [cancelSpeech]);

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
  };

  return {
    state,
    currentCharacter,
    currentBlockIndex,
    actions,
  };
}
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useKaraoke } from './useKaraoke';
import { characters, blocks } from '@tamthientu/data';

vi.mock('../tts/client', () => ({
  ttsClient: {
    speak: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('useKaraoke', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  const defaultOptions = {
    characters,
    blocks,
    initialVoice: 'vi-VN-HoaiMyNeural',
    initialRate: 0.82,
    initialPauseMs: 700,
  };

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.currentIndex).toBe(0);
    expect(result.current.state.isPlaying).toBe(false);
    expect(result.current.state.isSoundOn).toBe(true);
    expect(result.current.state.viewMode).toBe('table');
    expect(result.current.state.selectedVoice).toBe('vi-VN-HoaiMyNeural');
    expect(result.current.state.rate).toBe(0.82);
    expect(result.current.state.pauseMs).toBe(700);
  });

  it('play sets isPlaying to true', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.play());
    expect(result.current.state.isPlaying).toBe(true);
  });

  it('pause sets isPlaying to false', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.play());
    act(() => result.current.actions.pause());
    expect(result.current.state.isPlaying).toBe(false);
  });

  it('next increments currentIndex', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.next());
    expect(result.current.state.currentIndex).toBe(1);
  });

  it('previous decrements currentIndex', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.next());
    act(() => result.current.actions.next());
    act(() => result.current.actions.previous());
    expect(result.current.state.currentIndex).toBe(1);
  });

  it('reset sets currentIndex to 0', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.next());
    act(() => result.current.actions.next());
    act(() => result.current.actions.reset());
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('jumpTo sets specific index', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.jumpTo(10));
    expect(result.current.state.currentIndex).toBe(10);
  });

  it('setVoice updates selectedVoice', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.setVoice('vi-VN-NamMinhNeural'));
    expect(result.current.state.selectedVoice).toBe('vi-VN-NamMinhNeural');
  });

  it('setRate updates rate', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.setRate(1.0));
    expect(result.current.state.rate).toBe(1.0);
  });

  it('setPause updates pauseMs', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.setPause(1000));
    expect(result.current.state.pauseMs).toBe(1000);
  });

  it('toggleSound toggles isSoundOn', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.isSoundOn).toBe(true);
    act(() => result.current.actions.toggleSound());
    expect(result.current.state.isSoundOn).toBe(false);
    act(() => result.current.actions.toggleSound());
    expect(result.current.state.isSoundOn).toBe(true);
  });

  it('setViewMode updates viewMode', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.setViewMode('card'));
    expect(result.current.state.viewMode).toBe('card');
  });

  it('shiftBlock moves to next block', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.shiftBlock(1));
    expect(result.current.state.currentBlockIndex).toBe(1);
    expect(result.current.state.currentIndex).toBe(8);
  });

  it('shiftBlock moves to previous block', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.next());
    act(() => result.current.actions.next());
    act(() => result.current.actions.shiftBlock(1));
    act(() => result.current.actions.shiftBlock(-1));
    expect(result.current.state.currentBlockIndex).toBe(0);
    expect(result.current.state.currentIndex).toBe(0);
  });
});
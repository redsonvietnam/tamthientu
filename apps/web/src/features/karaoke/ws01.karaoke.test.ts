import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useKaraoke } from './useKaraoke';
import { characters, blocks } from '@tamthientu/data';

vi.mock('../tts/client', () => ({
  ttsClient: { speak: vi.fn().mockResolvedValue(undefined) },
}));

const defaultOptions = {
  characters,
  blocks,
  initialVoice: 'vi-VN-HoaiMyNeural' as const,
  initialRate: 0.82,
  initialPauseMs: 700,
};

describe('WS01 - navigation boundaries', () => {
  beforeEach(() => { vi.clearAllMocks(); vi.useFakeTimers(); localStorage.clear(); });
  afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

  it('first + ArrowLeft stays at 0', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.currentIndex).toBe(0);
    act(() => result.current.actions.previous());
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('last + ArrowRight stays at last', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.jumpTo(characters.length - 1));
    expect(result.current.state.currentIndex).toBe(characters.length - 1);
    act(() => result.current.actions.next());
    expect(result.current.state.currentIndex).toBe(characters.length - 1);
  });

  it('Home resets to 0', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.jumpTo(10));
    act(() => result.current.actions.reset());
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('End via jumpTo last', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.jumpTo(characters.length - 1));
    expect(result.current.state.currentIndex).toBe(characters.length - 1);
  });

  it('empty dataset is safe', () => {
    const { result } = renderHook(() => useKaraoke({ characters: [], blocks: [], initialVoice: 'vi-VN-HoaiMyNeural' }));
    expect(result.current.state.currentIndex).toBe(0);
    act(() => result.current.actions.next());
    expect(result.current.state.currentIndex).toBe(0);
    act(() => result.current.actions.previous());
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('single-item dataset', () => {
    const single = [characters[0]];
    const singleBlocks = [{ id: 'block-1', title: 'Khổ 1', order: 0, characters: single }];
    const { result } = renderHook(() => useKaraoke({ characters: single, blocks: singleBlocks }));
    expect(result.current.state.currentIndex).toBe(0);
    act(() => result.current.actions.next());
    expect(result.current.state.currentIndex).toBe(0);
    act(() => result.current.actions.previous());
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('JUMP_TO normalizes out-of-range', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.jumpTo(999));
    expect(result.current.state.currentIndex).toBe(characters.length - 1);
    act(() => result.current.actions.jumpTo(-5));
    expect(result.current.state.currentIndex).toBe(0);
  });
});

describe('WS01 - play/pause and auto-advance', () => {
  beforeEach(() => { vi.clearAllMocks(); vi.useFakeTimers(); localStorage.clear(); });
  afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

  it('play/pause toggle', () => {
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.play());
    expect(result.current.state.isPlaying).toBe(true);
    act(() => result.current.actions.pause());
    expect(result.current.state.isPlaying).toBe(false);
    act(() => result.current.actions.play());
    act(() => result.current.actions.play());
    expect(result.current.state.isPlaying).toBe(true);
  });

  it('auto-advance stops at last item', async () => {
    const { result } = renderHook(() => useKaraoke({ ...defaultOptions, initialPauseMs: 100 }));
    act(() => result.current.actions.jumpTo(characters.length - 1));
    act(() => result.current.actions.play());
    // speak + pause should auto-pause, not advance beyond last
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(result.current.state.currentIndex).toBe(characters.length - 1);
    expect(result.current.state.isPlaying).toBe(false);
  });

  it('timer cleanup on pause', async () => {
    const { result } = renderHook(() => useKaraoke({ ...defaultOptions, initialPauseMs: 200 }));
    act(() => result.current.actions.play());
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    act(() => result.current.actions.pause());
    const idx = result.current.state.currentIndex;
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(result.current.state.currentIndex).toBe(idx);
  });

  it('dataset change normalizes persisted index', () => {
    localStorage.setItem('tamthientu-karaoke-progress', JSON.stringify({ version: 1, currentIndex: 30, isSoundOn: true, rate: 0.82, pauseMs: 700, selectedVoice: 'vi-VN-HoaiMyNeural' }));
    const smallChars = characters.slice(0, 10);
    const smallBlocks = [{ id: 'block-1', title: 'Khổ 1', order: 0, characters: smallChars }];
    const { result } = renderHook(() => useKaraoke({ characters: smallChars, blocks: smallBlocks }));
    expect(result.current.state.currentIndex).toBe(9);
  });
});

describe('WS01 - persistence', () => {
  beforeEach(() => { vi.clearAllMocks(); vi.useFakeTimers(); localStorage.clear(); });
  afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

  it('persists and restores', () => {
    const { result, unmount } = renderHook(() => useKaraoke(defaultOptions));
    act(() => result.current.actions.jumpTo(5));
    act(() => result.current.actions.setRate(1.0));
    unmount();
    const { result: r2 } = renderHook(() => useKaraoke(defaultOptions));
    expect(r2.current.state.currentIndex).toBe(5);
    expect(r2.current.state.rate).toBe(1.0);
  });

  it('corrupt storage falls back safely', () => {
    localStorage.setItem('tamthientu-karaoke-progress', 'not-json');
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('wrong version falls back', () => {
    localStorage.setItem('tamthientu-karaoke-progress', JSON.stringify({ version: 999, currentIndex: 5, isSoundOn: true, rate: 0.82, pauseMs: 700, selectedVoice: 'vi-VN-HoaiMyNeural' }));
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('invalid schema falls back', () => {
    localStorage.setItem('tamthientu-karaoke-progress', JSON.stringify({ version: 1, currentIndex: 'bad', isSoundOn: true, rate: 0.82, pauseMs: 700, selectedVoice: 'vi-VN-HoaiMyNeural' }));
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.currentIndex).toBe(0);
  });

  it('out-of-range persisted index normalizes', () => {
    localStorage.setItem('tamthientu-karaoke-progress', JSON.stringify({ version: 1, currentIndex: 999, isSoundOn: true, rate: 0.82, pauseMs: 700, selectedVoice: 'vi-VN-HoaiMyNeural' }));
    const { result } = renderHook(() => useKaraoke(defaultOptions));
    expect(result.current.state.currentIndex).toBe(characters.length - 1);
  });
});

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardShortcuts } from './useKeyboardShortcuts';
import type { KaraokeAction } from '@tamthientu/types';

describe('useKeyboardShortcuts', () => {
  let onAction: ReturnType<typeof vi.fn<[KaraokeAction], void>>;

  beforeEach(() => { onAction = vi.fn(); });
  afterEach(() => { vi.clearAllMocks(); });

  function press(key: string, target?: HTMLElement) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true });
    Object.defineProperty(event, 'target', { value: target ?? document.body });
    document.dispatchEvent(event);
  }

  it('Space toggles play/pause', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: true, onAction, isPlaying: false, isInputFocused: false }));
    press(' ');
    expect(onAction).toHaveBeenCalledWith({ type: 'PLAY' });
    unmount();
  });

  it('Space when playing pauses', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: true, onAction, isPlaying: true, isInputFocused: false }));
    press(' ');
    expect(onAction).toHaveBeenCalledWith({ type: 'PAUSE' });
    unmount();
  });

  it('Arrow keys navigate', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: true, onAction, isPlaying: false, isInputFocused: false }));
    press('ArrowRight');
    expect(onAction).toHaveBeenCalledWith({ type: 'NEXT' });
    press('ArrowLeft');
    expect(onAction).toHaveBeenCalledWith({ type: 'PREVIOUS' });
    unmount();
  });

  it('Home resets, End goes to next (boundary handled by reducer)', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: true, onAction, isPlaying: false, isInputFocused: false }));
    press('Home');
    expect(onAction).toHaveBeenCalledWith({ type: 'RESET' });
    press('End');
    expect(onAction).toHaveBeenCalledWith({ type: 'NEXT' });
    unmount();
  });

  it('does not trigger when input focused', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: true, onAction, isPlaying: false, isInputFocused: true }));
    press(' ');
    expect(onAction).not.toHaveBeenCalled();
    unmount();
  });

  it('does not trigger when disabled', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: false, onAction, isPlaying: false, isInputFocused: false }));
    press(' ');
    expect(onAction).not.toHaveBeenCalled();
    unmount();
  });

  it('ignores input element target', () => {
    const { unmount } = renderHook(() => useKeyboardShortcuts({ enabled: true, onAction, isPlaying: false, isInputFocused: false }));
    const input = document.createElement('input');
    document.body.appendChild(input);
    press(' ', input);
    expect(onAction).not.toHaveBeenCalled();
    document.body.removeChild(input);
    unmount();
  });
});

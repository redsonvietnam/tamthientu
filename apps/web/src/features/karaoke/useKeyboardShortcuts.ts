import { useState, useEffect, useCallback } from 'react';
import { KaraokeAction } from '@tamthientu/types';

/**
 * Hook to detect if any input/textarea/select is focused.
 * Used to disable global keyboard shortcuts during text input.
 */
export function useInputFocus(): boolean {
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      const isEditable = target.isContentEditable;

      if (
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        isEditable
      ) {
        setIsFocused(true);
      }
    };

    const handleFocusOut = () => {
      setIsFocused(false);
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  return isFocused;
}

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
  onAction: (action: KaraokeAction) => void;
  isPlaying: boolean;
  isInputFocused: boolean;
}

/**
 * Global keyboard shortcuts for karaoke playback.
 * Only activates when no input/textarea/select is focused.
 */
export function useKeyboardShortcuts({
  enabled = true,
  onAction,
  isPlaying,
  isInputFocused,
}: UseKeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled || isInputFocused) return;

      const target = event.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      const isEditable = target.isContentEditable;

      // Skip if user is typing in an input, textarea, select, or contenteditable
      if (
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        isEditable
      ) {
        return;
      }

      switch (event.key) {
        case ' ': {
          // Space: toggle play/pause
          event.preventDefault();
          onAction({ type: isPlaying ? 'PAUSE' : 'PLAY' });
          break;
        }
        case 'ArrowLeft': {
          event.preventDefault();
          onAction({ type: 'PREVIOUS' });
          break;
        }
        case 'ArrowRight': {
          event.preventDefault();
          onAction({ type: 'NEXT' });
          break;
        }
        case 'Home': {
          event.preventDefault();
          onAction({ type: 'RESET' });
          break;
        }
        case 'End': {
          event.preventDefault();
          onAction({ type: 'NEXT' }); // Will be handled by boundary logic
          break;
        }
        case 'Escape': {
          // ESC: pause if playing
          if (isPlaying) {
            event.preventDefault();
            onAction({ type: 'PAUSE' });
          }
          break;
        }
      }
    },
    [enabled, onAction, isPlaying, isInputFocused]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
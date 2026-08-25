/**
 * Voice Loader Hook
 * Loads and manages TTS voice list
 */

import { useState, useEffect, useCallback } from 'react';
import { TTSVoice } from '@tamthientu/types';
import { ttsClient } from '../tts/client';

const DEFAULT_VOICES: TTSVoice[] = [
  { id: 'vi-VN-HoaiMyNeural', locale: 'vi-VN', language: 'vi', gender: 'female', name: 'Hoài My (Female)' },
  { id: 'vi-VN-NamMinhNeural', locale: 'vi-VN', language: 'vi', gender: 'male', name: 'Nam Minh (Male)' },
];

export function useVoices(defaultVoice = 'vi-VN-HoaiMyNeural') {
  const [voices, setVoices] = useState<TTSVoice[]>(DEFAULT_VOICES);
  const [selectedVoice, setSelectedVoice] = useState(defaultVoice);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loadedVoices = await ttsClient.listVoices();
      if (loadedVoices.length > 0) {
        setVoices(loadedVoices);
        // Keep current selection if valid, otherwise use first
        if (!loadedVoices.some(v => v.id === selectedVoice)) {
          setSelectedVoice(loadedVoices[0].id);
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load voices';
      setError(message);
      console.warn('Could not load voices:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedVoice]);

  useEffect(() => {
    loadVoices();
  }, [loadVoices]);

  return {
    voices,
    selectedVoice,
    setSelectedVoice,
    loading,
    error,
    reload: loadVoices,
  };
}
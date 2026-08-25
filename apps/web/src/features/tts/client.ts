/**
 * TTS Client Service
 * Frontend abstraction for TTS API calls
 * Does not know about edge-tts, subprocess, or Python implementation
 */

import { TTSRequest, TTSResponse, TTSVoice, TTSVoicesResponse, TTSHealthResponse } from '@tamthientu/types';

const API_BASE = import.meta.env?.VITE_TTS_API_URL || '/api';

class TTSClientError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'TTSClientError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    const error = data.error || { code: 'UNKNOWN_ERROR', message: 'Request failed' };
    throw new TTSClientError(error.code, error.message, response.status);
  }
  return data;
}

export const ttsClient = {
  /**
   * Check TTS service health
   */
  async health(): Promise<TTSHealthResponse> {
    const response = await fetch(`${API_BASE}/health`);
    return handleResponse(response);
  },

  /**
   * List available voices
   */
  async listVoices(): Promise<TTSVoice[]> {
    const response = await fetch(`${API_BASE}/voices`);
    const data = await handleResponse<TTSVoicesResponse>(response);
    return data.voices;
  },

  /**
   * Synthesize text to speech
   */
  async synthesize(request: TTSRequest): Promise<TTSResponse> {
    const response = await fetch(`${API_BASE}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    return handleResponse(response);
  },

  /**
   * Play audio from base64 response
   */
  async playAudio(response: TTSResponse): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = new Audio(`data:audio/${response.format};base64,${response.audio}`);
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error('Audio playback failed'));
      audio.play().catch(reject);
    });
  },

  /**
   * Convenience: synthesize and play in one call
   */
  async speak(text: string, voice: string): Promise<void> {
    const response = await this.synthesize({ text, voice });
    await this.playAudio(response);
  },
};

export { TTSClientError };
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ttsClient, TTSClientError } from './client';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('TTS Client', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('health checks calls correct endpoint', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'ok', service: 'tts', defaultVoice: 'vi-VN-HoaiMyNeural' }),
    });

    const result = await ttsClient.health();
    expect(result.status).toBe('ok');
    expect(mockFetch).toHaveBeenCalledWith('/api/health');
  });

  it('listVoices calls correct endpoint', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        voices: [
          { id: 'vi-VN-HoaiMyNeural', locale: 'vi-VN', language: 'vi', gender: 'female', name: 'Hoài My' },
        ],
      }),
    });

    const voices = await ttsClient.listVoices();
    expect(voices).toHaveLength(1);
    expect(voices[0].id).toBe('vi-VN-HoaiMyNeural');
    expect(mockFetch).toHaveBeenCalledWith('/api/voices');
  });

  it('synthesize calls correct endpoint with payload', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ audio: 'base64data', format: 'mp3' }),
    });

    const result = await ttsClient.synthesize({ text: 'Test', voice: 'vi-VN-HoaiMyNeural' });
    expect(result.audio).toBe('base64data');
    expect(mockFetch).toHaveBeenCalledWith('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Test', voice: 'vi-VN-HoaiMyNeural' }),
    });
  });

  it('throws TTSClientError on failed response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: { code: 'TTS_FAILED', message: 'Synthesis failed' } }),
    });

    await expect(ttsClient.synthesize({ text: 'Test', voice: 'vi-VN-HoaiMyNeural' })).rejects.toThrow(TTSClientError);
  });
});
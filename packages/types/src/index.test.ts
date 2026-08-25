import { describe, it, expect } from 'vitest';
import type { HanCharacter, LessonBlock, TTSVoice, TTSRequest, TTSResponse } from './index';

describe('Types', () => {
  it('HanCharacter type is valid', () => {
    const char: HanCharacter = {
      id: 'char-0',
      hanViet: 'Thiên',
      hanzi: '天',
      meaningVi: 'trời',
      pinyin: 'tiān',
      english: 'Sky / Heaven',
      emoji: '🌤️',
    };
    expect(char.hanViet).toBe('Thiên');
  });

  it('LessonBlock type is valid', () => {
    const block: LessonBlock = {
      id: 'block-1',
      title: 'Khổ 1',
      order: 0,
      characters: [],
    };
    expect(block.title).toBe('Khổ 1');
  });

  it('TTSVoice type is valid', () => {
    const voice: TTSVoice = {
      id: 'vi-VN-HoaiMyNeural',
      locale: 'vi-VN',
      language: 'vi',
      gender: 'female',
      name: 'Hoài My',
    };
    expect(voice.gender).toBe('female');
  });

  it('TTSRequest type is valid', () => {
    const request: TTSRequest = {
      text: 'Thiên. Trời.',
      voice: 'vi-VN-HoaiMyNeural',
    };
    expect(request.text).toBe('Thiên. Trời.');
  });

  it('TTSResponse type is valid', () => {
    const response: TTSResponse = {
      audio: 'base64string',
      format: 'mp3',
    };
    expect(response.format).toBe('mp3');
  });
});
/**
 * Domain types for Tam Thiên Tự application
 * Single source of truth for all data structures
 */

/**
 * A single Han character entry with all its representations
 */
export interface HanCharacter {
  /** Unique identifier (auto-generated from array index or slug) */
  id: string;
  /** Hán Việt reading (e.g., "Thiên") */
  hanViet: string;
  /** Chữ Hán character (e.g., "天") */
  hanzi: string;
  /** Vietnamese meaning (e.g., "trời") */
  meaningVi: string;
  /** Pinyin with tone marks (e.g., "tiān") */
  pinyin: string;
  /** English translation (e.g., "Sky / Heaven") */
  english?: string;
  /** Emoji representation (e.g., "🌤️") */
  emoji?: string;
}

/**
 * A lesson block containing 8 characters
 */
export interface LessonBlock {
  id: string;
  title: string;
  order: number;
  characters: HanCharacter[];
}

/**
 * Complete lesson structure
 */
export interface Lesson {
  id: string;
  title: string;
  blocks: LessonBlock[];
}

/**
 * Karaoke playback state
 */
export interface KaraokeState {
  currentIndex: number;
  isPlaying: boolean;
  isSoundOn: boolean;
  viewMode: 'table' | 'card';
  currentBlockIndex: number;
  rate: number;
  pauseMs: number;
  selectedVoice: string;
}

/**
 * TTS Voice information
 */
export interface TTSVoice {
  id: string;
  locale: string;
  language: string;
  gender: 'female' | 'male' | 'neutral';
  name: string;
}

/**
 * TTS API contracts
 */
export interface TTSHealthResponse {
  status: 'ok' | 'error';
  service: string;
  defaultVoice?: string;
}

export interface TTSVoicesResponse {
  voices: TTSVoice[];
}

export interface TTSRequest {
  text: string;
  voice: string;
}

export interface TTSResponse {
  audio: string; // base64 encoded
  format: 'mp3' | 'wav';
}

export interface TTSErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

/**
 * Configuration types
 */
export interface AppConfig {
  ttsApiUrl: string;
  defaultVoice: string;
  defaultRate: number;
  defaultPauseMs: number;
  charactersPerBlock: number;
}

/**
 * Navigation actions
 */
export type KaraokeAction =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'RESET' }
  | { type: 'JUMP_TO'; payload: number }
  | { type: 'SET_VOICE'; payload: string }
  | { type: 'SET_RATE'; payload: number }
  | { type: 'SET_PAUSE'; payload: number }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'SET_VIEW_MODE'; payload: 'table' | 'card' }
  | { type: 'SHIFT_BLOCK'; payload: number };

export const KARAOKE_ACTION_TYPES = {
  PLAY: 'PLAY',
  PAUSE: 'PAUSE',
  NEXT: 'NEXT',
  PREVIOUS: 'PREVIOUS',
  RESET: 'RESET',
  JUMP_TO: 'JUMP_TO',
  SET_VOICE: 'SET_VOICE',
  SET_RATE: 'SET_RATE',
  SET_PAUSE: 'SET_PAUSE',
  TOGGLE_SOUND: 'TOGGLE_SOUND',
  SET_VIEW_MODE: 'SET_VIEW_MODE',
  SHIFT_BLOCK: 'SHIFT_BLOCK',
} as const;
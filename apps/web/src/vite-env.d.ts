/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TTS_API_URL: string;
  readonly VITE_DEFAULT_VOICE: string;
  readonly VITE_DEFAULT_RATE: string;
  readonly VITE_DEFAULT_PAUSE_MS: string;
  readonly VITE_CHARACTERS_PER_BLOCK: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
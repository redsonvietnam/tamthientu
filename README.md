# Tam Thiên Tự

Vietnamese Hán-Việt learning application with Karaoke-style playback and Flashcard modes.

## Overview

Tam Thiên Tự (三千字) is a classical Chinese character primer. This application provides:
- **Karaoke mode**: Auto-play through characters with TTS pronunciation
- **Table view**: Grid layout showing Hán-Việt, Pinyin, Meaning, English, Emoji
- **Flashcard view**: Interactive flip cards for memorization
- **Edge TTS integration**: High-quality Vietnamese neural voices (Microsoft Hoài My, Nam Minh)

## Architecture

```
tamthientu/
├── apps/
│   ├── web/          # React + TypeScript + Vite frontend
│   └── tts/          # FastAPI + Edge TTS backend
├── packages/
│   ├── types/        # Shared TypeScript types
│   └── data/         # Typed dataset (40 characters, 5 blocks)
├── docs/
│   └── architecture/ # Architecture documentation
└── package.json      # Root workspace scripts
```

### Boundaries

- **Frontend (web)**: React components, state management, UI, TTS client
- **Backend (tts)**: FastAPI server, Edge TTS subprocess management, voice listing
- **Packages**: Shared types and data - no business logic
- **Communication**: REST API over HTTP (`/api/health`, `/api/voices`, `/api/tts`)

## Requirements

- **Node.js**: >= 20.0.0
- **Python**: >= 3.11
- **Edge TTS**: `pip install edge-tts` (for backend)

## Installation

```bash
# Install root dependencies (for workspace scripts)
npm install

# Frontend
cd apps/web && npm install

# Backend
cd apps/tts
python -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\Activate.ps1
pip install -e ".[dev]"
# or: pip install fastapi uvicorn pydantic pydantic-settings python-multipart edge-tts
```

## Development

### Run both frontend and backend

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:3000 (Vite dev server)
- Backend: http://localhost:8001 (FastAPI with auto-reload)

### Run separately

```bash
# Terminal 1 - Frontend
npm run dev:web

# Terminal 2 - Backend
npm run dev:tts
```

## Frontend

```bash
cd apps/web

# Development
npm run dev

# Build production
npm run build

# Preview production build
npm run preview

# Lint
npm run lint

# Type check
npm run typecheck

# Tests
npm run test
```

### Environment Variables

Copy `.env.example` to `.env.local`:

```env
VITE_TTS_API_URL=/api          # Proxied to backend in dev
VITE_DEFAULT_VOICE=vi-VN-HoaiMyNeural
VITE_DEFAULT_RATE=0.82
VITE_DEFAULT_PAUSE_MS=700
VITE_CHARACTERS_PER_BLOCK=8
```

## TTS Backend

```bash
cd apps/tts

# Development (auto-reload)
npm run dev
# or: python -m uvicorn app.main:app --reload --port 8001 --host 0.0.0.0

# Run tests
npm run test

# Lint
npm run lint

# Format
npm run format

# Type check
npm run typecheck
```

### Environment Variables

Copy `.env.example` to `.env`:

```env
HOST=0.0.0.0
PORT=8001
RELOAD=true
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
DEFAULT_VOICE=vi-VN-HoaiMyNeural
EDGE_TTS_TIMEOUT=30
LOG_LEVEL=INFO
```

## Testing

```bash
# All tests
npm run test

# Frontend only
npm run test:web

# Backend only
npm run test:tts
```

## Linting & Formatting

```bash
# Check all
npm run lint
npm run format:check

# Fix all
npm run format
```

## Building

```bash
# Build all workspaces
npm run build

# Frontend production build
npm run build:web

# Backend (no build step, runs from source)
```

## Project Structure Details

### Frontend (`apps/web/src`)

```
src/
├── app/              # App shell, routing (future)
├── components/
│   ├── layout/       # Header, Toolbar, StatusBar
│   ├── karaoke/      # TableView
│   ├── flashcards/   # FlashcardView
│   ├── tts/          # VoiceWarning
│   └── ui/           # Reusable UI primitives
├── features/
│   ├── karaoke/      # useKaraoke hook (state machine)
│   ├── tts/          # ttsClient, useVoices hook
│   └── data/         # Data access
├── hooks/            # Shared hooks
├── lib/              # Utilities
├── types/            # Re-exports from @tamthientu/types
├── styles/           # Global CSS
├── test/             # Test setup
└── main.tsx          # Entry point
```

### Backend (`apps/tts/app`)

```
app/
├── api/
│   ├── health.py     # GET /api/health
│   ├── voices.py     # GET /api/voices
│   └── tts.py        # POST /api/tts
├── models/
│   └── tts.py        # Pydantic models (request/response)
├── services/
│   └── tts_service.py # Edge TTS subprocess logic
├── config.py         # Settings via pydantic-settings
└── main.py           # FastAPI app factory
```

### Shared Packages

- `@tamthientu/types`: Domain types, API contracts, action types
- `@tamthientu/data`: Typed dataset (40 HanCharacter, 5 LessonBlock)

## API Contracts

### GET /api/health

```json
{
  "status": "ok",
  "service": "tts",
  "defaultVoice": "vi-VN-HoaiMyNeural"
}
```

### GET /api/voices

```json
{
  "voices": [
    {
      "id": "vi-VN-HoaiMyNeural",
      "locale": "vi-VN",
      "language": "vi",
      "gender": "female",
      "name": "Hoài My (Female)"
    }
  ]
}
```

### POST /api/tts

Request:
```json
{
  "text": "Thiên. Trời.",
  "voice": "vi-VN-HoaiMyNeural"
}
```

Response:
```json
{
  "audio": "base64_encoded_mp3",
  "format": "mp3"
}
```

### Error Response

```json
{
  "error": {
    "code": "TTS_FAILED",
    "message": "Edge TTS failed: ..."
  }
}
```

## Current Status

**WS00 - Foundation Rebuild** ✅
- [x] Monorepo structure with npm workspaces
- [x] React + TypeScript + Vite frontend foundation
- [x] FastAPI + Edge TTS backend foundation
- [x] Shared types package
- [x] Typed dataset migration (40 characters, 5 blocks)
- [x] TTS API contracts
- [x] Environment configuration
- [x] ESLint + Prettier + TypeScript strict
- [x] Vitest + React Testing Library
- [x] Pytest for backend
- [x] Basic test coverage
- [x] Architecture documentation

**Next Workstreams (planned):**
- WS01: Karaoke engine completion
- WS02: Flashcard engine completion
- WS03: Progress persistence
- WS04: Content expansion (full 3000 characters)

## Roadmap

See [docs/architecture/README.md](docs/architecture/README.md) for detailed architecture decisions and migration strategy.

## License

MIT
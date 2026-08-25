# Architecture Documentation

## System Overview

Tam Thiên Tự is a Vietnamese Hán-Việt learning application with two primary modes:
1. **Karaoke Mode** - Auto-play through characters with TTS pronunciation
2. **Flashcard Mode** - Interactive flip cards for memorization

The system follows a **client-server architecture** with clear boundaries:

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                                │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                  React App (Port 3000)               │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐          │    │
│  │  │ Components │  │   Hooks   │  │  Client  │          │    │
│  │  └──────────┘  └──────────┘  └────┬─────┘          │    │
│  └───────────────────────────────────│─────────────────┘    │
└──────────────────────────────────────│──────────────────────┘
                                       │ HTTP/REST
                                       ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend (Port 8001)                     │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              FastAPI Application                     │    │
│  │  ┌────────┐  ┌────────┐  ┌────────┐  ┌──────────┐  │    │
│  │  │  API   │  │ Models │  │ Service│  │  Config  │  │    │
│  │  └────────┘  └────────┘  └────┬───┘  └──────────┘  │    │
│  └───────────────────────────────│─────────────────────┘    │
└──────────────────────────────────│──────────────────────────┘
                                   │
                                   ▼
                        ┌────────────────────┐
                        │   Edge TTS CLI     │
                        │  (Microsoft Neural │
                        │   Voices: Hoài My, │
                        │    Nam Minh)       │
                        └────────────────────┘
```

## Frontend Boundary

**Responsibility**: UI, User Interaction, Client-side State

### Structure

```
apps/web/src/
├── components/     # Presentational components (dumb)
│   ├── layout/     # Header, Toolbar, StatusBar, VoiceWarning
│   ├── karaoke/    # TableView
│   ├── flashcards/ # FlashcardView, Flashcard
│   └── tts/        # VoiceWarning
├── features/       # Feature-specific logic (smart)
│   ├── karaoke/    # useKaraoke - state machine
│   └── tts/        # ttsClient, useVoices
├── hooks/          # Shared reusable hooks
├── lib/            # Pure utilities
├── types/          # Re-exports from @tamthientu/types
└── styles/         # Global CSS (CSS custom properties)
```

### Key Architectural Decisions

1. **Component Classification**
   - `components/` = Presentational (receive props, render UI)
   - `features/` = Business logic, state, side effects

2. **State Management**
   - No external state library (Redux, Zustand)
   - `useKaraoke` hook encapsulates entire karaoke state machine
   - React built-in `useState` + `useReducer` patterns sufficient

3. **TTS Abstraction**
   - `ttsClient` in `features/tts/client.ts` - only knows HTTP API contract
   - Zero knowledge of `edge-tts`, subprocess, Python, or temp files
   - Enables backend swap (ElevenLabs, Azure, Google) without frontend changes

4. **CSS Strategy**
   - CSS Custom Properties for theming (ported from prototype)
   - No Tailwind/utility framework in WS00
   - Component-scoped styles via global classes with BEM-like naming

5. **Data Flow**
   ```
   @tamthientu/data → useKaraoke → components
   ```
   - Data package owns dataset, components consume via hooks

## Backend Boundary

**Responsibility**: TTS Synthesis, Voice Management, HTTP API

### Structure

```
apps/tts/app/
├── api/            # HTTP layer (routes only)
│   ├── health.py   # GET /api/health
│   ├── voices.py   # GET /api/voices
│   └── tts.py      # POST /api/tts
├── models/         # Pydantic contracts
│   └── tts.py      # Request/Response/Error models
├── services/       # Business logic
│   └── tts_service.py # Edge TTS subprocess management
├── config.py       # Settings via pydantic-settings
└── main.py         # FastAPI app factory
```

### Key Architectural Decisions

1. **Layer Separation**
   - **API Layer**: HTTP concerns only (routing, status codes, serialization)
   - **Service Layer**: Business logic (Edge TTS subprocess, caching)
   - **Model Layer**: Validation, serialization, contracts

2. **Error Model**
   - Structured error responses with `code` + `message`
   - No raw Python exceptions or stderr leaked to client
   - HTTP status codes map to error types (503 for missing binary, 500 for synthesis failure)

3. **Configuration**
   - `pydantic-settings` with `.env` support
   - CORS origins configurable
   - No hardcoded localhost URLs in source

4. **Edge TTS Integration**
   - Subprocess-based (CLI) for simplicity in WS00
   - Timeout handling (30s default)
   - Temp file cleanup in `finally` block
   - Voice list parsed from `--list-voices` output

## TTS Boundary

```
Frontend                          Backend
─────────────────────────────────────────────────
ttsClient.speak(text, voice)
        │
        ▼ HTTP POST /api/tts
        │
        ▼ FastAPI → tts_service.synthesize()
        │
        ▼ edge-tts CLI subprocess
        │
        ▼ base64 MP3 response
        │
        ▼ Audio.play() in browser
```

**Contract**: Defined in `@tamthientu/types`
- `TTSRequest`, `TTSResponse`, `TTSVoice`, `TTSErrorResponse`
- Frontend and backend share types via package

## Data Model

### Core Types (`@tamthientu/types`)

```typescript
interface HanCharacter {
  id: string;           // "char-0"
  hanViet: string;      // "Thiên"
  hanzi: string;        // "天"
  meaningVi: string;    // "trời"
  pinyin: string;       // "tiān"
  english?: string;     // "Sky / Heaven"
  emoji?: string;       // "🌤️"
}

interface LessonBlock {
  id: string;           // "block-1"
  title: string;        // "Khổ 1"
  order: number;        // 0
  characters: HanCharacter[];
}
```

### Dataset (`@tamthientu/data`)

- 40 characters from prototype
- Grouped into 5 blocks × 8 characters
- Validation at module load time
- Single source of truth for both views

## Testing Strategy

### Frontend (Vitest + React Testing Library)

| Layer | Approach |
|-------|----------|
| Components | Render, interaction, snapshot |
| Hooks | `renderHook`, act, fake timers |
| Client | Mock fetch, test contracts |
| Data | Validate structure, counts |

### Backend (Pytest + httpx)

| Layer | Approach |
|-------|----------|
| API | AsyncClient, test endpoints |
| Service | Mock subprocess, test logic |
| Models | Pydantic validation |

### Test Boundaries

- **No real Edge TTS calls in tests** - mock service boundary
- **No real HTTP calls in frontend tests** - mock fetch
- **Integration tests** - optional, separate from unit tests

## Configuration Strategy

### Frontend

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_TTS_API_URL` | Backend API base | `/api` (proxied) |
| `VITE_DEFAULT_VOICE` | Initial voice | `vi-VN-HoaiMyNeural` |
| `VITE_DEFAULT_RATE` | Playback rate | `0.82` |
| `VITE_DEFAULT_PAUSE_MS` | Inter-character pause | `700` |
| `VITE_CHARACTERS_PER_BLOCK` | Block size | `8` |

### Backend

| Variable | Purpose | Default |
|----------|---------|---------|
| `HOST` | Bind address | `0.0.0.0` |
| `PORT` | Port | `8001` |
| `CORS_ORIGINS` | Allowed origins | `http://localhost:3000,http://localhost:5173` |
| `DEFAULT_VOICE` | Default TTS voice | `vi-VN-HoaiMyNeural` |
| `EDGE_TTS_TIMEOUT` | Synthesis timeout (s) | `30` |
| `LOG_LEVEL` | Logging level | `INFO` |

## Future Migration Strategy

### WS01: Karaoke Engine
- Extract `useKaraoke` into more granular hooks
- Add keyboard shortcuts (Space, Arrow keys)
- Progress persistence (localStorage → IndexedDB)

### WS02: Flashcard Engine
- Spaced repetition algorithm (SM-2)
- Card scheduling, due dates
- Statistics dashboard

### WS03: Persistence
- User accounts (optional)
- Progress sync across devices
- Export/import progress

### WS04: Content Expansion
- Full 3000 characters
- Lesson authoring UI
- Import/export formats (CSV, JSON)

### Potential Backend Evolution
- Replace `edge-tts` subprocess with `edge-tts` Python library (when stable)
- Add audio streaming (WebSocket / Server-Sent Events)
- Cache synthesized audio (Redis → disk)
- Multiple TTS providers with fallback

## Why Not Monolithic HTML?

The prototype was a single 600-line HTML file with:
- Inline CSS (200+ lines)
- Inline JavaScript (400+ lines)
- Hardcoded dataset
- Direct `speechSynthesis` + Edge TTS coupling
- No type safety
- No testing
- No build pipeline
- No separation of concerns

**Problems with continuing that approach:**
1. **Unmaintainable** - Any change risks breaking unrelated features
2. **Untestable** - No unit tests possible for inline scripts
3. **No type safety** - Runtime errors instead of compile-time
4. **No collaboration** - Multiple developers cannot work simultaneously
5. **No CI/CD** - Cannot automate quality gates
6. **Tight coupling** - Frontend knows about `edge-tts` CLI details
7. **No scaling** - Cannot add features without spaghetti code

**Foundation rebuild solves:**
1. **Clear boundaries** - Frontend ≠ Backend ≠ Data
2. **Type safety** - TypeScript strict mode, Pydantic validation
3. **Testability** - Unit tests for hooks, components, API, services
4. **Developer experience** - Hot reload, linting, formatting, type checking
5. **Extensibility** - New features fit into existing structure
6. **Team readiness** - Multiple developers can work in parallel

## Architectural Decisions Log

| Decision | Rationale | Alternatives Considered |
|----------|-----------|------------------------|
| Monorepo with npm workspaces | Single repo, shared types, atomic commits | Separate repos (overhead), Yarn workspaces (similar) |
| React + Vite | Fast dev, standard ecosystem | Next.js (overkill for SPA), Astro (less React integration) |
| FastAPI | Async, Pydantic, auto-docs | Flask (no async), Express (no Python TTS libs) |
| Edge TTS CLI | Free, high-quality Vietnamese voices | gTTS (lower quality), ElevenLabs (paid), Azure (complex) |
| CSS Custom Properties | Zero dependencies, theming | Tailwind (adds build complexity), CSS Modules (verbose) |
| No state library | Simple state machine, React sufficient | Redux (boilerplate), Zustand (extra dep), Jotai (extra dep) |
| Shared types package | Single source of truth, compile-time contracts | Copy-paste (drift), JSON Schema (runtime only) |
| pydantic-settings | Type-safe config, .env support | python-dotenv (no validation), raw os.environ |
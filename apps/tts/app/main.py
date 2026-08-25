from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health, tts, voices
from app.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Tam Thiên Tự TTS API",
    description="Edge TTS backend for Tam Thiên Tự Vietnamese learning app",
    version="0.1.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api")
app.include_router(voices.router, prefix="/api")
app.include_router(tts.router, prefix="/api")


@app.get("/")
async def root() -> dict[str, str]:
    return {
        "name": "Tam Thiên Tự TTS API",
        "version": "0.1.0",
        "docs": "/docs",
        "health": "/api/health",
    }

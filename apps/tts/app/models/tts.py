from typing import Literal

from pydantic import BaseModel, Field


class TTSVoice(BaseModel):
    id: str = Field(..., description="Voice identifier, e.g., vi-VN-HoaiMyNeural")
    locale: str = Field(..., description="Locale code, e.g., vi-VN")
    language: str = Field(..., description="Language code, e.g., vi")
    gender: Literal["female", "male", "neutral"] = Field(..., description="Voice gender")
    name: str = Field(..., description="Human-readable voice name")


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000, description="Text to synthesize")
    voice: str = Field(default="vi-VN-HoaiMyNeural", description="Voice ID to use")


class TTSResponse(BaseModel):
    audio: str = Field(..., description="Base64 encoded audio data")
    format: Literal["mp3", "wav"] = Field(default="mp3", description="Audio format")


class TTSHealthResponse(BaseModel):
    status: Literal["ok", "error"] = "ok"
    service: str = "tts"
    default_voice: str | None = None


class TTSVoicesResponse(BaseModel):
    voices: list[TTSVoice]


class TTSError(BaseModel):
    code: str
    message: str


class TTSErrorResponse(BaseModel):
    error: TTSError

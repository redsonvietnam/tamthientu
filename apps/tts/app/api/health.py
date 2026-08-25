from fastapi import APIRouter

from app.models.tts import TTSHealthResponse
from app.services.tts_service import TTSService

router = APIRouter(tags=["health"])
tts_service = TTSService()


@router.get("/health", response_model=TTSHealthResponse)
async def health_check() -> TTSHealthResponse:
    return tts_service.health_check()

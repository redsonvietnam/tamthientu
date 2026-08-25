from fastapi import APIRouter

from app.services.tts_service import TTSService

router = APIRouter(tags=["health"])
tts_service = TTSService()


@router.get("/health")
async def health_check():
    return tts_service.health_check()

from fastapi import APIRouter, HTTPException, status

from app.models.tts import TTSVoicesResponse
from app.services.tts_service import TTSService, TTSServiceError

router = APIRouter(tags=["voices"])
tts_service = TTSService()


@router.get("/voices", response_model=TTSVoicesResponse)
async def list_voices():
    try:
        voices = await tts_service.list_voices()
        return TTSVoicesResponse(voices=voices)
    except TTSServiceError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={"error": {"code": e.code, "message": e.message}}
        ) from None
